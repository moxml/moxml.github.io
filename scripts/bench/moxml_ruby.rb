#!/usr/bin/env ruby
# frozen_string_literal: true

# moxml cross-language benchmark — Ruby runtime (moxml gem, default adapter).
#
# Protocol (see README.md in this directory):
#   - deterministic synthetic catalog: small = 250 records, large = 12000 records
#   - operations: parse, serialize, xpath, build, walk
#   - samples are process CPU time (CLOCK_PROCESS_CPUTIME_ID), warmup runs
#     discarded, GC started before each measured sample
#   - output: one JSON document on stdout (moxml-bench/1)
#
# Usage:
#   ruby scripts/bench/moxml_ruby.rb [--reps N] [--warmup N] [--mode bench|memory]
#   ruby scripts/bench/moxml_ruby.rb --print-workload small|large

require "json"
require "moxml"

ENGINE = "moxml-ruby"
EXPR = %(//field[@unit="u2"])
FIELDS_PER_RECORD = 4
WORKLOADS = { "small" => 250, "large" => 12_000 }.freeze

def generate_catalog(records)
  parts = [%(<?xml version="1.0" encoding="UTF-8"?><catalog version="1">)]
  records.times do |i|
    parts << %(<record id="r#{i}" kind="k#{i % 3}">)
    FIELDS_PER_RECORD.times do |j|
      parts << %(<field name="f#{j}" unit="u#{j}">value #{i}.#{j}</field>)
    end
    parts << "</record>"
  end
  parts << "</catalog>"
  parts.join
end

def parse_args(argv)
  opts = { reps: 9, warmup: 2, mode: "bench", print_workload: nil }
  i = 0
  while i < argv.length
    case argv[i]
    when "--reps" then opts[:reps] = Integer(argv[i + 1]); i += 1
    when "--warmup" then opts[:warmup] = Integer(argv[i + 1]); i += 1
    when "--mode" then opts[:mode] = argv[i + 1]; i += 1
    when "--print-workload" then opts[:print_workload] = argv[i + 1]; i += 1
    else
      warn "unknown argument: #{argv[i]}"
      exit 2
    end
    i += 1
  end
  opts
end

def measure(reps, warmup)
  last = nil
  warmup.times { last = yield }
  samples = []
  reps.times do
    GC.start
    t0 = Process.clock_gettime(Process::CLOCK_PROCESS_CPUTIME_ID)
    last = yield
    dt = Process.clock_gettime(Process::CLOCK_PROCESS_CPUTIME_ID) - t0
    samples << (dt * 1_000_000.0)
  end
  [samples, last]
end

def walk(node, acc)
  acc[0] += 1
  acc[1] += node.name.length
  node.children.each do |child|
    if child.element?
      walk(child, acc)
    elsif child.text?
      acc[2] += child.content.to_s.length
    end
  end
end

def walk_tree(root)
  acc = [0, 0, 0]
  walk(root, acc)
  { "elements" => acc[0], "name_chars" => acc[1], "text_chars" => acc[2] }
end

def peak_rss_bytes
  require "fiddle"
  libc = Fiddle.dlopen(nil)
  fn = Fiddle::Function.new(libc["getrusage"], [Fiddle::TYPE_INT, Fiddle::TYPE_VOIDP], Fiddle::TYPE_INT)
  buf = "\0" * 256
  fn.call(0, buf) # RUSAGE_SELF
  raw = buf[32, 8].unpack1("q")
  RUBY_PLATFORM.include?("darwin") ? raw : raw * 1024
end

def metadata
  ctx = Moxml.new
  adapter = ctx.config.adapter
  leptris = Gem.loaded_specs["leptris"]&.version
  detail = "adapter #{adapter.name.split("::").last}"
  detail += "; leptris #{leptris}" if leptris
  {
    "schema" => "moxml-bench/1",
    "engine" => ENGINE,
    "language" => "Ruby",
    "runtime_version" => RUBY_VERSION,
    "library" => {
      "name" => "moxml",
      "version" => Moxml::VERSION,
      "detail" => detail,
      "source" => "rubygems"
    },
    "clock" => "cpu"
  }
end

def build_doc(ctx, records)
  doc = ctx.create_document
  root = doc.add_element("catalog", "version" => "1")
  records.times do |i|
    record = root.add_element("record", "id" => "r#{i}", "kind" => "k#{i % 3}")
    FIELDS_PER_RECORD.times do |j|
      field = record.add_element("field", "name" => "f#{j}", "unit" => "u#{j}")
      field.content = "value #{i}.#{j}"
    end
  end
  doc
end

def run_bench(opts)
  ctx = Moxml.new
  result = metadata
  result["mode"] = "bench"
  result["workloads"] = {}
  result["samples"] = {}
  result["checks"] = {}
  result["unsupported"] = {}
  result["notes"] = [
    "walk recurses through Moxml::Node#children; names and direct text nodes are read.",
    "xpath evaluates #{EXPR} and reads the node-set size."
  ]

  WORKLOADS.each do |name, records|
    xml = generate_catalog(records)
    result["workloads"][name] = { "records" => records, "fields_per_record" => FIELDS_PER_RECORD, "bytes" => xml.bytesize }
    samples = {}
    checks = {}

    doc = nil
    samples["parse"], doc = measure(opts[:reps], opts[:warmup]) { ctx.parse(xml) }
    checks["parse_root"] = doc.root.name

    serialize_bytes = nil
    samples["serialize"], serialize_bytes = measure(opts[:reps], opts[:warmup]) { doc.to_xml }
    checks["serialize_bytes"] = serialize_bytes.to_s.bytesize

    samples["xpath"], checks["xpath_count"] = measure(opts[:reps], opts[:warmup]) do
      doc.xpath(EXPR).size
    end

    built = nil
    samples["build"], built = measure(opts[:reps], opts[:warmup]) { build_doc(ctx, records) }
    checks["build_walk"] = walk_tree(built.root)

    samples["walk"], walk_acc = measure(opts[:reps], opts[:warmup]) do
      walk_tree(doc.root)
    end
    checks["walk"] = walk_acc

    result["samples"][name] = samples
    result["checks"][name] = checks
  end
  result
end

def run_memory
  ctx = Moxml.new
  xml = generate_catalog(WORKLOADS["large"])
  doc = ctx.parse(xml)
  doc.root.name # keep the document live through the measurement
  result = metadata
  result["mode"] = "memory"
  result["memory"] = {
    "workload" => "large",
    "kind" => "ru_maxrss",
    "peak_rss_bytes" => peak_rss_bytes
  }
  result
end

opts = parse_args(ARGV)
if opts[:print_workload]
  records = WORKLOADS.fetch(opts[:print_workload]) { warn "unknown workload"; exit 2 }
  print generate_catalog(records)
  exit 0
end

out = opts[:mode] == "memory" ? run_memory : run_bench(opts)
puts JSON.generate(out)
