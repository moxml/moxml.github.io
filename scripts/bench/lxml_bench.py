#!/usr/bin/env python3
"""moxml cross-language benchmark — lxml baseline (Python).

Same protocol and workload as the other runtime scripts; see README.md in
this directory.

Usage:
    python3 scripts/bench/lxml_bench.py [--reps N] [--warmup N] [--mode bench|memory]
    python3 scripts/bench/lxml_bench.py --print-workload small|large
"""

import argparse
import gc
import json
import platform
import resource
import sys
import time

from lxml import etree

ENGINE = "lxml"
EXPR = '//field[@unit="u2"]'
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


def walk_tree(root):
    elements = 0
    name_chars = 0
    text_chars = 0
    for el in root.iter():
        elements += 1
        name_chars += len(el.tag)
        text_chars += len(el.text or "")
        text_chars += sum(len(child.tail or "") for child in el)
    return {"elements": elements, "name_chars": name_chars, "text_chars": text_chars}


def peak_rss_bytes():
    raw = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return raw if sys.platform == "darwin" else raw * 1024


def metadata():
    libxml = ".".join(str(n) for n in etree.LIBXML_VERSION[:3])
    libxslt = ".".join(str(n) for n in etree.LIBXSLT_VERSION[:3])
    return {
        "schema": "moxml-bench/1",
        "engine": ENGINE,
        "language": "Python",
        "runtime_version": platform.python_version(),
        "library": {
            "name": "lxml",
            "version": etree.__version__,
            "detail": f"libxml2 {libxml}; libxslt {libxslt}",
            "source": "pypi",
        },
        "clock": "cpu",
    }


def build_doc(records):
    root = etree.Element("catalog", version="1")
    for i in range(records):
        record = etree.SubElement(root, "record", id=f"r{i}", kind=f"k{i % 3}")
        for j in range(FIELDS_PER_RECORD):
            field = etree.SubElement(record, "field", name=f"f{j}", unit=f"u{j}")
            field.text = f"value {i}.{j}"
    return root


def run_bench(opts):
    result = metadata()
    result["mode"] = "bench"
    result["workloads"] = {}
    result["samples"] = {}
    result["checks"] = {}
    result["unsupported"] = {}
    result["notes"] = [
        "XML input is encoded to UTF-8 bytes before parsing (lxml rejects str with an encoding declaration).",
        "walk iterates root.iter() in document order and reads tag names and direct text (text + child tails).",
        f"xpath evaluates {EXPR} and measures the returned list length.",
    ]

    for name, records in WORKLOADS.items():
        xml = generate_catalog(records)
        xml_bytes = xml.encode("utf-8")
        result["workloads"][name] = {
            "records": records,
            "fields_per_record": FIELDS_PER_RECORD,
            "bytes": len(xml_bytes),
        }
        samples = {}
        checks = {}

        samples["parse"], root = measure(opts.reps, opts.warmup, lambda: etree.fromstring(xml_bytes))
        checks["parse_root"] = root.tag

        samples["serialize"], out = measure(opts.reps, opts.warmup, lambda: etree.tostring(root, encoding="utf-8"))
        checks["serialize_bytes"] = len(out)

        samples["xpath"], checks["xpath_count"] = measure(
            opts.reps, opts.warmup, lambda: len(root.xpath(EXPR))
        )

        samples["build"], built = measure(opts.reps, opts.warmup, lambda: build_doc(records))
        checks["build_walk"] = walk_tree(built)

        samples["walk"], checks["walk"] = measure(opts.reps, opts.warmup, lambda: walk_tree(root))

        result["samples"][name] = samples
        result["checks"][name] = checks
    return result


def run_memory():
    xml_bytes = generate_catalog(WORKLOADS["large"]).encode("utf-8")
    root = etree.fromstring(xml_bytes)
    assert root.tag == "catalog"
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
