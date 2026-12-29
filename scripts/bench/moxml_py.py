#!/usr/bin/env python3
"""moxml cross-language benchmark — Python runtime (moxml-py).

Same protocol and workload as the other runtime scripts; see README.md in
this directory.

moxml-py 0.1.4 exposes parse, to_xml, node handles, the builder and
element_rows; it does not expose an XPath entry point, so the xpath row is
reported as unsupported rather than approximated.

Usage:
    python3 scripts/bench/moxml_py.py [--reps N] [--warmup N] [--mode bench|memory]
    python3 scripts/bench/moxml_py.py --print-workload small|large
"""

import argparse
import gc
import json
import platform
import resource
import sys
import time

import moxml

ENGINE = "moxml-py"
FIELDS_PER_RECORD = 4
WORKLOADS = {"small": 250, "large": 12000}


def generate_catalog(records):
    parts = ['<?xml version="1.0" encoding="UTF-8"?><catalog version="1">']
    for i in range(records):
        parts.append(f'<record id="r{i}" kind="k{i % 3}">')
        for j in range(FIELDS_PER_RECORD):
            parts.append(f'<field name="f{j}" unit="u{j}">value {i}.{j}</field>')
        parts.append("</record>")
    parts.append("</catalog>")
    return "".join(parts)


def measure(reps, warmup, fn):
    last = None
    for _ in range(warmup):
        last = fn()
    samples = []
    for _ in range(reps):
        gc.collect()
        t0 = time.process_time()
        last = fn()
        dt = time.process_time() - t0
        samples.append(dt * 1_000_000.0)
    return samples, last


def walk_node(doc, node, acc):
    acc[0] += 1
    acc[1] += len(doc.name(node))
    for child in doc.children(node):
        if child["kind"] == "element":
            walk_node(doc, child["node"], acc)
        elif child["kind"] == "text":
            acc[2] += len(child["text"])


def walk_tree(doc, root):
    acc = [0, 0, 0]
    walk_node(doc, root, acc)
    return {"elements": acc[0], "name_chars": acc[1], "text_chars": acc[2]}


def peak_rss_bytes():
    raw = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return raw if sys.platform == "darwin" else raw * 1024


def metadata():
    return {
        "schema": "moxml-bench/1",
        "engine": ENGINE,
        "language": "Python",
        "runtime_version": platform.python_version(),
        "library": {
            "name": "moxml",
            "version": moxml.version(),
            "detail": "PyO3 bindings over moxml-rs",
            "source": "wheel (built from moxml-py checkout)",
        },
        "clock": "cpu",
    }


def build_doc(records):
    doc = moxml.Document.with_root("catalog")
    root = doc.root()
    doc.set_attribute(root, "version", "1")
    for i in range(records):
        record = doc.append_element(root, "record")
        doc.set_attribute(record, "id", f"r{i}")
        doc.set_attribute(record, "kind", f"k{i % 3}")
        for j in range(FIELDS_PER_RECORD):
            field = doc.append_element(record, "field")
            doc.set_attribute(field, "name", f"f{j}")
            doc.set_attribute(field, "unit", f"u{j}")
            doc.append_text(field, f"value {i}.{j}")
    return doc


def run_bench(opts):
    result = metadata()
    result["mode"] = "bench"
    result["workloads"] = {}
    result["samples"] = {}
    result["checks"] = {}
    result["unsupported"] = {"xpath": "moxml-py 0.1.4 exposes no XPath entry point"}
    result["notes"] = [
        "walk recurses through Document#children; names and direct text children are read.",
        "xpath is unsupported: moxml-py 0.1.4 exposes parse, to_xml, node handles, builder and element_rows only.",
    ]

    for name, records in WORKLOADS.items():
        xml = generate_catalog(records)
        result["workloads"][name] = {
            "records": records,
            "fields_per_record": FIELDS_PER_RECORD,
            "bytes": len(xml.encode("utf-8")),
        }
        samples = {}
        checks = {}

        samples["parse"], doc = measure(opts.reps, opts.warmup, lambda: moxml.parse(xml))
        checks["parse_root"] = doc.name(doc.root())

        samples["serialize"], out = measure(opts.reps, opts.warmup, lambda: doc.to_xml())
        checks["serialize_bytes"] = len(out)

        samples["build"], built = measure(opts.reps, opts.warmup, lambda: build_doc(records))
        checks["build_walk"] = walk_tree(built, built.root())

        samples["walk"], checks["walk"] = measure(
            opts.reps, opts.warmup, lambda: walk_tree(doc, doc.root())
        )

        result["samples"][name] = samples
        result["checks"][name] = checks
    return result


def run_memory():
    xml = generate_catalog(WORKLOADS["large"])
    doc = moxml.parse(xml)
    assert doc.name(doc.root()) == "catalog"
    result = metadata()
    result["mode"] = "memory"
    result["memory"] = {
        "workload": "large",
        "kind": "ru_maxrss",
        "peak_rss_bytes": peak_rss_bytes(),
    }
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--reps", type=int, default=9)
    parser.add_argument("--warmup", type=int, default=2)
    parser.add_argument("--mode", choices=["bench", "memory"], default="bench")
    parser.add_argument("--print-workload", choices=sorted(WORKLOADS))
    opts = parser.parse_args()

    if opts.print_workload:
        sys.stdout.write(generate_catalog(WORKLOADS[opts.print_workload]))
        return

    out = run_memory() if opts.mode == "memory" else run_bench(opts)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
