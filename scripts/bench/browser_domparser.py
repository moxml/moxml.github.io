#!/usr/bin/env python3
"""moxml cross-language benchmark — browser DOMParser baseline (Chromium).

Drives scripts/bench/browser/domparser.html through Playwright headless
Chromium and prints the same moxml-bench/1 JSON schema as the other runtime
scripts. See README.md in this directory.

Requires: pip install playwright && playwright install chromium

Usage:
    python3 scripts/bench/browser_domparser.py [--reps N] [--warmup N] [--mode bench|memory]
    python3 scripts/bench/browser_domparser.py --print-workload small|large
"""

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PAGE = HERE / "browser" / "domparser.html"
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

    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        try:
            page = browser.new_page()
            page.goto(PAGE.as_uri())
            result = page.evaluate(
                "(opts) => window.moxmlBench.run(opts)",
                {"reps": opts.reps, "warmup": opts.warmup, "mode": opts.mode},
            )
            result["runtime_version"] = f"Chromium {browser.version}"
            result["library"]["version"] = browser.version
        finally:
            browser.close()

    print(json.dumps(result))


if __name__ == "__main__":
    main()
