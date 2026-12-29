// Generated from moxml-testsuite reports/latest.json by
// reports/export_site.rb. Do not edit by hand: regenerate from the
// testsuite report after the conformance run updates.
//
// Source: https://github.com/moxml/moxml-testsuite/tree/main/reports

export const REPORTS = {
  "generated_at": "2026-12-29T19:49:22Z",
  "commit": "d3dd22b",
  "environment": {
    "ruby": "4.0.7",
    "cargo": "cargo 1.98.0 (797e8a9bc 2026-08-05) (Homebrew)",
    "rustc": "rustc 1.98.0 (88d9e12ae 2026-08-18) (Homebrew)",
    "platform": "darwin23"
  },
  "suites": {
    "xmlts": {
      "title": "W3C XML Conformance Test Suite",
      "version": "xmlts20130923",
      "source_url": "https://www.w3.org/XML/Test/xmlts20130923.tar.gz",
      "sha256": "9b61db9f5dbffa545f4b8d78422167083a8568c59bd1129f94138f936cf6fc1f",
      "status": "wired",
      "total": 2585,
      "categories": {
        "valid": 812,
        "invalid": 242,
        "not-wf": 1498,
        "error": 33
      },
      "missing": 9
    },
    "html5lib-tree-construction": {
      "title": "html5lib tree-construction tests",
      "version": "html5lib-tests@9329e64694e7835d0dcff9811e22856ef6ad16f9",
      "source_url": "https://github.com/html5lib/html5lib-tests/archive/9329e64694e7835d0dcff9811e22856ef6ad16f9.tar.gz",
      "sha256": "37d2a0619856234e0631cfb08cf77f32420cba07ad4f3b3871ea991126cc5b57",
      "status": "wired",
      "total": 1792,
      "files": 57,
      "fragment": 192,
      "script_on": 8,
      "script_off": 27
    },
    "xsd": {
      "title": "W3C XML Schema Test Suite (XSD 1.0 test sets)",
      "version": "xsdtests@7bc3365c652a322f3d762021b3879eb92dae7e30",
      "source_url": "https://github.com/w3c/xsdtests/archive/7bc3365c652a322f3d762021b3879eb92dae7e30.tar.gz",
      "sha256": "2aeff935632a3a13967fbe3d9a99a874de4bad7d9dde2987ac7adcc517b603ab",
      "status": "wired",
      "total": 39387,
      "groups": 14397,
      "schema_tests": 14342,
      "instance_tests": 25045,
      "skipped_groups": 1
    }
  },
  "implementations": {
    "moxml-ruby": {
      "version": "0.6.88",
      "pin": "0.6.88",
      "pin_match": true,
      "language": "ruby",
      "suites": {
        "xmlts": {
          "metrics": {
            "total": 2585,
            "scored": 2336,
            "passed": 1074,
            "failed": 1262,
            "not_scored": 240,
            "missing": 9,
            "pass_rate": 0.45976,
            "failure_buckets": {
              "error rejected": 3,
              "not-wf accepted": 1249,
              "valid rejected": 10
            },
            "categories": {
              "valid": {
                "total": 812,
                "accepted": 802,
                "rejected": 10,
                "missing": 0
              },
              "not-wf": {
                "total": 1498,
                "accepted": 1249,
                "rejected": 242,
                "missing": 7
              },
              "error": {
                "total": 33,
                "accepted": 30,
                "rejected": 3,
                "missing": 0
              },
              "invalid": {
                "total": 242,
                "accepted": 238,
                "rejected": 2,
                "missing": 2,
                "dtd_validity": "not_evaluated",
                "wf_accepted": 238,
                "wf_rejected": 2
              }
            },
            "scoring": {
              "method": "well-formedness agreement",
              "expectations": {
                "valid": "accepted",
                "error": "accepted",
                "not-wf": "rejected",
                "invalid": "not scored (WF only; DTD validity not evaluated)"
              }
            }
          },
          "known_failure_count": 1262
        },
        "html5lib-tree-construction": {
          "metrics": {
            "total": 1792,
            "scored": 1688,
            "passed": 1383,
            "failed": 305,
            "unsupported": 104,
            "missing": 0,
            "pass_rate": 0.819313,
            "failure_buckets": {
              "DOCTYPE mismatch": 3,
              "parse error": 36,
              "tree mismatch": 266
            },
            "unsupported_buckets": {
              "foreign fragment context (svg/math)": 63,
              "fragment context not exposed by fragment API": 33,
              "script-on (no scripting flag)": 8
            },
            "by_kind": {
              "document": {
                "scored": 1592,
                "passed": 1368,
                "failed": 224,
                "unsupported": 8,
                "pass_rate": 0.859296
              },
              "fragment": {
                "scored": 96,
                "passed": 15,
                "failed": 81,
                "unsupported": 96,
                "pass_rate": 0.15625
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests and foreign (svg/math) fragment contexts are unsupported and not scored."
            }
          },
          "known_failure_count": 305
        },
        "xsd": {
          "metrics": {
            "total": 39387,
            "scored": 39268,
            "passed": 35430,
            "failed": 3838,
            "not_scored": 82,
            "not_applicable": 37,
            "missing": 0,
            "pass_rate": 0.902261,
            "failure_buckets": {
              "instance: invalid accepted": 330,
              "instance: other": 3,
              "instance: valid rejected": 176,
              "schema: invalid accepted": 3329
            },
            "breakdown": {
              "schema": {
                "total": 14342,
                "scored": 14330,
                "passed": 11001,
                "failed": 3329,
                "not_scored": 12,
                "not_applicable": 0,
                "missing": 0,
                "pass_rate": 0.76769
              },
              "instance": {
                "total": 25045,
                "scored": 24938,
                "passed": 24429,
                "failed": 509,
                "not_scored": 70,
                "not_applicable": 37,
                "missing": 0,
                "pass_rate": 0.979589
              }
            },
            "scoring": {
              "method": "schema compile validity + instance validation validity",
              "notes": "schemaTest passes when compile accepts a valid schema or rejects an invalid one; instanceTest passes when validate's valid/invalid verdict matches the catalog."
            }
          },
          "known_failure_count": 3838
        }
      }
    },
    "moxml-rs": {
      "version": "0.1.19",
      "pin": "0.1.19",
      "pin_match": true,
      "language": "rust",
      "suites": {
        "xmlts": {
          "metrics": {
            "total": 2585,
            "scored": 2336,
            "passed": 1385,
            "failed": 951,
            "not_scored": 240,
            "missing": 9,
            "pass_rate": 0.592894,
            "failure_buckets": {
              "error rejected": 26,
              "not-wf accepted": 705,
              "valid rejected": 220
            },
            "categories": {
              "valid": {
                "total": 812,
                "accepted": 592,
                "rejected": 220,
                "missing": 0
              },
              "not-wf": {
                "total": 1498,
                "accepted": 705,
                "rejected": 786,
                "missing": 7
              },
              "error": {
                "total": 33,
                "accepted": 7,
                "rejected": 26,
                "missing": 0
              },
              "invalid": {
                "total": 242,
                "accepted": 161,
                "rejected": 79,
                "missing": 2,
                "dtd_validity": "not_evaluated",
                "wf_accepted": 161,
                "wf_rejected": 79
              }
            },
            "scoring": {
              "method": "well-formedness agreement",
              "expectations": {
                "valid": "accepted",
                "error": "accepted",
                "not-wf": "rejected",
                "invalid": "not scored (WF only; DTD validity not evaluated)"
              }
            }
          },
          "known_failure_count": 951
        },
        "html5lib-tree-construction": {
          "metrics": {
            "total": 1792,
            "scored": 1721,
            "passed": 788,
            "failed": 933,
            "unsupported": 71,
            "missing": 0,
            "pass_rate": 0.457873,
            "failure_buckets": {
              "DOCTYPE mismatch": 681,
              "parse error": 66,
              "tree mismatch": 186
            },
            "unsupported_buckets": {
              "foreign fragment context (svg/math)": 63,
              "script-on (no scripting flag)": 8
            },
            "by_kind": {
              "document": {
                "scored": 1592,
                "passed": 763,
                "failed": 829,
                "unsupported": 8,
                "pass_rate": 0.479271
              },
              "fragment": {
                "scored": 129,
                "passed": 25,
                "failed": 104,
                "unsupported": 63,
                "pass_rate": 0.193798
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests and foreign (svg/math) fragment contexts are unsupported and not scored."
            }
          },
          "known_failure_count": 933
        },
        "xsd": {
          "metrics": {
            "total": 39387,
            "scored": 39268,
            "passed": 35657,
            "failed": 3611,
            "not_scored": 82,
            "not_applicable": 37,
            "missing": 0,
            "pass_rate": 0.908042,
            "failure_buckets": {
              "instance: blocked by schema compile failure": 479,
              "instance: invalid accepted": 345,
              "instance: other": 3,
              "instance: valid rejected": 73,
              "schema: invalid accepted": 2140,
              "schema: valid rejected": 571
            },
            "breakdown": {
              "schema": {
                "total": 14342,
                "scored": 14330,
                "passed": 11619,
                "failed": 2711,
                "not_scored": 12,
                "not_applicable": 0,
                "missing": 0,
                "pass_rate": 0.810816
              },
              "instance": {
                "total": 25045,
                "scored": 24938,
                "passed": 24038,
                "failed": 900,
                "not_scored": 70,
                "not_applicable": 37,
                "missing": 0,
                "pass_rate": 0.96391
              }
            },
            "scoring": {
              "method": "schema compile validity + instance validation validity",
              "notes": "schemaTest passes when compile accepts a valid schema or rejects an invalid one; instanceTest passes when validate's valid/invalid verdict matches the catalog."
            }
          },
          "known_failure_count": 3611
        }
      }
    }
  },
  "not_wired": [
    {
      "id": "xsd-1.1",
      "title": "W3C XML Schema Test Suite — XSD 1.1 test sets (saxonMeta, ibmMeta, oracleMeta)",
      "status": "not_yet_wired",
      "reason": "XSD 1.1 features (assertions, CTA, conditional type assignment, 1.1 datatypes) are outside the XSD 1.0 processing model; the report covers the XSD 1.0 test sets only."
    },
    {
      "id": "relax-ng",
      "title": "RELAX NG test suite",
      "status": "not_yet_wired",
      "reason": "No pinned external RELAX NG suite runner is wired."
    },
    {
      "id": "xslt",
      "title": "W3C XSLT test suite",
      "status": "not_yet_wired",
      "reason": "No pinned external XSLT suite runner is wired."
    },
    {
      "id": "xml-signature",
      "title": "W3C XML Signature interoperability vectors",
      "status": "not_yet_wired",
      "reason": "No pinned external XML Signature suite runner is wired."
    }
  ]
} as const;
