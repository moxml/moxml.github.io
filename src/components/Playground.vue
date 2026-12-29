<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { SAMPLE_XML, SAMPLE_XPATH, SAMPLE_XPATH_HINT, SAMPLE_XSD } from '~/data/playground-samples';

type MoxmlModule = typeof import('@moxml/moxml');
type MoxmlDocument = import('@moxml/moxml').Document;
type MoxmlNode = import('@moxml/moxml').Node;
type MoxmlSchema = import('@moxml/moxml').Schema;

const props = defineProps<{ version: string }>();

const xmlInput = ref(SAMPLE_XML);
const xpathInput = ref(SAMPLE_XPATH);
const xsdInput = ref(SAMPLE_XSD);

type EngineState = 'loading' | 'ready' | 'error';

const engineState = ref<EngineState>('loading');
const engineError = ref('');

let moxmlPromise: Promise<MoxmlModule> | null = null;

function loadMoxml(): Promise<MoxmlModule> {
  moxmlPromise ??= import('@moxml/moxml');
  return moxmlPromise;
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function ensureEngine(): Promise<MoxmlModule> {
  const moxml = await loadMoxml();
  await Promise.all([moxml.initEngine(), moxml.initModel()]);
  return moxml;
}

onMounted(async () => {
  try {
    await ensureEngine();
    engineState.value = 'ready';
  } catch (err) {
    engineState.value = 'error';
    engineError.value = errorMessage(err);
  }
});

function resetSamples() {
  xmlInput.value = SAMPLE_XML;
  xpathInput.value = SAMPLE_XPATH;
  xsdInput.value = SAMPLE_XSD;
  xpathResult.value = null;
  xpathError.value = '';
  xpathRan.value = false;
  c14nOutput.value = '';
  digestOutput.value = '';
  c14nError.value = '';
  c14nRan.value = false;
  xsdResult.value = null;
  xsdError.value = '';
  xsdRan.value = false;
}

// ————— XPath —————

interface DisplayNode {
  kindLabel: string;
  name: string;
  text: string;
  attrs: string[];
}

type XPathView =
  | { type: 'nodeset'; nodes: DisplayNode[] }
  | { type: 'boolean'; value: boolean }
  | { type: 'number'; value: number }
  | { type: 'string'; value: string };

const NODE_KIND_LABELS: Record<number, string> = {
  0: 'node',
  1: 'element',
  2: 'text',
  3: 'comment',
  4: 'CDATA',
  5: 'processing instruction',
  6: 'doctype',
};

const xpathBusy = ref(false);
const xpathError = ref('');
const xpathResult = ref<XPathView | null>(null);
const xpathRan = ref(false);

function describeNode(node: MoxmlNode): DisplayNode {
  const kind = node.kind();
  const kindLabel = NODE_KIND_LABELS[kind] ?? 'node';
  const name = node.qualifiedName() ?? node.name() ?? '';
  const text = node.text() ?? '';
  const attrs = kind === 1 ? node.attributePairs().map((attr) => `${attr.name}="${attr.value}"`) : [];
  return { kindLabel, name, text, attrs };
}

async function evaluateXPath() {
  xpathBusy.value = true;
  xpathError.value = '';
  let doc: MoxmlDocument | null = null;
  try {
    const moxml = await ensureEngine();
    doc = await moxml.parse(xmlInput.value);
    const result = doc.xpathTyped(xpathInput.value);
    if (result.isNodeset()) {
      const nodes = result.nodes().map(describeNode);
      xpathResult.value = { type: 'nodeset', nodes };
    } else if (result.kind() === 1) {
      xpathResult.value = { type: 'boolean', value: result.boolean() };
    } else if (result.kind() === 2) {
      xpathResult.value = { type: 'number', value: result.number() };
    } else {
      xpathResult.value = { type: 'string', value: result.stringValue() };
    }
    xpathRan.value = true;
  } catch (err) {
    xpathResult.value = null;
    xpathRan.value = false;
    xpathError.value = errorMessage(err);
  } finally {
    doc?.dispose();
    xpathBusy.value = false;
  }
}

// ————— C14N —————

const c14nBusy = ref(false);
const c14nError = ref('');
const c14nOutput = ref('');
const digestOutput = ref('');
const c14nRan = ref(false);

async function canonicalize() {
  c14nBusy.value = true;
  c14nError.value = '';
  try {
    const moxml = await ensureEngine();
    const canonical = moxml.canonicalizeXml(xmlInput.value);
    const digest = moxml.canonicalDigestXml(xmlInput.value);
    c14nOutput.value = canonical;
    digestOutput.value = digest;
    c14nRan.value = true;
  } catch (err) {
    c14nOutput.value = '';
    digestOutput.value = '';
    c14nRan.value = false;
    c14nError.value = errorMessage(err);
  } finally {
    c14nBusy.value = false;
  }
}

// ————— XSD —————

const xsdBusy = ref(false);
const xsdError = ref('');
const xsdResult = ref<{ valid: boolean; errors: string[] } | null>(null);
const xsdRan = ref(false);

async function validateXsd() {
  xsdBusy.value = true;
  xsdError.value = '';
  let doc: MoxmlDocument | null = null;
  let schema: MoxmlSchema | null = null;
  try {
    const moxml = await ensureEngine();
    doc = await moxml.parse(xmlInput.value);
    schema = await moxml.compileXsd(xsdInput.value);
    xsdResult.value = schema.validate(doc);
    xsdRan.value = true;
  } catch (err) {
    xsdResult.value = null;
    xsdRan.value = false;
    xsdError.value = errorMessage(err);
  } finally {
    schema?.dispose();
    doc?.dispose();
    xsdBusy.value = false;
  }
}
</script>

<template>
  <div class="playground">
    <div class="pg-bar">
      <p class="pg-status" :data-state="engineState" role="status" aria-live="polite">
        <span class="pg-dot" aria-hidden="true"></span>
        <span v-if="engineState === 'loading'">Loading the moxml {{ props.version }} WebAssembly engine…</span>
        <span v-else-if="engineState === 'ready'">
          moxml {{ props.version }} engine ready — parsing, XPath, C14N and XSD validation run locally in your browser.
        </span>
        <span v-else>Engine unavailable.</span>
      </p>
      <button type="button" class="pg-reset" @click="resetSamples">Reset samples</button>
    </div>

    <div v-if="engineState === 'error'" class="pg-alert" role="alert">
      <strong>The moxml engine could not start.</strong>
      <p>This playground needs WebAssembly and JavaScript. Reload the page to try again.</p>
      <code>{{ engineError }}</code>
    </div>

    <section class="pg-panel" aria-labelledby="pg-xml-heading">
      <div class="pg-panel-head">
        <h2 id="pg-xml-heading">XML document</h2>
        <p class="pg-hint">Nothing you type here leaves your browser.</p>
      </div>
      <label class="pg-label" for="pg-xml">XML input</label>
      <textarea
        id="pg-xml"
        v-model="xmlInput"
        class="pg-input"
        rows="14"
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        aria-describedby="pg-xml-hint"
      ></textarea>
      <p id="pg-xml-hint" class="pg-hint">
        Includes a prefixed namespace (<code>xmlns:dc</code>), attributes, nested elements and a comment.
      </p>
    </section>

    <div class="pg-grid">
      <section class="pg-panel" aria-labelledby="pg-xpath-heading">
        <div class="pg-panel-head">
          <h2 id="pg-xpath-heading">XPath 1.0</h2>
        </div>
        <label class="pg-label" for="pg-xpath">Expression</label>
        <input
          id="pg-xpath"
          v-model="xpathInput"
          class="pg-input pg-input-single"
          type="text"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          aria-describedby="pg-xpath-hint"
          @keydown.enter.prevent="evaluateXPath"
        />
        <p id="pg-xpath-hint" class="pg-hint">{{ SAMPLE_XPATH_HINT }}</p>
        <div class="pg-actions">
          <button
            type="button"
            class="pg-button"
            :disabled="xpathBusy || engineState === 'error'"
            @click="evaluateXPath"
          >
            {{ xpathBusy ? 'Evaluating…' : 'Evaluate' }}
          </button>
        </div>

        <div class="pg-result" aria-live="polite">
          <p v-if="xpathError" class="pg-error" role="alert">{{ xpathError }}</p>
          <template v-else-if="xpathRan && xpathResult">
            <template v-if="xpathResult.type === 'nodeset'">
              <p class="pg-result-label">
                {{ xpathResult.nodes.length }}
                {{ xpathResult.nodes.length === 1 ? 'node' : 'nodes' }}
              </p>
              <ol v-if="xpathResult.nodes.length" class="pg-nodes">
                <li v-for="(node, i) in xpathResult.nodes" :key="i">
                  <span class="pg-kind">{{ node.kindLabel }}</span>
                  <code v-if="node.name" class="pg-node-name">
                    &lt;{{ node.name }}<template v-if="node.attrs.length"> {{ node.attrs.join(' ') }}</template>&gt;
                  </code>
                  <span v-if="node.text" class="pg-node-text">{{ node.text }}</span>
                </li>
              </ol>
              <p v-else class="pg-hint">No nodes matched this expression.</p>
            </template>
            <template v-else-if="xpathResult.type === 'boolean'">
              <p class="pg-result-label">Boolean</p>
              <code class="pg-scalar">{{ xpathResult.value }}</code>
            </template>
            <template v-else-if="xpathResult.type === 'number'">
              <p class="pg-result-label">Number</p>
              <code class="pg-scalar">{{ xpathResult.value }}</code>
            </template>
            <template v-else>
              <p class="pg-result-label">String</p>
              <code class="pg-scalar pg-scalar-text">{{ xpathResult.value }}</code>
            </template>
          </template>
        </div>
      </section>

      <section class="pg-panel" aria-labelledby="pg-c14n-heading">
        <div class="pg-panel-head">
          <h2 id="pg-c14n-heading">Canonical XML (C14N 1.0)</h2>
        </div>
        <p class="pg-hint">
          Inclusive canonicalization of the XML document above: attributes sorted, superfluous
          namespace declarations removed, empty elements written long-form. Comments are dropped.
        </p>
        <div class="pg-actions">
          <button
            type="button"
            class="pg-button"
            :disabled="c14nBusy || engineState === 'error'"
            @click="canonicalize"
          >
            {{ c14nBusy ? 'Canonicalizing…' : 'Canonicalize' }}
          </button>
        </div>

        <div class="pg-result" aria-live="polite">
          <p v-if="c14nError" class="pg-error" role="alert">{{ c14nError }}</p>
          <template v-else-if="c14nRan">
            <p class="pg-result-label">Canonical XML</p>
            <pre class="pg-output"><code>{{ c14nOutput }}</code></pre>
            <p class="pg-result-label">SHA-256 canonical digest</p>
            <code class="pg-digest">{{ digestOutput }}</code>
          </template>
        </div>
      </section>
    </div>

    <section class="pg-panel" aria-labelledby="pg-xsd-heading">
      <div class="pg-panel-head">
        <h2 id="pg-xsd-heading">XSD validation</h2>
        <p class="pg-hint">The sample schema matches the sample XML above.</p>
      </div>
      <label class="pg-label" for="pg-xsd">XML Schema</label>
      <textarea
        id="pg-xsd"
        v-model="xsdInput"
        class="pg-input"
        rows="16"
        spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
      ></textarea>
      <div class="pg-actions">
        <button
          type="button"
          class="pg-button"
          :disabled="xsdBusy || engineState === 'error'"
          @click="validateXsd"
        >
          {{ xsdBusy ? 'Validating…' : 'Validate' }}
        </button>
      </div>

      <div class="pg-result" aria-live="polite">
        <p v-if="xsdError" class="pg-error" role="alert">{{ xsdError }}</p>
        <template v-else-if="xsdRan && xsdResult">
          <p v-if="xsdResult.valid" class="pg-verdict pg-valid">
            Valid — the document conforms to the schema.
          </p>
          <template v-else>
            <p class="pg-verdict pg-invalid">
              Invalid — {{ xsdResult.errors.length }}
              {{ xsdResult.errors.length === 1 ? 'finding' : 'findings' }}.
            </p>
            <ul class="pg-findings">
              <li v-for="(message, i) in xsdResult.errors" :key="i">
                <code>{{ message }}</code>
              </li>
            </ul>
          </template>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.playground {
  display: grid;
  gap: 1.25rem;
}

.pg-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.pg-status {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--color-ink-muted);
}

.pg-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  background: var(--color-ink-faint);
}
.pg-status[data-state='ready'] .pg-dot {
  background: var(--color-sage-deep);
}
.pg-status[data-state='loading'] .pg-dot {
  background: var(--color-periwinkle-deep);
}
.pg-status[data-state='error'] .pg-dot {
  background: var(--color-rose-deep);
}

.pg-reset {
  background: transparent;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  padding: 0.3rem 0.85rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
  cursor: pointer;
}
.pg-reset:hover {
  color: var(--color-ink);
  border-color: var(--color-ink-muted);
  background: var(--color-paper-soft);
}

.pg-alert {
  border: 1px solid color-mix(in srgb, var(--color-rose) 60%, var(--color-line));
  background: color-mix(in srgb, var(--color-rose) 10%, var(--color-paper));
  border-radius: var(--radius);
  padding: 0.9rem 1.1rem;
  font-size: 0.88rem;
  color: var(--color-ink);
}
.pg-alert p {
  margin: 0.35rem 0 0.5rem;
  color: var(--color-ink-muted);
}
.pg-alert code {
  display: inline-block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.pg-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
  align-items: start;
}
@media (max-width: 880px) {
  .pg-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.pg-panel {
  display: grid;
  gap: 0.7rem;
  min-width: 0;
  border: 1px solid var(--color-line);
  border-radius: var(--radius);
  background: var(--color-paper);
  padding: 1.2rem 1.25rem 1.3rem;
}

.pg-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.pg-panel-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 640;
  font-size: 1.12rem;
  line-height: 1.25;
  color: var(--color-ink);
}

.pg-label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
}

.pg-input {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--color-ink);
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line);
  border-radius: 8px;
  padding: 0.75rem 0.9rem;
  resize: vertical;
  tab-size: 2;
}
.pg-input:focus {
  border-color: var(--color-periwinkle-deep);
}
.pg-input-single {
  resize: none;
  padding: 0.6rem 0.9rem;
}

.pg-hint {
  margin: 0;
  font-size: 0.8rem;
  color: var(--color-ink-muted);
}

.pg-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
}

.pg-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-ink);
  border-radius: 999px;
  background: var(--color-ink);
  color: var(--color-paper);
  padding: 0.55rem 1.2rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}
.pg-button:hover:not(:disabled) {
  background: var(--color-rose-deep);
  border-color: var(--color-rose-deep);
}
.pg-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pg-result {
  min-width: 0;
}

.pg-result-label {
  margin: 0.6rem 0 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
}

.pg-error {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border: 1px solid color-mix(in srgb, var(--color-rose) 60%, var(--color-line));
  background: color-mix(in srgb, var(--color-rose) 10%, var(--color-paper));
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--color-ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.pg-nodes {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.45rem;
}
.pg-nodes li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.5rem 0.65rem;
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
  background: var(--color-paper-soft);
  font-size: 0.82rem;
}

.pg-kind {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-periwinkle-deep);
  border: 1px solid color-mix(in srgb, var(--color-periwinkle) 45%, transparent);
  border-radius: 999px;
  padding: 0.08rem 0.5rem;
}

.pg-node-name {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  background: transparent;
  padding: 0;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.pg-node-text {
  color: var(--color-ink-muted);
  overflow-wrap: anywhere;
}

.pg-scalar {
  display: inline-block;
  max-width: 100%;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
  padding: 0.5rem 0.7rem;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}
.pg-scalar-text {
  white-space: pre-wrap;
}

.pg-output {
  margin: 0;
  max-height: 18rem;
  overflow: auto;
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
  background: var(--color-paper-soft);
  padding: 0.7rem 0.85rem;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--color-ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.pg-output code {
  background: transparent;
  padding: 0;
  border-radius: 0;
  font-size: inherit;
  white-space: inherit;
}

.pg-digest {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
  padding: 0.6rem 0.75rem;
  color: var(--color-ink);
  overflow-wrap: anywhere;
  word-break: break-all;
}

.pg-verdict {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  font-size: 0.86rem;
  font-weight: 600;
}
.pg-valid {
  color: var(--color-sage-deep);
  background: color-mix(in srgb, var(--color-sage) 12%, var(--color-paper));
  border: 1px solid color-mix(in srgb, var(--color-sage) 50%, var(--color-line));
}
.pg-invalid {
  color: var(--color-rose-deep);
  background: color-mix(in srgb, var(--color-rose) 10%, var(--color-paper));
  border: 1px solid color-mix(in srgb, var(--color-rose) 50%, var(--color-line));
}

.pg-findings {
  list-style: none;
  margin: 0.55rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.45rem;
}
.pg-findings li {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.pg-findings code {
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line-soft);
  border-radius: 6px;
  padding: 0.35rem 0.55rem;
  display: block;
  white-space: pre-wrap;
}
</style>
