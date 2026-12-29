#!/usr/bin/env ruby
# frozen_string_literal: true

# moxml cross-language benchmark — Nokogiri baseline (Ruby).
#
# Same protocol and workload as moxml_ruby.rb; see README.md in this directory.
#
# Usage:
#   ruby scripts/bench/nokogiri.rb [--reps N] [--warmup N] [--mode bench|memory]
#   ruby scripts/bench/nokogiri.rb --print-workload small|large

require "json"
require "nokogiri"

ENGINE = "nokogiri"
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
  {
    "schema" => "moxml-bench/1",
    "engine" => ENGINE,
    "language" => "Ruby",
    "runtime_version" => RUBY_VERSION,
    "library" => {
      "name" => "nokogiri",
      "version" => Nokogiri::VERSION,
      "detail" => "libxml2 #{Nokogiri::VERSION_INFO.dig("libxml", "loaded")}",
      "source" => "rubygems"
    },
    "clock" => "cpu"
  }
end

def build_doc(records)
  doc = Nokogiri::XML::Document.new
  root = Nokogiri::XML::Node.new("catalog", doc)
  root["version"] = "1"
  doc.root = root
  records.times do |i|
    record = Nokogiri::XML::Node.new("record", doc)
    record["id"] = "r#{i}"
    record["kind"] = "k#{i % 3}"
    FIELDS_PER_RECORD.times do |j|
      field = Nokogiri::XML::Node.new("field", doc)
      field["name"] = "f#{j}"
      field["unit"] = "u#{j}"
      field.content = "value #{i}.#{j}"
      record.add_child(field)
    end
    root.add_child(record)
  end
  doc
end

def run_bench(opts)
  result = metadata
  result["mode"] = "bench"
  result["workloads"] = {}
  result["samples"] = {}
  result["checks"] = {}
  result["unsupported"] = {}
  result["notes"] = [
    "walk recurses through Node#children (element? / text?); names and direct text nodes are read.",
    "xpath evaluates #{EXPR} and reads the node-set size."
  ]

  WORKLOADS.each do |name, records|
    xml = generate_catalog(records)
    result["workloads"][name] = { "records" => records, "fields_per_record" => FIELDS_PER_RECORD, "bytes" => xml.bytesize }
    samples = {}
    checks = {}

    doc = nil
    samples["parse"], doc = measure(opts[:reps], opts[:warmup]) { Nokogiri::XML(xml) }
    checks["parse_root"] = doc.root.name

    serialize_bytes = nil
    samples["serialize"], serialize_bytes = measure(opts[:reps], opts[:warmup]) { doc.to_xml }
    checks["serialize_bytes"] = serialize_bytes.to_s.bytesize

    samples["xpath"], checks["xpath_count"] = measure(opts[:reps], opts[:warmup]) do
      doc.xpath(EXPR).size
    end

    built = nil
    samples["build"], built = measure(opts[:reps], opts[:warmup]) { build_doc(records) }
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
  xml = generate_catalog(WORKLOADS["large"])
  doc = Nokogiri::XML(xml)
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
