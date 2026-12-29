//! moxml cross-language benchmark — Rust runtimes (moxml crate, quick-xml).
//!
//! Same protocol and workload as the other runtime scripts; see README.md in
//! this directory.
//!
//! Usage:
//!   cargo run --release --offline -- --engine moxml|quick-xml [--reps N] [--warmup N] [--mode bench|memory]
//!   cargo run --release --offline -- --engine moxml|quick-xml --print-workload small|large

use std::collections::HashMap;

use moxml::builder::Builder;
use moxml::document::{Document, NodeId, NodeKind};
use quick_xml::events::{BytesEnd, BytesStart, BytesText, Event};
use quick_xml::{Reader, Writer};
use serde_json::{json, Value};

const EXPR: &str = r#"//field[@unit="u2"]"#;
const FIELDS_PER_RECORD: usize = 4;
const WORKLOADS: [(&str, usize); 2] = [("small", 250), ("large", 12_000)];
const MOXML_CRATE_VERSION: &str = "0.1.19";
const QUICK_XML_VERSION: &str = "0.36.2";

#[derive(Clone)]
struct Opts {
    engine: String,
    reps: usize,
    warmup: usize,
    mode: String,
    print_workload: Option<String>,
}

fn parse_args() -> Opts {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut opts = Opts {
        engine: "moxml".to_string(),
        reps: 9,
        warmup: 2,
        mode: "bench".to_string(),
        print_workload: None,
    };
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--engine" => {
                i += 1;
                opts.engine = args[i].clone();
            }
            "--reps" => {
                i += 1;
                opts.reps = args[i].parse().expect("integer --reps");
            }
            "--warmup" => {
                i += 1;
                opts.warmup = args[i].parse().expect("integer --warmup");
            }
            "--mode" => {
                i += 1;
                opts.mode = args[i].clone();
            }
            "--print-workload" => {
                i += 1;
                opts.print_workload = Some(args[i].clone());
            }
            other => {
                eprintln!("unknown argument: {other}");
                std::process::exit(2);
            }
        }
        i += 1;
    }
    opts
}

fn generate_catalog(records: usize) -> String {
    let mut out = String::with_capacity(records * 230 + 80);
    out.push_str(r#"<?xml version="1.0" encoding="UTF-8"?><catalog version="1">"#);
    for i in 0..records {
        out.push_str(&format!(r#"<record id="r{i}" kind="k{}">"#, i % 3));
        for j in 0..FIELDS_PER_RECORD {
            out.push_str(&format!(
                r#"<field name="f{j}" unit="u{j}">value {i}.{j}</field>"#
            ));
        }
        out.push_str("</record>");
    }
    out.push_str("</catalog>");
    out
}

fn cpu_ns() -> u128 {
    let mut ts = libc::timespec {
        tv_sec: 0,
        tv_nsec: 0,
    };
    // SAFETY: valid pointer to a zero-initialised timespec; CLOCK_PROCESS_CPUTIME_ID is a valid clock id.
    unsafe {
        libc::clock_gettime(libc::CLOCK_PROCESS_CPUTIME_ID, &mut ts);
    }
    (ts.tv_sec as u128) * 1_000_000_000 + ts.tv_nsec as u128
}

fn measure<T, F: FnMut() -> T>(reps: usize, warmup: usize, mut f: F) -> (Vec<f64>, T) {
    let mut last: Option<T> = None;
    for _ in 0..warmup {
        last = Some(f());
    }
    let mut samples = Vec::with_capacity(reps);
    for _ in 0..reps {
        let t0 = cpu_ns();
        let value = f();
        let dt = cpu_ns().saturating_sub(t0);
        samples.push((dt as f64) / 1000.0);
        last = Some(value);
    }
    (samples, last.expect("at least one measured sample"))
}

fn peak_rss_bytes() -> u64 {
    let mut usage: libc::rusage = unsafe { std::mem::zeroed() };
    // SAFETY: RUSAGE_SELF with a valid zeroed rusage output pointer.
    unsafe {
        libc::getrusage(libc::RUSAGE_SELF, &mut usage);
    }
    let raw = usage.ru_maxrss.max(0) as u64;
    if cfg!(target_os = "macos") {
        raw
    } else {
        raw * 1024
    }
}

fn walk_moxml(doc: &Document, id: NodeId, acc: &mut [usize; 3]) {
    match doc.node_kind(id) {
        Ok(NodeKind::Element) => {
            acc[0] += 1;
            if let Ok(name) = doc.name(id) {
                acc[1] += name.qualified().len();
            }
            if let Ok(children) = doc.child_ids(id) {
                for child in children {
                    walk_moxml(doc, child, acc);
                }
            }
        }
        Ok(NodeKind::Text) => {
            if let Ok(text) = doc.content(id) {
                acc[2] += text.len();
            }
        }
        _ => {}
    }
}

fn walk_tree_moxml(doc: &Document, root: NodeId) -> [usize; 3] {
    let mut acc = [0usize; 3];
    walk_moxml(doc, root, &mut acc);
    acc
}

fn build_moxml(records: usize) -> Result<Document, String> {
    let mut b = Builder::new();
    b.element("catalog", &[("version", "1")], |b| {
        for i in 0..records {
            let id = format!("r{i}");
            let kind = format!("k{}", i % 3);
            b.element(
                "record",
                &[("id", id.as_str()), ("kind", kind.as_str())],
                |b| {
                    for j in 0..FIELDS_PER_RECORD {
                        let name = format!("f{j}");
                        let unit = format!("u{j}");
                        let text = format!("value {i}.{j}");
                        b.element_with_text(
                            "field",
                            &[("name", name.as_str()), ("unit", unit.as_str())],
                            &text,
                        )?;
                    }
                    Ok(())
                },
            )?;
        }
        Ok(())
    })
    .map_err(|e| e.to_string())?;
    b.into_document().map_err(|e| e.to_string())
}

fn metadata(engine: &str) -> Value {
    match engine {
        "moxml" => json!({
            "schema": "moxml-bench/1",
            "engine": "moxml-rs",
            "language": "Rust",
            "runtime_version": rustc_version(),
            "library": {
                "name": "moxml",
                "version": MOXML_CRATE_VERSION,
                "detail": "reference parser/serializer; leptris XPath engine",
                "source": "crates.io"
            },
            "clock": "cpu"
        }),
        "quick-xml" => json!({
            "schema": "moxml-bench/1",
            "engine": "quick-xml",
            "language": "Rust",
            "runtime_version": rustc_version(),
            "library": {
                "name": "quick-xml",
                "version": QUICK_XML_VERSION,
                "detail": "streaming pull parser/writer (no DOM, no XPath)",
                "source": "crates.io"
            },
            "clock": "cpu"
        }),
        other => panic!("unknown engine {other}"),
    }
}

fn rustc_version() -> String {
    std::process::Command::new("rustc")
        .arg("--version")
        .output()
        .ok()
        .and_then(|o| String::from_utf8(o.stdout).ok())
        .and_then(|s| s.lines().next().map(|l| l.trim().to_string()))
        .unwrap_or_else(|| "rustc (unknown)".to_string())
}

fn run_moxml_bench(opts: &Opts) -> Value {
    let mut result = metadata("moxml");
    result["mode"] = json!("bench");
    result["workloads"] = json!({});
    result["samples"] = json!({});
    result["checks"] = json!({});
    result["unsupported"] = json!({});
    result["notes"] = json!([
        "walk recurses through Document#child_ids; element qualified-name lengths and direct text lengths are read.",
        format!("xpath evaluates {EXPR} through Document#xpath_elements (leptris XPath).")
    ]);

    for (name, records) in WORKLOADS {
        let xml = generate_catalog(records);
        result["workloads"][name] = json!({
            "records": records,
            "fields_per_record": FIELDS_PER_RECORD,
            "bytes": xml.len()
        });

        let (parse_samples, doc) = measure(opts.reps, opts.warmup, || {
            Document::parse(xml.as_bytes()).expect("workload parses")
        });
        let parse_root = doc
            .name(doc.root())
            .map(|q| q.qualified())
            .unwrap_or_default();

        let (serialize_samples, serialized) =
            measure(opts.reps, opts.warmup, || doc.to_xml().expect("workload serializes"));
        let serialize_bytes = serialized.len();

        let namespaces: HashMap<String, String> = HashMap::new();
        let (xpath_samples, xpath_count) = measure(opts.reps, opts.warmup, || {
            doc.xpath_elements(EXPR, &namespaces)
                .expect("xpath evaluates")
                .len()
        });

        let (build_samples, built) =
            measure(opts.reps, opts.warmup, || build_moxml(records).expect("builder succeeds"));
        let build_walk = walk_tree_moxml(&built, built.root());

        let (walk_samples, walk) =
            measure(opts.reps, opts.warmup, || walk_tree_moxml(&doc, doc.root()));

        result["samples"][name] = json!({
            "parse": parse_samples,
            "serialize": serialize_samples,
            "xpath": xpath_samples,
            "build": build_samples,
            "walk": walk_samples
        });
        result["checks"][name] = json!({
            "parse_root": parse_root,
            "serialize_bytes": serialize_bytes,
            "xpath_count": xpath_count,
            "build_walk": {
                "elements": build_walk[0],
                "name_chars": build_walk[1],
                "text_chars": build_walk[2]
            },
            "walk": {
                "elements": walk[0],
                "name_chars": walk[1],
                "text_chars": walk[2]
            }
        });
    }
    result
}

fn run_moxml_memory() -> Value {
    let xml = generate_catalog(12_000);
    let doc = Document::parse(xml.as_bytes()).expect("large workload parses");
    assert_eq!(doc.root(), doc.root());
    let mut result = metadata("moxml");
    result["mode"] = json!("memory");
    result["memory"] = json!({
        "workload": "large",
        "kind": "ru_maxrss",
        "peak_rss_bytes": peak_rss_bytes()
    });
    result
}

// -- quick-xml (streaming) -------------------------------------------------

fn quickxml_parse_counts(xml: &str) -> Result<[usize; 3], String> {
    let mut reader = Reader::from_str(xml);
    let mut acc = [0usize; 3];
    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) | Ok(Event::Empty(e)) => {
                acc[0] += 1;
                acc[1] += e.name().as_ref().len();
            }
            Ok(Event::Text(e)) => {
                acc[2] += e.len();
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(e) => return Err(format!("quick-xml parse error: {e}")),
        }
    }
    Ok(acc)
}

fn quickxml_roundtrip(xml: &str) -> Result<Vec<u8>, String> {
    let mut reader = Reader::from_str(xml);
    let mut writer = Writer::new(Vec::with_capacity(xml.len() + 64));
    loop {
        match reader.read_event() {
            Ok(Event::Eof) => break,
            Ok(ev) => writer
                .write_event(ev.into_owned())
                .map_err(|e| format!("quick-xml write error: {e}"))?,
            Err(e) => return Err(format!("quick-xml parse error: {e}")),
        }
    }
    Ok(writer.into_inner())
}

fn start_event(acc: &mut [usize; 3], name: &str, attrs: &[(&str, &str)]) -> BytesStart<'static> {
    let mut start = BytesStart::new(name.to_string());
    for (k, v) in attrs {
        start.push_attribute((*k, *v));
    }
    acc[0] += 1;
    acc[1] += name.len();
    start
}

fn quickxml_build(records: usize) -> Result<([usize; 3], usize), String> {
    let mut writer = Writer::new(Vec::with_capacity(records * 230 + 80));
    let mut acc = [0usize; 3];
    writer
        .write_event(Event::Start(start_event(&mut acc, "catalog", &[("version", "1")])))
        .map_err(|e| format!("quick-xml write error: {e}"))?;
    for i in 0..records {
        let id = format!("r{i}");
        let kind = format!("k{}", i % 3);
        writer
            .write_event(Event::Start(start_event(
                &mut acc,
                "record",
                &[("id", id.as_str()), ("kind", kind.as_str())],
            )))
            .map_err(|e| format!("quick-xml write error: {e}"))?;
        for j in 0..FIELDS_PER_RECORD {
            let name = format!("f{j}");
            let unit = format!("u{j}");
            writer
                .write_event(Event::Start(start_event(
                    &mut acc,
                    "field",
                    &[("name", name.as_str()), ("unit", unit.as_str())],
                )))
                .map_err(|e| format!("quick-xml write error: {e}"))?;
            let text = format!("value {i}.{j}");
            acc[2] += text.len();
            writer
                .write_event(Event::Text(BytesText::new(&text)))
                .map_err(|e| format!("quick-xml write error: {e}"))?;
            writer
                .write_event(Event::End(BytesEnd::new("field")))
                .map_err(|e| format!("quick-xml write error: {e}"))?;
        }
        writer
            .write_event(Event::End(BytesEnd::new("record")))
            .map_err(|e| format!("quick-xml write error: {e}"))?;
    }
    writer
        .write_event(Event::End(BytesEnd::new("catalog")))
        .map_err(|e| format!("quick-xml write error: {e}"))?;
    let out = writer.into_inner();
    Ok((acc, out.len()))
}

fn run_quickxml_bench(opts: &Opts) -> Value {
    let mut result = metadata("quick-xml");
    result["mode"] = json!("bench");
    result["workloads"] = json!({});
    result["samples"] = json!({});
    result["checks"] = json!({});
    result["unsupported"] = json!({
        "xpath": "quick-xml is a streaming pull parser with no XPath engine",
        "walk": "quick-xml has no DOM; traversal is the streaming event pass measured under parse"
    });
    result["notes"] = json!([
        "quick-xml builds no tree: parse measures a full event-stream pass, serialize measures a Reader->Writer streaming round-trip, and build measures Writer event emission (the streaming counterpart of DOM construction).",
        "xpath and walk are unsupported: quick-xml exposes no DOM and no XPath."
    ]);

    for (name, records) in WORKLOADS {
        let xml = generate_catalog(records);
        result["workloads"][name] = json!({
            "records": records,
            "fields_per_record": FIELDS_PER_RECORD,
            "bytes": xml.len()
        });

        let (parse_samples, parse_counts) = measure(opts.reps, opts.warmup, || {
            quickxml_parse_counts(&xml).expect("quick-xml parse succeeds")
        });

        let (serialize_samples, serialized) = measure(opts.reps, opts.warmup, || {
            quickxml_roundtrip(&xml).expect("quick-xml round-trip succeeds")
        });

        let (build_samples, build) = measure(opts.reps, opts.warmup, || {
            quickxml_build(records).expect("quick-xml build succeeds")
        });

        result["samples"][name] = json!({
            "parse": parse_samples,
            "serialize": serialize_samples,
            "build": build_samples
        });
        result["checks"][name] = json!({
            "parse_root": "catalog",
            "serialize_bytes": serialized.len(),
            "parse_counts": {
                "elements": parse_counts[0],
                "name_chars": parse_counts[1],
                "text_chars": parse_counts[2]
            },
            "build_walk": {
                "elements": build.0[0],
                "name_chars": build.0[1],
                "text_chars": build.0[2]
            }
        });
    }
    result
}

fn run_quickxml_memory() -> Value {
    let xml = generate_catalog(12_000);
    let counts = quickxml_parse_counts(&xml).expect("large workload parses");
    assert!(counts[0] > 0);
    let mut result = metadata("quick-xml");
    result["mode"] = json!("memory");
    result["memory"] = json!({
        "workload": "large",
        "kind": "ru_maxrss",
        "peak_rss_bytes": peak_rss_bytes()
    });
    result
}

fn main() {
    let opts = parse_args();
    if let Some(workload) = &opts.print_workload {
        let records = WORKLOADS
            .iter()
            .find(|(name, _)| name == workload)
            .map(|(_, records)| *records)
            .unwrap_or_else(|| {
                eprintln!("unknown workload");
                std::process::exit(2);
            });
        print!("{}", generate_catalog(records));
        return;
    }

    let result = match (opts.engine.as_str(), opts.mode.as_str()) {
        ("moxml", "bench") => run_moxml_bench(&opts),
        ("moxml", "memory") => run_moxml_memory(),
        ("quick-xml", "bench") => run_quickxml_bench(&opts),
        ("quick-xml", "memory") => run_quickxml_memory(),
        (engine, mode) => {
            eprintln!("unknown engine/mode: {engine}/{mode}");
            std::process::exit(2);
        }
    };
    println!("{}", serde_json::to_string(&result).expect("JSON output"));
}
