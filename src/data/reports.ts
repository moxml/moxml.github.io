// Generated from moxml-testsuite reports/latest.json by
// reports/export_site.rb. Do not edit by hand: regenerate from the
// testsuite report after the conformance run updates.
//
// Source: https://github.com/moxml/moxml-testsuite/tree/main/reports

export const REPORTS = {
  "generated_at": "2026-12-31T14:11:15Z",
  "commit": "0bdcbfbd9379f6df35694f9ee2fa007812bbe2ba",
  "environment": {
    "ruby": "4.1.0",
    "cargo": "cargo 1.101.0 (6b5fa4792 2026-12-16)",
    "rustc": "rustc 1.101.0 (4fe83d837 2026-12-22)",
    "platform": "linux"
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
      "title": "html5lib tree-construction tests (legacy snapshot)",
      "version": "html5lib-tests@9329e64694e7835d0dcff9811e22856ef6ad16f9",
      "source_url": "https://github.com/html5lib/html5lib-tests/archive/9329e64694e7835d0dcff9811e22856ef6ad16f9.tar.gz",
      "sha256": "37d2a0619856234e0631cfb08cf77f32420cba07ad4f3b3871ea991126cc5b57",
      "status": "wired",
      "role": "legacy_trend",
      "note": "Frozen html5lib-tests 1,792-case tree-construction snapshot retained as a trend line for historical comparison; the primary HTML5 tree-construction suite is wpt-html-parsing.",
      "total": 1792,
      "categories": {
        "tree-construction": 1792
      },
      "files": 57,
      "fragment": 192,
      "script_on": 8,
      "script_off": 27
    },
    "wpt-html-parsing": {
      "title": "web-platform-tests HTML parsing tree-construction suite",
      "version": "wpt@2d0609126d9c957eb411405e1efe136d0d3fe338",
      "source_url": "https://github.com/web-platform-tests/wpt",
      "sha256": "cecd9c332ba8ff432656f71c57bb93c4789d9a0efef15893532c79556a4ca800",
      "commit": "2d0609126d9c957eb411405e1efe136d0d3fe338",
      "status": "wired",
      "role": "primary",
      "note": "Pinned web-platform-tests html/syntax/parsing/resources tree-construction .dat suite (the upstream continuation of html5lib-tests), wired into the default report run. WPT has no standalone tokenizer/encoding/serializer .dat vectors at this commit; those are tracked in not_wired with the html5lib-tests equivalents.",
      "path": "html/syntax/parsing/resources",
      "total": 1973,
      "categories": {
        "tree-construction": 1973
      },
      "files": 62,
      "fragment": 206,
      "script_on": 14,
      "script_off": 28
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
    },
    "toml": {
      "title": "TOML 1.0 conformance test suite (toml-test)",
      "version": "toml-test@v2.2.0",
      "source_url": "https://github.com/toml-lang/toml-test/archive/refs/tags/v2.2.0.tar.gz",
      "sha256": "fdab2779b3902eb08030f389a5d53e95c5b49404149ac6f2eda5227a5363c232",
      "status": "wired",
      "total": 679,
      "categories": {
        "valid": 205,
        "invalid": 474
      },
      "missing": 0
    },
    "yaml": {
      "title": "YAML 1.2 test suite (yaml-test-suite data variant)",
      "version": "yaml-test-suite@data-2022-01-17",
      "source_url": "https://github.com/yaml/yaml-test-suite/archive/refs/tags/data-2022-01-17.tar.gz",
      "sha256": "ccae49c1d010d27c20d315969a97752f95b14642fc1e73755db4eb2df4bb0256",
      "status": "wired",
      "total": 402,
      "categories": {
        "valid": 308,
        "invalid": 94
      },
      "missing": 0,
      "with_expected": 282
    },
    "json": {
      "title": "JSONTestSuite parsing tests (RFC 8259)",
      "version": "JSONTestSuite@1ef36fa01286573e846ac449e8683f8833c5b26a",
      "source_url": "https://github.com/nst/JSONTestSuite",
      "sha256": "44ab5ae6bd7e6edd2f3d1e2b38ab415a309dddf36fab9aa7f6c0e5ec54bfbd3e",
      "commit": "1ef36fa01286573e846ac449e8683f8833c5b26a",
      "status": "wired",
      "total": 318,
      "categories": {
        "accept": 95,
        "reject": 188,
        "undefined": 35
      },
      "missing": 0
    },
    "json-jcs": {
      "title": "RFC 8785 JSON Canonicalization Scheme test vectors",
      "version": "json-canonicalization@32a48195b9b20fe67b1795e39e4509f14d860b45",
      "source_url": "https://github.com/cyberphone/json-canonicalization/archive/32a48195b9b20fe67b1795e39e4509f14d860b45.tar.gz",
      "sha256": "982408646d93a71c7d142fd8746c4ac5e6020de65586150e0a0bc5a629452cae",
      "status": "wired",
      "total": 6,
      "missing": 0,
      "vectors": [
        "arrays",
        "french",
        "structures",
        "unicode",
        "values",
        "weird"
      ]
    },
    "c14n": {
      "title": "W3C XML C14N / Exc-C14N / C14N 1.1 known-answer vectors",
      "version": "libxml2@83ef3a465137a5cbddd9a41a3f426ffb105d6510",
      "source_url": "https://github.com/GNOME/libxml2/archive/83ef3a465137a5cbddd9a41a3f426ffb105d6510.tar.gz",
      "sha256": "51e136be877cce20790d79692441a566c0710ad8a48c0a27f4c3b40be4341040",
      "status": "wired",
      "total": 76,
      "missing": 0,
      "variants": {
        "without-comments": 20,
        "with-comments": 7,
        "exc-without-comments": 21,
        "1-1-without-comments": 28
      },
      "subset": 58,
      "inclusive_namespace": 10
    },
    "relaxng": {
      "title": "RELAX NG validation test suite",
      "version": "libxml2@83ef3a465137a5cbddd9a41a3f426ffb105d6510",
      "source_url": "https://github.com/GNOME/libxml2/archive/83ef3a465137a5cbddd9a41a3f426ffb105d6510.tar.gz",
      "sha256": "51e136be877cce20790d79692441a566c0710ad8a48c0a27f4c3b40be4341040",
      "status": "wired",
      "total": 159,
      "categories": {
        "valid": 112,
        "invalid": 42,
        "schema_error": 5
      },
      "missing": 0,
      "schemas": 85
    },
    "dtd-validation": {
      "title": "W3C XMLTS DTD validation corpus (valid/invalid documents)",
      "version": "xmlts20130923",
      "source_url": "https://www.w3.org/XML/Test/xmlts20130923.tar.gz",
      "sha256": "9b61db9f5dbffa545f4b8d78422167083a8568c59bd1129f94138f936cf6fc1f",
      "status": "wired",
      "total": 238,
      "categories": {
        "invalid": 238
      },
      "missing": 0
    }
  },
  "implementations": {
    "moxml-ruby": {
      "version": "0.6.95",
      "pin": "0.6.95",
      "pin_match": true,
      "language": "ruby",
      "runtime": {
        "ruby": "4.1.0",
        "adapter": "leptris",
        "engines": {
          "leptris": "1.10.31.0",
          "yeptris": "0.6.124.0",
          "teptris": "0.3.42.0",
          "canon": "0.3.146"
        }
      },
      "engine_pins": {
        "leptris": "1.10.31.0",
        "yeptris": "0.6.124.0",
        "teptris": "0.3.42.0",
        "canon": "0.3.146"
      },
      "engine_pin_match": {
        "canon": true,
        "leptris": true,
        "teptris": true,
        "yeptris": true
      },
      "suites": {
        "xmlts": {
          "metrics": {
            "total": 2585,
            "scored": 1904,
            "passed": 1902,
            "failed": 2,
            "skipped": 681,
            "not_scored": 238,
            "not_applicable": 434,
            "missing": 9,
            "pass_rate": 0.99895,
            "exclusions": {
              "DTD validity not evaluated": 238,
              "NAMESPACE=no (namespace-unaware test)": 14,
              "external-entity not-wf (non-validating parser)": 92,
              "external-subset not-wf (non-validating parser)": 15,
              "legacy XML 1.0 edition (1-4)": 313,
              "missing file": 9
            },
            "failure_buckets": {
              "not-wf accepted": 2
            },
            "categories": {
              "valid": {
                "total": 812,
                "accepted": 801,
                "rejected": 11,
                "missing": 0,
                "scored": 800,
                "passed": 800,
                "failed": 0,
                "not_scored": 0,
                "not_applicable": 12,
                "skipped": 12,
                "exclusions": {
                  "NAMESPACE=no (namespace-unaware test)": 12
                },
                "expectation": "accepted",
                "pass_rate": 1.0
              },
              "not-wf": {
                "total": 1498,
                "accepted": 394,
                "rejected": 1097,
                "missing": 7,
                "scored": 1072,
                "passed": 1070,
                "failed": 2,
                "not_scored": 0,
                "not_applicable": 419,
                "skipped": 426,
                "exclusions": {
                  "external-entity not-wf (non-validating parser)": 92,
                  "external-subset not-wf (non-validating parser)": 15,
                  "legacy XML 1.0 edition (1-4)": 312,
                  "missing file": 7
                },
                "expectation": "rejected",
                "pass_rate": 0.998134
              },
              "error": {
                "total": 33,
                "accepted": 33,
                "rejected": 0,
                "missing": 0,
                "scored": 32,
                "passed": 32,
                "failed": 0,
                "not_scored": 0,
                "not_applicable": 1,
                "skipped": 1,
                "exclusions": {
                  "legacy XML 1.0 edition (1-4)": 1
                },
                "expectation": "accepted",
                "pass_rate": 1.0
              },
              "invalid": {
                "total": 242,
                "accepted": 234,
                "rejected": 6,
                "missing": 2,
                "scored": 0,
                "passed": 0,
                "failed": 0,
                "not_scored": 238,
                "not_applicable": 2,
                "skipped": 242,
                "exclusions": {
                  "DTD validity not evaluated": 238,
                  "NAMESPACE=no (namespace-unaware test)": 2,
                  "missing file": 2
                },
                "dtd_validity": "not_evaluated",
                "wf_accepted": 234,
                "wf_rejected": 6,
                "expectation": "not_scored",
                "pass_rate": 0.0
              }
            },
            "scoring": {
              "method": "well-formedness agreement",
              "expectations": {
                "valid": "accepted",
                "error": "accepted",
                "not-wf": "rejected",
                "invalid": "not scored (WF only; DTD validity not evaluated)"
              },
              "applicability": {
                "edition": "XML 1.0 5th edition / XML 1.1 (EDITION without 5 excluded as legacy)",
                "namespace": "namespace-aware runtime (NAMESPACE=no excluded)",
                "external_entities": "non-validating parser does not read external entities (external-entity not-wf excluded)"
              }
            }
          },
          "known_failure_count": 2
        },
        "html5lib-tree-construction": {
          "metrics": {
            "total": 1792,
            "scored": 1792,
            "passed": 1737,
            "failed": 55,
            "unsupported": 0,
            "missing": 0,
            "skipped": 0,
            "pass_rate": 0.969308,
            "failure_buckets": {
              "DOCTYPE mismatch": 3,
              "tree mismatch": 52
            },
            "unsupported_buckets": {},
            "categories": {
              "tree-construction": {
                "total": 1792,
                "passed": 1737,
                "failed": 55,
                "unsupported": 0,
                "missing": 0,
                "scored": 1792,
                "skipped": 0,
                "pass_rate": 0.969308
              }
            },
            "by_kind": {
              "document": {
                "scored": 1600,
                "passed": 1567,
                "failed": 33,
                "unsupported": 0,
                "pass_rate": 0.979375
              },
              "fragment": {
                "scored": 192,
                "passed": 170,
                "failed": 22,
                "unsupported": 0,
                "pass_rate": 0.885417
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests, foreign (svg/math) fragment contexts and template contents are scored (template children serialize under the content pseudo-node)."
            }
          },
          "known_failure_count": 55
        },
        "wpt-html-parsing": {
          "metrics": {
            "total": 1973,
            "scored": 1967,
            "passed": 1806,
            "failed": 161,
            "unsupported": 6,
            "missing": 0,
            "skipped": 6,
            "pass_rate": 0.918149,
            "failure_buckets": {
              "DOCTYPE mismatch": 3,
              "tree mismatch": 158
            },
            "unsupported_buckets": {
              "script-on (no scripting flag)": 6
            },
            "categories": {
              "tree-construction": {
                "total": 1973,
                "passed": 1806,
                "failed": 161,
                "unsupported": 6,
                "missing": 0,
                "exclusions": {
                  "script-on (no scripting flag)": 6
                },
                "scored": 1967,
                "skipped": 6,
                "pass_rate": 0.918149
              }
            },
            "by_kind": {
              "document": {
                "scored": 1761,
                "passed": 1624,
                "failed": 137,
                "unsupported": 6,
                "pass_rate": 0.922203
              },
              "fragment": {
                "scored": 206,
                "passed": 182,
                "failed": 24,
                "unsupported": 0,
                "pass_rate": 0.883495
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests, foreign (svg/math) fragment contexts and template contents are scored (template children serialize under the content pseudo-node)."
            }
          },
          "known_failure_count": 161
        },
        "xsd": {
          "metrics": {
            "total": 39387,
            "scored": 39268,
            "passed": 38411,
            "failed": 857,
            "not_scored": 82,
            "not_applicable": 37,
            "missing": 0,
            "pass_rate": 0.978176,
            "failure_buckets": {
              "instance: invalid accepted": 330,
              "instance: other": 3,
              "instance: valid rejected": 138,
              "schema: invalid accepted": 386
            },
            "breakdown": {
              "schema": {
                "total": 14342,
                "scored": 14330,
                "passed": 13944,
                "failed": 386,
                "not_scored": 12,
                "not_applicable": 0,
                "missing": 0,
                "pass_rate": 0.973064
              },
              "instance": {
                "total": 25045,
                "scored": 24938,
                "passed": 24467,
                "failed": 471,
                "not_scored": 70,
                "not_applicable": 37,
                "missing": 0,
                "pass_rate": 0.981113
              }
            },
            "scoring": {
              "method": "schema compile validity + instance validation validity",
              "notes": "schemaTest passes when compile accepts a valid schema or rejects an invalid one; instanceTest passes when validate's valid/invalid verdict matches the catalog."
            }
          },
          "known_failure_count": 857
        },
        "toml": {
          "metrics": {
            "total": 679,
            "scored": 679,
            "passed": 679,
            "failed": 0,
            "pass_rate": 1.0,
            "failure_buckets": {},
            "breakdown": {
              "invalid": {
                "total": 474,
                "scored": 474,
                "passed": 474,
                "failed": 0,
                "pass_rate": 1.0
              },
              "valid": {
                "total": 205,
                "scored": 205,
                "passed": 205,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "parsed value equality + validity",
              "notes": "valid documents are compared semantically against the toml-test typed-JSON wire value (numeric floats, datetime instants, integer/string/bool exact); invalid documents must be rejected. The toml-test files-toml-1.0.0 list selects the TOML 1.0 cases."
            }
          },
          "known_failure_count": 0
        },
        "yaml": {
          "metrics": {
            "total": 402,
            "scored": 402,
            "passed": 399,
            "failed": 3,
            "pass_rate": 0.992537,
            "failure_buckets": {
              "tree mismatch": 1,
              "valid rejected": 2
            },
            "breakdown": {
              "valid": {
                "total": 308,
                "scored": 308,
                "passed": 305,
                "failed": 3,
                "pass_rate": 0.99026
              },
              "tree": {
                "total": 282,
                "scored": 282,
                "passed": 279,
                "failed": 3,
                "pass_rate": 0.989362
              },
              "invalid": {
                "total": 94,
                "scored": 94,
                "passed": 94,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "parse validity + data-model (tree) equality",
              "notes": "valid documents must parse under the YAML 1.2 core schema and, where the data variant carries in.json, their data model must equal the expected JSON documents (numbers compared by value); invalid documents (empty error file) must be rejected. The 'tree' breakdown covers the valid documents that carry in.json."
            }
          },
          "known_failure_count": 3
        },
        "json": {
          "metrics": {
            "total": 318,
            "scored": 283,
            "passed": 281,
            "failed": 2,
            "not_scored": 35,
            "pass_rate": 0.992933,
            "failure_buckets": {
              "valid rejected": 2
            },
            "breakdown": {
              "undefined": {
                "total": 35,
                "scored": 0,
                "passed": 0,
                "failed": 0,
                "not_scored": 35,
                "pass_rate": 0.0
              },
              "reject": {
                "total": 188,
                "scored": 188,
                "passed": 188,
                "failed": 0,
                "pass_rate": 1.0
              },
              "accept": {
                "total": 95,
                "scored": 95,
                "passed": 93,
                "failed": 2,
                "pass_rate": 0.978947
              }
            },
            "scoring": {
              "method": "RFC 8259 acceptance/rejection agreement",
              "notes": "y_* documents must be accepted, n_* documents must be rejected; i_* documents are implementation-defined and reported as not scored. Input must be valid UTF-8."
            }
          },
          "known_failure_count": 2
        },
        "json-jcs": {
          "metrics": {
            "total": 6,
            "scored": 6,
            "passed": 6,
            "failed": 0,
            "pass_rate": 1.0,
            "failure_buckets": {},
            "breakdown": {
              "vectors": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "RFC 8785 canonical form equality",
              "notes": "each vector input is canonicalized and the canonical bytes are compared with the published expected output."
            }
          },
          "known_failure_count": 0
        },
        "c14n": {
          "metrics": {
            "total": 76,
            "scored": 76,
            "passed": 24,
            "failed": 52,
            "pass_rate": 0.315789,
            "failure_buckets": {
              "canonical form mismatch": 46,
              "subset evaluation error": 6
            },
            "breakdown": {
              "1-1-without-comments": {
                "total": 28,
                "scored": 28,
                "passed": 4,
                "failed": 24,
                "pass_rate": 0.142857
              },
              "full": {
                "total": 18,
                "scored": 18,
                "passed": 13,
                "failed": 5,
                "pass_rate": 0.722222
              },
              "subset": {
                "total": 58,
                "scored": 58,
                "passed": 11,
                "failed": 47,
                "pass_rate": 0.189655
              },
              "exc-without-comments": {
                "total": 21,
                "scored": 21,
                "passed": 8,
                "failed": 13,
                "pass_rate": 0.380952
              },
              "with-comments": {
                "total": 7,
                "scored": 7,
                "passed": 4,
                "failed": 3,
                "pass_rate": 0.571429
              },
              "without-comments": {
                "total": 20,
                "scored": 20,
                "passed": 8,
                "failed": 12,
                "pass_rate": 0.4
              }
            },
            "scoring": {
              "method": "canonical form equality",
              "notes": "each vector's canonical form is compared byte-for-byte with the expected output. Variant directories select the algorithm and comment handling; .xpath vectors compare an XPath-selected node-set subset and .ns vectors carry the Exclusive C14N InclusiveNamespaces prefix list."
            }
          },
          "known_failure_count": 52
        },
        "relaxng": {
          "metrics": {
            "total": 159,
            "scored": 159,
            "passed": 142,
            "failed": 17,
            "pass_rate": 0.893082,
            "failure_buckets": {
              "expected invalid, accepted": 5,
              "expected valid, rejected": 3,
              "schema compile failed": 5,
              "schema unexpectedly compiled": 4
            },
            "breakdown": {
              "valid": {
                "total": 112,
                "scored": 112,
                "passed": 104,
                "failed": 8,
                "pass_rate": 0.928571
              },
              "invalid": {
                "total": 42,
                "scored": 42,
                "passed": 37,
                "failed": 5,
                "pass_rate": 0.880952
              },
              "schema_error": {
                "total": 5,
                "scored": 5,
                "passed": 1,
                "failed": 4,
                "pass_rate": 0.2
              }
            },
            "scoring": {
              "method": "RELAX NG validation verdict + schema compile verdict",
              "notes": "a valid instance must validate against its schema, an invalid instance must be rejected, and a schema_error case requires the schema to be rejected at compile time. The expected verdict is the result/.err line from the corpus (validates / fails to validate / schema error)."
            }
          },
          "known_failure_count": 17
        },
        "dtd-validation": {
          "metrics": {
            "total": 238,
            "scored": 238,
            "passed": 229,
            "failed": 9,
            "pass_rate": 0.962185,
            "failure_buckets": {
              "invalid accepted": 1,
              "parse error": 8
            },
            "breakdown": {
              "invalid": {
                "total": 238,
                "scored": 238,
                "passed": 229,
                "failed": 9,
                "pass_rate": 0.962185
              }
            },
            "scoring": {
              "method": "DTD validation verdict (valid documents validate, invalid documents fail)",
              "notes": "valid XMLTS documents must validate against their DOCTYPE; invalid documents are well-formed but must fail DTD validation. Legacy XML 1.0 editions and NAMESPACE=no tests are excluded by the manifest."
            }
          },
          "known_failure_count": 9
        }
      }
    },
    "moxml-rs": {
      "version": "0.1.23",
      "pin": "0.1.23",
      "pin_match": true,
      "language": "rust",
      "runtime": {
        "engines": {
          "yeptris": "0.6.126",
          "teptris": "0.3.42"
        }
      },
      "engine_pins": {
        "yeptris": "0.6.126",
        "teptris": "0.3.42"
      },
      "engine_pin_match": {
        "teptris": true,
        "yeptris": true
      },
      "crate_pins": {
        "leptris": "1.10.34",
        "yeptris": "0.6.126",
        "teptris": "0.4.9",
        "canon-rs": "0.1.4"
      },
      "suites": {
        "xmlts": {
          "metrics": {
            "total": 2585,
            "scored": 1904,
            "passed": 1265,
            "failed": 639,
            "skipped": 681,
            "not_scored": 238,
            "not_applicable": 434,
            "missing": 9,
            "pass_rate": 0.664391,
            "exclusions": {
              "DTD validity not evaluated": 238,
              "NAMESPACE=no (namespace-unaware test)": 14,
              "external-entity not-wf (non-validating parser)": 92,
              "external-subset not-wf (non-validating parser)": 15,
              "legacy XML 1.0 edition (1-4)": 313,
              "missing file": 9
            },
            "failure_buckets": {
              "error rejected": 26,
              "not-wf accepted": 402,
              "valid rejected": 211
            },
            "categories": {
              "valid": {
                "total": 812,
                "accepted": 592,
                "rejected": 220,
                "missing": 0,
                "scored": 800,
                "passed": 589,
                "failed": 211,
                "not_scored": 0,
                "not_applicable": 12,
                "skipped": 12,
                "exclusions": {
                  "NAMESPACE=no (namespace-unaware test)": 12
                },
                "expectation": "accepted",
                "pass_rate": 0.73625
              },
              "not-wf": {
                "total": 1498,
                "accepted": 705,
                "rejected": 786,
                "missing": 7,
                "scored": 1072,
                "passed": 670,
                "failed": 402,
                "not_scored": 0,
                "not_applicable": 419,
                "skipped": 426,
                "exclusions": {
                  "external-entity not-wf (non-validating parser)": 92,
                  "external-subset not-wf (non-validating parser)": 15,
                  "legacy XML 1.0 edition (1-4)": 312,
                  "missing file": 7
                },
                "expectation": "rejected",
                "pass_rate": 0.625
              },
              "error": {
                "total": 33,
                "accepted": 7,
                "rejected": 26,
                "missing": 0,
                "scored": 32,
                "passed": 6,
                "failed": 26,
                "not_scored": 0,
                "not_applicable": 1,
                "skipped": 1,
                "exclusions": {
                  "legacy XML 1.0 edition (1-4)": 1
                },
                "expectation": "accepted",
                "pass_rate": 0.1875
              },
              "invalid": {
                "total": 242,
                "accepted": 161,
                "rejected": 79,
                "missing": 2,
                "scored": 0,
                "passed": 0,
                "failed": 0,
                "not_scored": 238,
                "not_applicable": 2,
                "skipped": 242,
                "exclusions": {
                  "DTD validity not evaluated": 238,
                  "NAMESPACE=no (namespace-unaware test)": 2,
                  "missing file": 2
                },
                "dtd_validity": "not_evaluated",
                "wf_accepted": 161,
                "wf_rejected": 79,
                "expectation": "not_scored",
                "pass_rate": 0.0
              }
            },
            "scoring": {
              "method": "well-formedness agreement",
              "expectations": {
                "valid": "accepted",
                "error": "accepted",
                "not-wf": "rejected",
                "invalid": "not scored (WF only; DTD validity not evaluated)"
              },
              "applicability": {
                "edition": "XML 1.0 5th edition / XML 1.1 (EDITION without 5 excluded as legacy)",
                "namespace": "namespace-aware runtime (NAMESPACE=no excluded)",
                "external_entities": "non-validating parser does not read external entities (external-entity not-wf excluded)"
              }
            }
          },
          "known_failure_count": 639
        },
        "html5lib-tree-construction": {
          "metrics": {
            "total": 1792,
            "scored": 1792,
            "passed": 1732,
            "failed": 60,
            "unsupported": 0,
            "missing": 0,
            "skipped": 0,
            "pass_rate": 0.966518,
            "failure_buckets": {
              "DOCTYPE mismatch": 8,
              "tree mismatch": 52
            },
            "unsupported_buckets": {},
            "categories": {
              "tree-construction": {
                "total": 1792,
                "passed": 1732,
                "failed": 60,
                "unsupported": 0,
                "missing": 0,
                "scored": 1792,
                "skipped": 0,
                "pass_rate": 0.966518
              }
            },
            "by_kind": {
              "document": {
                "scored": 1600,
                "passed": 1562,
                "failed": 38,
                "unsupported": 0,
                "pass_rate": 0.97625
              },
              "fragment": {
                "scored": 192,
                "passed": 170,
                "failed": 22,
                "unsupported": 0,
                "pass_rate": 0.885417
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests, foreign (svg/math) fragment contexts and template contents are scored (template children serialize under the content pseudo-node)."
            }
          },
          "known_failure_count": 60
        },
        "wpt-html-parsing": {
          "metrics": {
            "total": 1973,
            "scored": 1967,
            "passed": 1801,
            "failed": 166,
            "unsupported": 6,
            "missing": 0,
            "skipped": 6,
            "pass_rate": 0.915608,
            "failure_buckets": {
              "DOCTYPE mismatch": 8,
              "tree mismatch": 158
            },
            "unsupported_buckets": {
              "script-on (no scripting flag)": 6
            },
            "categories": {
              "tree-construction": {
                "total": 1973,
                "passed": 1801,
                "failed": 166,
                "unsupported": 6,
                "missing": 0,
                "exclusions": {
                  "script-on (no scripting flag)": 6
                },
                "scored": 1967,
                "skipped": 6,
                "pass_rate": 0.915608
              }
            },
            "by_kind": {
              "document": {
                "scored": 1761,
                "passed": 1619,
                "failed": 142,
                "unsupported": 6,
                "pass_rate": 0.919364
              },
              "fragment": {
                "scored": 206,
                "passed": 182,
                "failed": 24,
                "unsupported": 0,
                "pass_rate": 0.883495
              }
            },
            "scoring": {
              "method": "exact tree match (html5lib tree-dump format)",
              "notes": "parser errors are not compared; #script-on tests, foreign (svg/math) fragment contexts and template contents are scored (template children serialize under the content pseudo-node)."
            }
          },
          "known_failure_count": 166
        },
        "xsd": {
          "metrics": {
            "total": 39387,
            "scored": 39268,
            "passed": 38320,
            "failed": 948,
            "not_scored": 82,
            "not_applicable": 37,
            "missing": 0,
            "pass_rate": 0.975858,
            "failure_buckets": {
              "instance: invalid accepted": 371,
              "instance: other": 3,
              "instance: valid rejected": 188,
              "schema: invalid accepted": 386
            },
            "breakdown": {
              "schema": {
                "total": 14342,
                "scored": 14330,
                "passed": 13944,
                "failed": 386,
                "not_scored": 12,
                "not_applicable": 0,
                "missing": 0,
                "pass_rate": 0.973064
              },
              "instance": {
                "total": 25045,
                "scored": 24938,
                "passed": 24376,
                "failed": 562,
                "not_scored": 70,
                "not_applicable": 37,
                "missing": 0,
                "pass_rate": 0.977464
              }
            },
            "scoring": {
              "method": "schema compile validity + instance validation validity",
              "notes": "schemaTest passes when compile accepts a valid schema or rejects an invalid one; instanceTest passes when validate's valid/invalid verdict matches the catalog."
            }
          },
          "known_failure_count": 948
        },
        "toml": {
          "metrics": {
            "total": 679,
            "scored": 679,
            "passed": 679,
            "failed": 0,
            "pass_rate": 1.0,
            "failure_buckets": {},
            "breakdown": {
              "invalid": {
                "total": 474,
                "scored": 474,
                "passed": 474,
                "failed": 0,
                "pass_rate": 1.0
              },
              "valid": {
                "total": 205,
                "scored": 205,
                "passed": 205,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "parsed value equality + validity",
              "notes": "valid documents are compared semantically against the toml-test typed-JSON wire value (numeric floats, datetime instants, integer/string/bool exact); invalid documents must be rejected. The toml-test files-toml-1.0.0 list selects the TOML 1.0 cases."
            }
          },
          "known_failure_count": 0
        },
        "yaml": {
          "metrics": {
            "total": 402,
            "scored": 402,
            "passed": 398,
            "failed": 4,
            "pass_rate": 0.99005,
            "failure_buckets": {
              "tree mismatch": 2,
              "valid rejected": 2
            },
            "breakdown": {
              "valid": {
                "total": 308,
                "scored": 308,
                "passed": 304,
                "failed": 4,
                "pass_rate": 0.987013
              },
              "tree": {
                "total": 282,
                "scored": 282,
                "passed": 278,
                "failed": 4,
                "pass_rate": 0.985816
              },
              "invalid": {
                "total": 94,
                "scored": 94,
                "passed": 94,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "parse validity + data-model (tree) equality",
              "notes": "valid documents must parse under the YAML 1.2 core schema and, where the data variant carries in.json, their data model must equal the expected JSON documents (numbers compared by value); invalid documents (empty error file) must be rejected. The 'tree' breakdown covers the valid documents that carry in.json."
            }
          },
          "known_failure_count": 4
        },
        "json": {
          "metrics": {
            "total": 318,
            "scored": 283,
            "passed": 283,
            "failed": 0,
            "not_scored": 35,
            "pass_rate": 1.0,
            "failure_buckets": {},
            "breakdown": {
              "undefined": {
                "total": 35,
                "scored": 0,
                "passed": 0,
                "failed": 0,
                "not_scored": 35,
                "pass_rate": 0.0
              },
              "reject": {
                "total": 188,
                "scored": 188,
                "passed": 188,
                "failed": 0,
                "pass_rate": 1.0
              },
              "accept": {
                "total": 95,
                "scored": 95,
                "passed": 95,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "RFC 8259 acceptance/rejection agreement",
              "notes": "y_* documents must be accepted, n_* documents must be rejected; i_* documents are implementation-defined and reported as not scored. Input must be valid UTF-8."
            }
          },
          "known_failure_count": 0
        },
        "json-jcs": {
          "metrics": {
            "total": 6,
            "scored": 6,
            "passed": 6,
            "failed": 0,
            "pass_rate": 1.0,
            "failure_buckets": {},
            "breakdown": {
              "vectors": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              }
            },
            "scoring": {
              "method": "RFC 8785 canonical form equality",
              "notes": "each vector input is canonicalized and the canonical bytes are compared with the published expected output."
            }
          },
          "known_failure_count": 0
        },
        "c14n": {
          "metrics": {
            "total": 76,
            "scored": 76,
            "passed": 16,
            "failed": 60,
            "pass_rate": 0.210526,
            "failure_buckets": {
              "canonical form mismatch": 54,
              "parse error": 6
            },
            "breakdown": {
              "1-1-without-comments": {
                "total": 28,
                "scored": 28,
                "passed": 4,
                "failed": 24,
                "pass_rate": 0.142857
              },
              "full": {
                "total": 18,
                "scored": 18,
                "passed": 6,
                "failed": 12,
                "pass_rate": 0.333333
              },
              "subset": {
                "total": 58,
                "scored": 58,
                "passed": 10,
                "failed": 48,
                "pass_rate": 0.172414
              },
              "exc-without-comments": {
                "total": 21,
                "scored": 21,
                "passed": 6,
                "failed": 15,
                "pass_rate": 0.285714
              },
              "with-comments": {
                "total": 7,
                "scored": 7,
                "passed": 2,
                "failed": 5,
                "pass_rate": 0.285714
              },
              "without-comments": {
                "total": 20,
                "scored": 20,
                "passed": 4,
                "failed": 16,
                "pass_rate": 0.2
              }
            },
            "scoring": {
              "method": "canonical form equality",
              "notes": "each vector's canonical form is compared byte-for-byte with the expected output. Variant directories select the algorithm and comment handling; .xpath vectors compare an XPath-selected node-set subset and .ns vectors carry the Exclusive C14N InclusiveNamespaces prefix list."
            }
          },
          "known_failure_count": 60
        },
        "relaxng": {
          "metrics": {
            "total": 159,
            "scored": 159,
            "passed": 139,
            "failed": 20,
            "pass_rate": 0.874214,
            "failure_buckets": {
              "expected invalid, accepted": 5,
              "expected valid, rejected": 4,
              "instance parse error": 2,
              "schema compile failed": 5,
              "schema unexpectedly compiled": 4
            },
            "breakdown": {
              "valid": {
                "total": 112,
                "scored": 112,
                "passed": 101,
                "failed": 11,
                "pass_rate": 0.901786
              },
              "invalid": {
                "total": 42,
                "scored": 42,
                "passed": 37,
                "failed": 5,
                "pass_rate": 0.880952
              },
              "schema_error": {
                "total": 5,
                "scored": 5,
                "passed": 1,
                "failed": 4,
                "pass_rate": 0.2
              }
            },
            "scoring": {
              "method": "RELAX NG validation verdict + schema compile verdict",
              "notes": "a valid instance must validate against its schema, an invalid instance must be rejected, and a schema_error case requires the schema to be rejected at compile time. The expected verdict is the result/.err line from the corpus (validates / fails to validate / schema error)."
            }
          },
          "known_failure_count": 20
        }
      }
    }
  },
  "thresholds": {
    "xmlts": {
      "pass_rate_floor": {
        "moxml-ruby": 0.99895,
        "moxml-rs": 0.664391
      }
    },
    "html5lib-tree-construction": {
      "pass_rate_floor": {
        "moxml-ruby": 0.963728,
        "moxml-rs": 0.960938
      },
      "target": 0.95
    },
    "wpt-html-parsing": {
      "pass_rate_floor": {
        "moxml-ruby": 0.918149,
        "moxml-rs": 0.915608
      },
      "target": 1.0
    },
    "xsd": {
      "pass_rate_floor": {
        "moxml-ruby": 0.902261,
        "moxml-rs": 0.908042
      }
    },
    "toml": {
      "pass_rate_floor": {
        "moxml-ruby": 1.0,
        "moxml-rs": 1.0
      },
      "target": 0.95
    },
    "yaml": {
      "pass_rate_floor": {
        "moxml-ruby": 0.992537,
        "moxml-rs": 0.99005
      },
      "target": 0.95
    },
    "json": {
      "pass_rate_floor": {
        "moxml-ruby": 0.992933,
        "moxml-rs": 1.0
      }
    },
    "json-jcs": {
      "pass_rate_floor": {
        "moxml-ruby": 1.0,
        "moxml-rs": 1.0
      }
    },
    "c14n": {
      "pass_rate_floor": {
        "moxml-ruby": 0.315789,
        "moxml-rs": 0.184211
      }
    },
    "relaxng": {
      "pass_rate_floor": {
        "moxml-ruby": 0.761006,
        "moxml-rs": 0.754717
      }
    },
    "dtd-validation": {
      "pass_rate_floor": {
        "moxml-ruby": 0.962185
      }
    }
  },
  "history": {
    "schema": 1,
    "snapshots": [
      {
        "generated_at": "2026-12-30T01:23:20Z",
        "commit": "113fa6e",
        "environment": {
          "ruby": "4.1.0",
          "cargo": "cargo 1.94.0 (85eff7c80 2026-01-15)",
          "rustc": "rustc 1.94.0 (4a4ef493e 2026-03-02)",
          "platform": "darwin23"
        },
        "implementations": {
          "moxml-ruby": {
            "version": "0.6.88",
            "pin": "0.6.88",
            "engines": null,
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1074,
                "failed": 1262,
                "pass_rate": 0.45976
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1688,
                "passed": 1383,
                "failed": 305,
                "pass_rate": 0.819313
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 35430,
                "failed": 3838,
                "pass_rate": 0.902261
              }
            }
          },
          "moxml-rs": {
            "version": "0.1.19",
            "pin": "0.1.19",
            "engines": null,
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1385,
                "failed": 951,
                "pass_rate": 0.592894
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1721,
                "passed": 788,
                "failed": 933,
                "pass_rate": 0.457873
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 35657,
                "failed": 3611,
                "pass_rate": 0.908042
              }
            }
          }
        }
      },
      {
        "generated_at": "2026-12-30T09:01:48Z",
        "commit": "fba5451",
        "environment": {
          "ruby": "4.1.0",
          "cargo": "cargo 1.98.0 (797e8a9bc 2026-08-05) (Homebrew)",
          "rustc": "rustc 1.98.0 (88d9e12ae 2026-08-18) (Homebrew)",
          "platform": "darwin23"
        },
        "implementations": {
          "moxml-ruby": {
            "version": "0.6.88",
            "pin": "0.6.88",
            "engines": {
              "leptris": "1.10.22.0",
              "yeptris": "0.6.123.0",
              "teptris": "0.3.40.0",
              "canon": "0.3.146"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1074,
                "failed": 1262,
                "pass_rate": 0.45976
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1688,
                "passed": 1383,
                "failed": 305,
                "pass_rate": 0.819313
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 35430,
                "failed": 3838,
                "pass_rate": 0.902261
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 399,
                "failed": 3,
                "pass_rate": 0.992537
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 281,
                "failed": 2,
                "pass_rate": 0.992933
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 19,
                "failed": 57,
                "pass_rate": 0.25
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 121,
                "failed": 38,
                "pass_rate": 0.761006
              }
            }
          },
          "moxml-rs": {
            "version": "0.1.19",
            "pin": "0.1.19",
            "engines": {
              "yeptris": "0.6.121",
              "teptris": "0.3.40"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1385,
                "failed": 951,
                "pass_rate": 0.592894
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1721,
                "passed": 788,
                "failed": 933,
                "pass_rate": 0.457873
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 35657,
                "failed": 3611,
                "pass_rate": 0.908042
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 398,
                "failed": 4,
                "pass_rate": 0.99005
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 283,
                "failed": 0,
                "pass_rate": 1.0
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 14,
                "failed": 62,
                "pass_rate": 0.184211
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 120,
                "failed": 39,
                "pass_rate": 0.754717
              }
            }
          }
        }
      },
      {
        "generated_at": "2026-12-31T00:54:39Z",
        "commit": "ca6fefe",
        "environment": {
          "ruby": "4.1.0",
          "cargo": "cargo 1.94.0 (85eff7c80 2026-01-15)",
          "rustc": "rustc 1.94.0 (4a4ef493e 2026-03-02)",
          "platform": "darwin23"
        },
        "implementations": {
          "moxml-ruby": {
            "version": "0.6.93",
            "pin": "0.6.93",
            "engines": {
              "leptris": "1.10.31.0",
              "yeptris": "0.6.124.0",
              "teptris": "0.3.42.0",
              "canon": "0.3.146"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1931,
                "failed": 405,
                "pass_rate": 0.826627
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1727,
                "failed": 65,
                "pass_rate": 0.963728
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38372,
                "failed": 896,
                "pass_rate": 0.977182
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 399,
                "failed": 3,
                "pass_rate": 0.992537
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 281,
                "failed": 2,
                "pass_rate": 0.992933
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 20,
                "failed": 56,
                "pass_rate": 0.263158
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 142,
                "failed": 17,
                "pass_rate": 0.893082
              }
            }
          },
          "moxml-rs": {
            "version": "0.1.22",
            "pin": "0.1.22",
            "engines": {
              "yeptris": "0.6.126",
              "teptris": "0.3.42"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1385,
                "failed": 951,
                "pass_rate": 0.592894
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1722,
                "failed": 70,
                "pass_rate": 0.960938
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38319,
                "failed": 949,
                "pass_rate": 0.975833
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 398,
                "failed": 4,
                "pass_rate": 0.99005
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 283,
                "failed": 0,
                "pass_rate": 1.0
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 16,
                "failed": 60,
                "pass_rate": 0.210526
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 139,
                "failed": 20,
                "pass_rate": 0.874214
              }
            }
          }
        }
      },
      {
        "generated_at": "2026-12-31T08:08:36Z",
        "commit": "9ef45a6",
        "environment": {
          "ruby": "4.1.0",
          "cargo": "cargo 1.94.0 (85eff7c80 2026-01-15)",
          "rustc": "rustc 1.94.0 (4a4ef493e 2026-03-02)",
          "platform": "darwin23"
        },
        "implementations": {
          "moxml-ruby": {
            "version": "0.6.95",
            "pin": "0.6.95",
            "engines": {
              "leptris": "1.10.31.0",
              "yeptris": "0.6.124.0",
              "teptris": "0.3.42.0",
              "canon": "0.3.146"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1931,
                "failed": 405,
                "pass_rate": 0.826627
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1727,
                "failed": 65,
                "pass_rate": 0.963728
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38373,
                "failed": 895,
                "pass_rate": 0.977208
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 399,
                "failed": 3,
                "pass_rate": 0.992537
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 281,
                "failed": 2,
                "pass_rate": 0.992933
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 20,
                "failed": 56,
                "pass_rate": 0.263158
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 142,
                "failed": 17,
                "pass_rate": 0.893082
              }
            }
          },
          "moxml-rs": {
            "version": "0.1.23",
            "pin": "0.1.23",
            "engines": {
              "yeptris": "0.6.126",
              "teptris": "0.3.42"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 2336,
                "passed": 1385,
                "failed": 951,
                "pass_rate": 0.592894
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1722,
                "failed": 70,
                "pass_rate": 0.960938
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38320,
                "failed": 948,
                "pass_rate": 0.975858
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 398,
                "failed": 4,
                "pass_rate": 0.99005
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 283,
                "failed": 0,
                "pass_rate": 1.0
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 16,
                "failed": 60,
                "pass_rate": 0.210526
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 139,
                "failed": 20,
                "pass_rate": 0.874214
              }
            }
          }
        }
      },
      {
        "generated_at": "2026-12-31T14:11:15Z",
        "commit": "0bdcbfbd9379f6df35694f9ee2fa007812bbe2ba",
        "environment": {
          "ruby": "4.1.0",
          "cargo": "cargo 1.101.0 (6b5fa4792 2026-12-16)",
          "rustc": "rustc 1.101.0 (4fe83d837 2026-12-22)",
          "platform": "linux"
        },
        "implementations": {
          "moxml-ruby": {
            "version": "0.6.95",
            "pin": "0.6.95",
            "engines": {
              "leptris": "1.10.31.0",
              "yeptris": "0.6.124.0",
              "teptris": "0.3.42.0",
              "canon": "0.3.146"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 1904,
                "passed": 1902,
                "failed": 2,
                "pass_rate": 0.99895
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1737,
                "failed": 55,
                "pass_rate": 0.969308
              },
              "wpt-html-parsing": {
                "total": 1973,
                "scored": 1967,
                "passed": 1806,
                "failed": 161,
                "pass_rate": 0.918149
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38411,
                "failed": 857,
                "pass_rate": 0.978176
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 399,
                "failed": 3,
                "pass_rate": 0.992537
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 281,
                "failed": 2,
                "pass_rate": 0.992933
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 24,
                "failed": 52,
                "pass_rate": 0.315789
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 142,
                "failed": 17,
                "pass_rate": 0.893082
              },
              "dtd-validation": {
                "total": 238,
                "scored": 238,
                "passed": 229,
                "failed": 9,
                "pass_rate": 0.962185
              }
            }
          },
          "moxml-rs": {
            "version": "0.1.23",
            "pin": "0.1.23",
            "engines": {
              "yeptris": "0.6.126",
              "teptris": "0.3.42"
            },
            "suites": {
              "xmlts": {
                "total": 2585,
                "scored": 1904,
                "passed": 1265,
                "failed": 639,
                "pass_rate": 0.664391
              },
              "html5lib-tree-construction": {
                "total": 1792,
                "scored": 1792,
                "passed": 1732,
                "failed": 60,
                "pass_rate": 0.966518
              },
              "wpt-html-parsing": {
                "total": 1973,
                "scored": 1967,
                "passed": 1801,
                "failed": 166,
                "pass_rate": 0.915608
              },
              "xsd": {
                "total": 39387,
                "scored": 39268,
                "passed": 38320,
                "failed": 948,
                "pass_rate": 0.975858
              },
              "toml": {
                "total": 679,
                "scored": 679,
                "passed": 679,
                "failed": 0,
                "pass_rate": 1.0
              },
              "yaml": {
                "total": 402,
                "scored": 402,
                "passed": 398,
                "failed": 4,
                "pass_rate": 0.99005
              },
              "json": {
                "total": 318,
                "scored": 283,
                "passed": 283,
                "failed": 0,
                "pass_rate": 1.0
              },
              "json-jcs": {
                "total": 6,
                "scored": 6,
                "passed": 6,
                "failed": 0,
                "pass_rate": 1.0
              },
              "c14n": {
                "total": 76,
                "scored": 76,
                "passed": 16,
                "failed": 60,
                "pass_rate": 0.210526
              },
              "relaxng": {
                "total": 159,
                "scored": 159,
                "passed": 139,
                "failed": 20,
                "pass_rate": 0.874214
              }
            }
          }
        }
      }
    ]
  },
  "not_wired": [
    {
      "id": "xsd-1.1",
      "title": "W3C XML Schema Test Suite — XSD 1.1 test sets (saxonMeta, ibmMeta, oracleMeta)",
      "status": "not_yet_wired",
      "reason": "XSD 1.1 features (assertions, CTA, conditional type assignment, 1.1 datatypes) are outside the XSD 1.0 processing model; the report covers the XSD 1.0 test sets only. XSD 1.1 feature work is tracked in moxml#916."
    },
    {
      "id": "schematron",
      "title": "ISO Schematron conformance suite (Schematron/schematron)",
      "status": "not_yet_wired",
      "reason": "A public conformance suite exists (Schematron/schematron conformance-xslt.txt), but the pinned moxml 0.6.95 / 0.1.23 releases ship no Schematron face; wire when the native Schematron validator lands."
    },
    {
      "id": "xpath-qt3",
      "title": "W3C XPath 3.1 / QT3 test suite",
      "status": "not_yet_wired",
      "reason": "The QT3 suite is large and targets XPath 3.1 with environment-dependent tests; the pinned runtimes expose XPath 1.0/2.0 subsets only. A pinned QT3 subset runner follows when full XPath 3.1 support lands."
    },
    {
      "id": "xslt",
      "title": "W3C XSLT test suite",
      "status": "not_yet_wired",
      "reason": "The W3C XSLT 2.0/3.0 test suite is not pinned and the pinned moxml 0.6.95 / 0.1.23 runtimes do not ship XSLT 2.0; wire when the XSLT track (moxml#919) lands."
    },
    {
      "id": "xml-catalogs-xinclude",
      "title": "OASIS XML Catalogs 1.1 and W3C XInclude 1.0 test suites",
      "status": "not_yet_wired",
      "reason": "The pinned runtimes do not implement catalog resolution or XInclude processing; wire when the catalogs/XInclude track (moxml#918) lands."
    },
    {
      "id": "xml-signature",
      "title": "W3C XML Signature interoperability vectors",
      "status": "not_yet_wired",
      "reason": "No pinned external XML Signature suite runner is wired; wire when the XML Signature track (moxml#920) lands."
    },
    {
      "id": "wpt-html-tokenizer",
      "title": "HTML tokenizer test suite (html5lib-tests tokenizer/*.test)",
      "status": "not_yet_wired",
      "reason": "Investigated at the pinned WPT commit 2d0609126d9c957eb411405e1efe136d0d3fe338: web-platform-tests html/ has no tokenizer .dat/.test vector suite (html/syntax/parsing/resources is tree construction only). The tokenizer vectors remain in html5lib-tests@9329e64694e7835d0dcff9811e22856ef6ad16f9 under tokenizer/*.test (13 files). The moxml runtimes expose no tokenizer event API yet; wire a pinned tokenizer runner when one lands."
    },
    {
      "id": "wpt-html-encoding",
      "title": "HTML encoding sniffing / decoding suite",
      "status": "not_yet_wired",
      "reason": "Investigated at the pinned WPT commit: WPT html/syntax/charset and html/syntax/parsing-html-fragments are browser DOM/JS tests (not standalone vector suites), and WPT encoding/ tests the Encoding Standard browser API. The only standalone HTML encoding vectors are html5lib-tests encoding/*.dat (pinned html5lib commit), which require an encoding-sniffing entry point; the moxml parse_html faces take decoded strings. Wire when byte-oriented encoding sniffing is exposed."
    },
    {
      "id": "wpt-html-serializer",
      "title": "HTML fragment serialization suite",
      "status": "not_yet_wired",
      "reason": "Investigated at the pinned WPT commit: WPT html/syntax/serializing-html-fragments contains browser DOM tests (JS harness + innerHTML/outerHTML expectations), not standalone vector fixtures. The standalone serializer vectors remain in html5lib-tests@9329e64694e7835d0dcff9811e22856ef6ad16f9 under serializer/*.test (230 tests), but their inputs are token streams and moxml exposes no tokenizer-to-tree serializer input API. Wire a pinned serializer runner when the token-stream/serializer API lands."
    }
  ]
} as const;
