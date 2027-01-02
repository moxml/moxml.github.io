<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  DIFF_SAMPLES,
  DEFAULT_DIFF_SAMPLE,
  DEFAULT_VERIFY_SAMPLE,
  VERIFY_SAMPLES,
  type DiffSample,
  type VerifySample,
} from '~/data/canon-playground-samples';
import {
  DIFF_FORMATS,
  PROFILES_BY_FORMAT,
  VERIFY_LANES,
  buildReport,
  initCanonPlayground,
  runDocumentDiff,
  verifyPreimage,
  type DiffFormat,
  type DiffRequest,
  type DiffRun,
  type Profile,
  type SchemaDialect,
  type VerifyLaneId,
  type VerifyRequest,
  type VerifyResult,
} from '~/data/canon-playground';

const props = defineProps<{ packageVersion: string }>();

const engineState = ref<'loading' | 'ready' | 'error'>('loading');
const engineError = ref('');
const wasmVersion = ref<string | null>(null);

onMounted(async () => {
  try {
    wasmVersion.value = await initCanonPlayground();
    engineState.value = 'ready';
  } catch (err) {
    engineState.value = 'error';
    engineError.value = errorMessage(err);
  }
});

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function pretty(value: unknown): string {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

const mode = ref<'verify' | 'diff'>('verify');

// ————— Copy / download —————

const copyStatus = ref('');

async function copyText(text: string, label: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    copyStatus.value = `Copied ${label}.`;
  } catch (err) {
    copyStatus.value = `Could not copy ${label}: ${errorMessage(err)}`;
  }
}

function currentReportText(): string {
  return buildReport({
    packageVersion: props.packageVersion,
    wasmVersion: wasmVersion.value,
    verify: verifyRan.value && verifyRequest.value
      ? { request: verifyRequest.value, result: verifyResult.value, error: verifyError.value || null }
      : null,
    diff: diffRan.value && diffRequest.value
      ? { request: diffRequest.value, result: diffResult.value, error: diffError.value || null }
      : null,
  });
}

function downloadReport() {
  const text = currentReportText();
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'canon-playground-report.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  copyStatus.value = 'Downloaded canon-playground-report.json (client-side).';
}

// ————— Verify —————

type VerifyLane = (typeof VERIFY_LANES)[number];
const verifyLane = ref<VerifyLaneId>('jcs');
const verifyLaneInfo = computed<VerifyLane>(() => VERIFY_LANES.find((lane) => lane.id === verifyLane.value) ?? VERIFY_LANES[0]);
const verifySamples = computed<VerifySample[]>(() => VERIFY_SAMPLES[verifyLane.value] ?? []);
const verifySampleId = ref(DEFAULT_VERIFY_SAMPLE.id);

const verifyInput = ref(DEFAULT_VERIFY_SAMPLE.input);
const verifySecondary = ref(DEFAULT_VERIFY_SAMPLE.secondary ?? '');
const verifyPrefixes = ref(DEFAULT_VERIFY_SAMPLE.inclusivePrefixes ?? '');
const verifyWithComments = ref(Boolean(DEFAULT_VERIFY_SAMPLE.withComments));
const verifyExpected = ref(DEFAULT_VERIFY_SAMPLE.expected ?? '');

const verifyBusy = ref(false);
const verifyError = ref('');
const verifyResult = ref<VerifyResult | null>(null);
const verifyRequest = ref<VerifyRequest | null>(null);
const verifyRan = ref(false);

function loadVerifySample(sample: VerifySample) {
  verifySampleId.value = sample.id;
  verifyInput.value = sample.input;
  verifySecondary.value = sample.secondary ?? '';
  verifyPrefixes.value = sample.inclusivePrefixes ?? '';
  verifyWithComments.value = Boolean(sample.withComments);
  verifyExpected.value = sample.expected ?? '';
  verifyError.value = '';
  verifyResult.value = null;
  verifyRequest.value = null;
  verifyRan.value = false;
}

function selectVerifyLane(laneId: VerifyLaneId) {
  verifyLane.value = laneId;
  const first = VERIFY_SAMPLES[laneId]?.[0];
  if (first) loadVerifySample(first);
}

function selectVerifySample(id: string) {
  const sample = verifySamples.value.find((item) => item.id === id);
  if (sample) loadVerifySample(sample);
}

function resetVerify() {
  const first = VERIFY_SAMPLES[verifyLane.value]?.[0];
  if (first) loadVerifySample(first);
}

async function runVerify() {
  verifyBusy.value = true;
  verifyError.value = '';
  const request: VerifyRequest = {
    lane: verifyLane.value,
    input: verifyInput.value,
    secondary: verifySecondary.value || undefined,
    inclusivePrefixes: verifyPrefixes.value || undefined,
    withComments: verifyWithComments.value || undefined,
    expected: verifyExpected.value.trim() || undefined,
  };
  verifyRequest.value = request;
  try {
    const result = await verifyPreimage(request);
    verifyResult.value = result;
    verifyRan.value = true;
  } catch (err) {
    verifyResult.value = null;
    verifyRan.value = true;
    verifyError.value = errorMessage(err);
  } finally {
    verifyBusy.value = false;
  }
}

// ————— Diff —————

const diffFormat = ref<DiffFormat>(DEFAULT_DIFF_SAMPLE.format);
const diffProfile = ref<Profile>(DEFAULT_DIFF_SAMPLE.profile);
const diffSampleId = ref(DEFAULT_DIFF_SAMPLE.id);
const diffFirst = ref(DEFAULT_DIFF_SAMPLE.first);
const diffSecond = ref(DEFAULT_DIFF_SAMPLE.second);
const diffMatchBy = ref(DEFAULT_DIFF_SAMPLE.matchBy ?? '');
const diffSemantic = ref(true);
const diffSchema = ref(DEFAULT_DIFF_SAMPLE.schema ?? '');
const diffSchemaDialect = ref<SchemaDialect>(DEFAULT_DIFF_SAMPLE.schemaDialect ?? 'auto');

const diffBusy = ref(false);
const diffError = ref('');
const diffResult = ref<DiffRun | null>(null);
const diffRequest = ref<DiffRequest | null>(null);
const diffRan = ref(false);

const formatInfo = computed(() => DIFF_FORMATS.find((item) => item.id === diffFormat.value) ?? DIFF_FORMATS[0]);
const formatProfiles = computed<Profile[]>(() => PROFILES_BY_FORMAT[diffFormat.value]);
const diffSamples = computed<DiffSample[]>(() => DIFF_SAMPLES.filter((sample) => sample.format === diffFormat.value));

watch(diffFormat, (format) => {
  if (!PROFILES_BY_FORMAT[format].includes(diffProfile.value)) {
    diffProfile.value = PROFILES_BY_FORMAT[format][0];
  }
});

function loadDiffSample(sample: DiffSample) {
  diffSampleId.value = sample.id;
  diffFormat.value = sample.format;
  diffProfile.value = sample.profile;
  diffFirst.value = sample.first;
  diffSecond.value = sample.second;
  diffMatchBy.value = sample.matchBy ?? '';
  diffSchema.value = sample.schema ?? '';
  diffSchemaDialect.value = sample.schemaDialect ?? 'auto';
  diffSemantic.value = true;
  diffError.value = '';
  diffResult.value = null;
  diffRequest.value = null;
  diffRan.value = false;
}

function selectDiffFormat(format: DiffFormat) {
  diffFormat.value = format;
  const first = DIFF_SAMPLES.find((sample) => sample.format === format);
  if (first) loadDiffSample(first);
}

function selectDiffSample(id: string) {
  const sample = DIFF_SAMPLES.find((item) => item.id === id);
  if (sample) loadDiffSample(sample);
}

function resetDiff() {
  const sample = DIFF_SAMPLES.find((item) => item.id === diffSampleId.value) ?? DIFF_SAMPLES.find((item) => item.format === diffFormat.value) ?? DEFAULT_DIFF_SAMPLE;
  loadDiffSample(sample);
}

async function runDiff() {
  diffBusy.value = true;
  diffError.value = '';
  const request: DiffRequest = {
    format: diffFormat.value,
    first: diffFirst.value,
    second: diffSecond.value,
    profile: diffProfile.value,
    semantic: diffSemantic.value,
    matchBy: diffMatchBy.value.trim() || undefined,
    schema: diffSchema.value.trim() || undefined,
    schemaDialect: diffSchemaDialect.value,
  };
  diffRequest.value = request;
  try {
    const result = await runDocumentDiff(request);
    diffResult.value = result;
    diffRan.value = true;
  } catch (err) {
    diffResult.value = null;
    diffRan.value = true;
    diffError.value = errorMessage(err);
  } finally {
    diffBusy.value = false;
  }
}

function semanticOperationLocation(op: {
  path?: string;
  oldPath?: string;
  newPath?: string;
}): string {
  if (op.oldPath || op.newPath) {
    return `${op.oldPath ?? '?'} → ${op.newPath ?? '?'}`;
  }
  return op.path ?? '—';
}
</script>

<template>
  <div class="cp">
    <div class="cp-bar">
      <p class="cp-status" :data-state="engineState" role="status" aria-live="polite">
        <span class="cp-dot" aria-hidden="true"></span>
        <span v-if="engineState === 'loading'">Loading the @moxml/canon {{ props.packageVersion }} WebAssembly bundle…</span>
        <span v-else-if="engineState === 'ready'">
          @moxml/canon {{ props.packageVersion }} ready — canon-rs {{ wasmVersion }} wasm. Everything runs locally in your browser; nothing is uploaded.
        </span>
        <span v-else>canon wasm unavailable.</span>
      </p>
      <div class="cp-bar-actions">
        <button type="button" class="cp-ghost" @click="copyText(currentReportText(), 'report JSON')">Copy report</button>
        <button type="button" class="cp-ghost" @click="downloadReport">Download report</button>
      </div>
    </div>

    <p v-if="copyStatus" class="cp-copy-status" role="status" aria-live="polite">{{ copyStatus }}</p>

    <div v-if="engineState === 'error'" class="cp-alert" role="alert">
      <strong>The canon wasm bundle could not start.</strong>
      <p>This demo needs WebAssembly and JavaScript. Reload the page to try again.</p>
      <code>{{ engineError }}</code>
    </div>

    <div class="cp-tabs" role="tablist" aria-label="canon playground mode">
      <button
        type="button"
        role="tab"
        class="cp-tab"
        :aria-selected="mode === 'verify'"
        @click="mode = 'verify'"
      >
        Verify a preimage
      </button>
      <button
        type="button"
        role="tab"
        class="cp-tab"
        :aria-selected="mode === 'diff'"
        @click="mode = 'diff'"
      >
        Diff two documents
      </button>
    </div>

    <!-- ————— Verify mode ————— -->
    <div v-show="mode === 'verify'" class="cp-mode">
      <section class="cp-panel" aria-labelledby="cp-verify-heading">
        <div class="cp-panel-head">
          <h2 id="cp-verify-heading">Preimage verifier</h2>
          <p class="cp-hint">JCS · C14N · RDFC-1.0 · deterministic CBOR (COSE/C2PA) · JWS (A2A/SCITT) · JWK</p>
        </div>

        <div class="cp-field-row">
          <div class="cp-field">
            <label class="cp-label" for="cp-lane">Canonicalization / preimage lane</label>
            <select id="cp-lane" class="cp-select" :value="verifyLane" @change="selectVerifyLane(($event.target as HTMLSelectElement).value as VerifyLaneId)">
              <option v-for="lane in VERIFY_LANES" :key="lane.id" :value="lane.id">{{ lane.label }}</option>
            </select>
          </div>
          <div class="cp-field">
            <label class="cp-label" for="cp-verify-sample">Sample</label>
            <select id="cp-verify-sample" class="cp-select" :value="verifySampleId" @change="selectVerifySample(($event.target as HTMLSelectElement).value)">
              <option v-for="sample in verifySamples" :key="sample.id" :value="sample.id">{{ sample.label }}</option>
            </select>
          </div>
        </div>

        <p class="cp-hint">
          <strong>{{ verifyLaneInfo.standard }}</strong> — {{ verifyLaneInfo.description }}
        </p>
        <p class="cp-tags">
          <span v-for="family in verifyLaneInfo.families" :key="family" class="cp-tag">{{ family }}</span>
        </p>

        <label class="cp-label" for="cp-verify-input">{{ verifyLaneInfo.inputLabel }}</label>
        <textarea
          id="cp-verify-input"
          v-model="verifyInput"
          class="cp-input"
          rows="9"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          :aria-describedby="'cp-verify-input-hint'"
        ></textarea>
        <p id="cp-verify-input-hint" class="cp-hint">{{ verifyLaneInfo.inputHint }}</p>

        <template v-if="verifyLaneInfo.secondaryLabel">
          <label class="cp-label" for="cp-verify-secondary">{{ verifyLaneInfo.secondaryLabel }}</label>
          <textarea
            id="cp-verify-secondary"
            v-model="verifySecondary"
            class="cp-input"
            rows="6"
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
          ></textarea>
          <p class="cp-hint">{{ verifyLaneInfo.secondaryHint }}</p>
        </template>

        <div v-if="verifyLaneInfo.showInclusivePrefixes" class="cp-field">
          <label class="cp-label" for="cp-verify-prefixes">InclusiveNamespaces PrefixList</label>
          <input
            id="cp-verify-prefixes"
            v-model="verifyPrefixes"
            class="cp-input cp-input-single"
            type="text"
            spellcheck="false"
            autocomplete="off"
            placeholder="#default, ext"
          />
          <p class="cp-hint">Comma- or space-separated prefixes; <code>#default</code> means the default namespace.</p>
        </div>

        <label v-if="verifyLaneInfo.showWithComments" class="cp-check">
          <input v-model="verifyWithComments" type="checkbox" />
          <span>Keep XML comments in the canonical form</span>
        </label>

        <div class="cp-field">
          <label class="cp-label" for="cp-verify-expected">Expected digest (optional — hex, base64url or JWK thumbprint)</label>
          <input
            id="cp-verify-expected"
            v-model="verifyExpected"
            class="cp-input cp-input-single"
            type="text"
            spellcheck="false"
            autocomplete="off"
            placeholder="sha256:… or 64 hex characters or base64url"
          />
          <p class="cp-hint">Leave empty to compute only; paste a published digest to verify the preimage matches.</p>
        </div>

        <div class="cp-actions">
          <button type="button" class="cp-button" :disabled="verifyBusy || engineState === 'error'" @click="runVerify">
            {{ verifyBusy ? 'Canonicalizing…' : 'Canonicalize & verify' }}
          </button>
          <button type="button" class="cp-ghost" @click="resetVerify">Reset sample</button>
        </div>

        <div class="cp-result" aria-live="polite">
          <p v-if="verifyError" class="cp-error" role="alert">{{ verifyError }}</p>
          <template v-else-if="verifyRan && verifyResult">
            <p
              v-if="verifyResult.comparison"
              class="cp-verdict"
              :class="verifyResult.comparison.matches ? 'cp-valid' : 'cp-invalid'"
            >
              <template v-if="verifyResult.comparison.matches">
                Verified — the expected preimage digest matches the computed digest ({{ verifyResult.comparison.matchedAgainst }}).
              </template>
              <template v-else>
                Digest mismatch — expected {{ verifyResult.comparison.expected }}, computed {{ verifyResult.digest }}.
              </template>
            </p>
            <p v-else class="cp-verdict cp-neutral">Computed — no expected digest supplied.</p>

            <p class="cp-result-label">{{ verifyResult.canonicalLabel }}</p>
            <div class="cp-output-wrap">
              <pre class="cp-output"><code>{{ verifyResult.canonical }}</code></pre>
              <button type="button" class="cp-ghost cp-copy" @click="copyText(verifyResult.canonical, 'canonical output')">Copy</button>
            </div>
            <p v-if="verifyResult.canonicalBase64" class="cp-hint">
              base64: <code class="cp-inline-code">{{ verifyResult.canonicalBase64 }}</code>
            </p>

            <p class="cp-result-label">{{ verifyResult.digestLabel }}</p>
            <div class="cp-output-wrap">
              <code class="cp-digest">{{ verifyResult.digest }}</code>
              <button type="button" class="cp-ghost cp-copy" @click="copyText(verifyResult.digest, 'digest')">Copy</button>
            </div>
            <template v-if="verifyResult.altDigest">
              <p class="cp-result-label">{{ verifyResult.altDigestLabel }}</p>
              <div class="cp-output-wrap">
                <code class="cp-digest">{{ verifyResult.altDigest }}</code>
                <button type="button" class="cp-ghost cp-copy" @click="copyText(verifyResult.altDigest ?? '', 'thumbprint')">Copy</button>
              </div>
            </template>

            <ul class="cp-notes">
              <li v-for="(note, i) in verifyResult.notes" :key="i">{{ note }}</li>
            </ul>
          </template>
        </div>
      </section>
    </div>

    <!-- ————— Diff mode ————— -->
    <div v-show="mode === 'diff'" class="cp-mode">
      <section class="cp-panel" aria-labelledby="cp-diff-heading">
        <div class="cp-panel-head">
          <h2 id="cp-diff-heading">Document diff &amp; schema overlay</h2>
          <p class="cp-hint">Structural diff + semantic tree diff + schema validation</p>
        </div>

        <div class="cp-field-row">
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-format">Format</label>
            <select id="cp-diff-format" class="cp-select" :value="diffFormat" @change="selectDiffFormat(($event.target as HTMLSelectElement).value as DiffFormat)">
              <option v-for="format in DIFF_FORMATS" :key="format.id" :value="format.id">{{ format.label }}</option>
            </select>
          </div>
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-sample">Sample</label>
            <select id="cp-diff-sample" class="cp-select" :value="diffSampleId" @change="selectDiffSample(($event.target as HTMLSelectElement).value)">
              <option v-for="sample in diffSamples" :key="sample.id" :value="sample.id">{{ sample.label }}</option>
            </select>
          </div>
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-profile">Match profile</label>
            <select v-model="diffProfile" id="cp-diff-profile" class="cp-select">
              <option v-for="profile in formatProfiles" :key="profile" :value="profile">{{ profile }}</option>
            </select>
          </div>
        </div>

        <p class="cp-hint">
          {{ formatInfo.note }}
          <template v-if="!formatInfo.wasmSupported">
            <strong>Choosing diff on this format will show the exact package refusal.</strong>
          </template>
        </p>

        <div class="cp-grid">
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-first">Document A</label>
            <textarea
              id="cp-diff-first"
              v-model="diffFirst"
              class="cp-input"
              rows="12"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
            ></textarea>
          </div>
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-second">Document B</label>
            <textarea
              id="cp-diff-second"
              v-model="diffSecond"
              class="cp-input"
              rows="12"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
            ></textarea>
          </div>
        </div>

        <div class="cp-field-row">
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-matchby">Identity match (matchBy) — optional</label>
            <input
              id="cp-diff-matchby"
              v-model="diffMatchBy"
              class="cp-input cp-input-single"
              type="text"
              spellcheck="false"
              autocomplete="off"
              placeholder="@id (XML) or id / metadata.name (JSON)"
            />
            <p class="cp-hint">Aligns reordered keyed elements/items in the semantic diff (schema-driven identity signal exposed by the wasm bundle).</p>
          </div>
          <div class="cp-field">
            <label class="cp-label" for="cp-diff-schema-dialect">Schema dialect</label>
            <select v-model="diffSchemaDialect" id="cp-diff-schema-dialect" class="cp-select">
              <option value="auto">auto (XSD for XML, JSON Schema for JSON)</option>
              <option value="xsd">XSD (XML)</option>
              <option value="json-schema">JSON Schema subset (JSON)</option>
            </select>
          </div>
        </div>

        <label class="cp-label" for="cp-diff-schema">Schema (optional — XSD for XML, JSON Schema 2020-12 subset for JSON)</label>
        <textarea
          id="cp-diff-schema"
          v-model="diffSchema"
          class="cp-input"
          rows="8"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
        ></textarea>

        <label class="cp-check">
          <input v-model="diffSemantic" type="checkbox" />
          <span>Run the semantic tree diff in addition to the structural diff</span>
        </label>

        <div class="cp-actions">
          <button type="button" class="cp-button" :disabled="diffBusy || engineState === 'error'" @click="runDiff">
            {{ diffBusy ? 'Diffing…' : 'Run diff' }}
          </button>
          <button type="button" class="cp-ghost" @click="resetDiff">Reset sample</button>
        </div>

        <div class="cp-result" aria-live="polite">
          <p v-if="diffError" class="cp-error" role="alert">{{ diffError }}</p>
          <template v-else-if="diffRan && diffResult">
            <p v-if="diffResult.error" class="cp-error" role="alert">
              <strong>{{ diffResult.formatLabel }} is refused by the published wasm bundle.</strong>
              <br />
              <span class="cp-mono">{{ diffResult.error }}</span>
              <br />
              <span class="cp-hint">{{ diffResult.notes.join(' ') }}</span>
            </p>

            <template v-if="!diffResult.error">
            <template v-if="diffResult.structural">
              <p
                class="cp-verdict"
                :class="diffResult.structural.equivalent ? 'cp-valid' : 'cp-invalid'"
              >
                <template v-if="diffResult.structural.equivalent">
                  Structurally equivalent under the {{ diffResult.profile }} profile.
                </template>
                <template v-else>
                  Not equivalent — {{ diffResult.structural.differences.length }}
                  {{ diffResult.structural.differences.length === 1 ? 'difference' : 'differences' }}.
                </template>
              </p>
              <p class="cp-hint"><code>{{ diffResult.structural.summary }}</code></p>

              <p class="cp-result-label">Structural diff (canon diff)</p>
              <div v-if="diffResult.structural.differences.length" class="cp-table-wrap">
                <table class="cp-table">
                  <thead>
                    <tr>
                      <th>Path</th>
                      <th>Dimension</th>
                      <th>Code</th>
                      <th>Reason</th>
                      <th>A</th>
                      <th>B</th>
                      <th>Normative</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(difference, i) in diffResult.structural.differences" :key="i">
                      <td><code>{{ difference.path }}</code></td>
                      <td>{{ difference.dimension }}</td>
                      <td><code>{{ difference.code }}</code></td>
                      <td>{{ difference.reason }}</td>
                      <td><code>{{ pretty(difference.valueA) }}</code></td>
                      <td><code>{{ pretty(difference.valueB) }}</code></td>
                      <td>{{ difference.normative ? 'yes' : 'no' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p v-else class="cp-hint">No structural differences.</p>
            </template>

            <template v-if="diffResult.semanticRequested">
              <p class="cp-result-label">Semantic tree diff (canon semanticDiffOptions)</p>
              <p v-if="diffResult.semanticError" class="cp-error" role="alert">{{ diffResult.semanticError }}</p>
              <template v-else-if="diffResult.semantic">
                <p class="cp-hint">
                  {{ diffResult.semantic.summary }}
                </p>
                <p class="cp-hint">
                  matches: {{ diffResult.semantic.statistics.totalMatches }} ·
                  hash {{ diffResult.semantic.statistics.hashMatches }} ·
                  similarity {{ diffResult.semantic.statistics.similarityMatches }} ·
                  propagation {{ diffResult.semantic.statistics.propagationMatches }} ·
                  keyed {{ diffResult.semantic.matcher.keyedMatches }} ·
                  moves {{ diffResult.semantic.matcher.moveMatches }}
                </p>
                <ol v-if="diffResult.semantic.operations.length" class="cp-ops">
                  <li v-for="(op, i) in diffResult.semantic.operations" :key="i">
                    <span class="cp-op-type">{{ op.type }}</span>
                    <code>{{ semanticOperationLocation(op) }}</code>
                    <span v-if="op.changes" class="cp-op-changes"><code>{{ pretty(op.changes) }}</code></span>
                    <span v-else-if="op.content" class="cp-op-changes"><code>{{ pretty(op.content) }}</code></span>
                  </li>
                </ol>
                <p v-else class="cp-hint">No semantic operations.</p>
              </template>
            </template>

            <p class="cp-result-label">Schema overlay</p>
            <p v-if="!diffResult.schema.schemaProvided" class="cp-hint">{{ diffResult.schema.message }}</p>
            <template v-else>
              <p class="cp-hint">{{ diffResult.schema.message }}</p>
              <template v-if="diffResult.schema.applied && diffResult.schema.a && diffResult.schema.b">
                <div class="cp-grid">
                  <div class="cp-schema-card">
                    <p class="cp-result-label">Document A — {{ diffResult.schema.dialect }}</p>
                    <p class="cp-verdict" :class="diffResult.schema.a.valid ? 'cp-valid' : 'cp-invalid'">
                      {{ diffResult.schema.a.valid ? 'Valid' : `Invalid — ${diffResult.schema.a.errors.length} finding(s)` }}
                    </p>
                    <ul v-if="diffResult.schema.a.errors.length" class="cp-findings">
                      <li v-for="(finding, i) in diffResult.schema.a.errors" :key="i"><code>{{ finding }}</code></li>
                    </ul>
                  </div>
                  <div class="cp-schema-card">
                    <p class="cp-result-label">Document B — {{ diffResult.schema.dialect }}</p>
                    <p class="cp-verdict" :class="diffResult.schema.b.valid ? 'cp-valid' : 'cp-invalid'">
                      {{ diffResult.schema.b.valid ? 'Valid' : `Invalid — ${diffResult.schema.b.errors.length} finding(s)` }}
                    </p>
                    <ul v-if="diffResult.schema.b.errors.length" class="cp-findings">
                      <li v-for="(finding, i) in diffResult.schema.b.errors" :key="i"><code>{{ finding }}</code></li>
                    </ul>
                  </div>
                </div>
              </template>
            </template>

            <ul class="cp-notes">
              <li v-for="(note, i) in diffResult.notes" :key="i">{{ note }}</li>
            </ul>
            <div class="cp-actions">
              <button type="button" class="cp-ghost" @click="copyText(currentReportText(), 'report JSON')">Copy report</button>
              <button type="button" class="cp-ghost" @click="downloadReport">Download report</button>
            </div>
            </template>
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.cp {
  display: grid;
  gap: 1rem;
}

.cp-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.cp-bar-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.cp-status {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--color-ink-muted);
}

.cp-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
  background: var(--color-ink-faint);
}
.cp-status[data-state='ready'] .cp-dot {
  background: var(--color-sage-deep);
}
.cp-status[data-state='loading'] .cp-dot {
  background: var(--color-periwinkle-deep);
}
.cp-status[data-state='error'] .cp-dot {
  background: var(--color-rose-deep);
}

.cp-copy-status {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--color-sage-deep);
}

.cp-tabs {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.cp-tab {
  background: transparent;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  padding: 0.5rem 1.1rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
  cursor: pointer;
}
.cp-tab[aria-selected='true'] {
  background: var(--color-ink);
  border-color: var(--color-ink);
  color: var(--color-paper);
}

.cp-panel {
  display: grid;
  gap: 0.7rem;
  min-width: 0;
  border: 1px solid var(--color-line);
  border-radius: var(--radius);
  background: var(--color-paper);
  padding: 1.2rem 1.25rem 1.3rem;
}

.cp-panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.cp-panel-head h2 {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 640;
  font-size: 1.12rem;
  line-height: 1.25;
  color: var(--color-ink);
}

.cp-field-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 0.75rem;
}

.cp-field {
  display: grid;
  gap: 0.35rem;
  min-width: 0;
}

.cp-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  align-items: start;
}
@media (max-width: 880px) {
  .cp-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.cp-label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
}

.cp-input,
.cp-select {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--color-ink);
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line);
  border-radius: 8px;
  padding: 0.7rem 0.85rem;
  resize: vertical;
  tab-size: 2;
}
.cp-select {
  padding: 0.55rem 0.7rem;
}
.cp-input:focus,
.cp-select:focus {
  border-color: var(--color-periwinkle-deep);
}
.cp-input-single {
  resize: none;
  padding: 0.55rem 0.85rem;
}

.cp-hint {
  margin: 0;
  font-size: 0.8rem;
  color: var(--color-ink-muted);
}

.cp-tags {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  margin: 0;
}
.cp-tag {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-periwinkle-deep);
  border: 1px solid color-mix(in srgb, var(--color-periwinkle) 45%, transparent);
  border-radius: 999px;
  padding: 0.08rem 0.5rem;
}

.cp-check {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.84rem;
  color: var(--color-ink);
}

.cp-actions {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  align-items: center;
}

.cp-button {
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
.cp-button:hover:not(:disabled) {
  background: var(--color-rose-deep);
  border-color: var(--color-rose-deep);
}
.cp-button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cp-ghost {
  background: transparent;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  padding: 0.35rem 0.85rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
  cursor: pointer;
}
.cp-ghost:hover {
  color: var(--color-ink);
  border-color: var(--color-ink-muted);
  background: var(--color-paper-soft);
}

.cp-result {
  min-width: 0;
}

.cp-result-label {
  margin: 0.75rem 0 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
}

.cp-alert,
.cp-error {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border: 1px solid color-mix(in srgb, var(--color-rose) 60%, var(--color-line));
  background: color-mix(in srgb, var(--color-rose) 10%, var(--color-paper));
  border-radius: 8px;
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--color-ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cp-alert p {
  margin: 0.35rem 0 0.5rem;
  color: var(--color-ink-muted);
}
.cp-alert code {
  display: inline-block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.cp-mono {
  font-family: var(--font-mono);
}

.cp-output-wrap {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  min-width: 0;
}
.cp-output {
  margin: 0;
  flex: 1 1 auto;
  min-width: 0;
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
.cp-output code {
  background: transparent;
  padding: 0;
  border-radius: 0;
  font-size: inherit;
  white-space: inherit;
}
.cp-copy {
  flex: none;
}

.cp-digest {
  flex: 1 1 auto;
  min-width: 0;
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
.cp-inline-code {
  overflow-wrap: anywhere;
  word-break: break-all;
}

.cp-verdict {
  margin: 0.5rem 0 0;
  padding: 0.6rem 0.85rem;
  border-radius: 8px;
  font-size: 0.84rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.cp-valid {
  color: var(--color-sage-deep);
  background: color-mix(in srgb, var(--color-sage) 12%, var(--color-paper));
  border: 1px solid color-mix(in srgb, var(--color-sage) 50%, var(--color-line));
}
.cp-invalid {
  color: var(--color-rose-deep);
  background: color-mix(in srgb, var(--color-rose) 10%, var(--color-paper));
  border: 1px solid color-mix(in srgb, var(--color-rose) 50%, var(--color-line));
}
.cp-neutral {
  color: var(--color-ink-muted);
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line);
}

.cp-notes {
  margin: 0.75rem 0 0;
  padding-left: 1.1rem;
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--color-ink-muted);
}
.cp-notes li {
  margin-bottom: 0.25rem;
}

.cp-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
}
.cp-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.76rem;
}
.cp-table th,
.cp-table td {
  text-align: left;
  vertical-align: top;
  padding: 0.45rem 0.55rem;
  border-bottom: 1px solid var(--color-line-soft);
}
.cp-table th {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-ink-faint);
  background: var(--color-paper-soft);
}
.cp-table tr:last-child td {
  border-bottom: 0;
}
.cp-table code {
  background: transparent;
  padding: 0;
  font-size: 0.72rem;
  overflow-wrap: anywhere;
}

.cp-ops {
  margin: 0.5rem 0 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.4rem;
  font-size: 0.78rem;
}
.cp-ops li {
  line-height: 1.5;
}
.cp-op-type {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--color-periwinkle-deep);
  border: 1px solid color-mix(in srgb, var(--color-periwinkle) 45%, transparent);
  border-radius: 999px;
  padding: 0.05rem 0.45rem;
  margin-right: 0.4rem;
}
.cp-op-changes {
  display: block;
  margin-top: 0.25rem;
}
.cp-op-changes code {
  display: block;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: var(--color-paper-soft);
  border: 1px solid var(--color-line-soft);
  border-radius: 6px;
  padding: 0.4rem 0.55rem;
  font-size: 0.72rem;
}

.cp-schema-card {
  border: 1px solid var(--color-line-soft);
  border-radius: 8px;
  padding: 0.65rem 0.75rem;
  background: var(--color-paper-soft);
}
.cp-schema-card .cp-result-label {
  margin-top: 0;
}

.cp-findings {
  list-style: none;
  margin: 0.5rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.35rem;
}
.cp-findings li,
.cp-findings code {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  background: transparent;
  padding: 0;
}
</style>
