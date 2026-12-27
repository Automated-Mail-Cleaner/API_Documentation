const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Yaml } = require('@stoplight/spectral-parsers');
const Ajv = require('ajv/dist/2020');
const ajv = new Ajv({ strict: false });
require('ajv-formats')(ajv);

const documents = new Map();
function load(file) {
  if (!documents.has(file)) {
    const parsed = Yaml.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(parsed.diagnostics.length, 0, file);
    documents.set(file, parsed.data);
  }
  return documents.get(file);
}

function resolve(value, file) {
  if (Array.isArray(value)) return value.map(item => resolve(item, file));
  if (!value || typeof value !== 'object') return value;
  if (value.$ref) {
    const [target, fragment] = value.$ref.split('#/');
    const destination = path.resolve(path.dirname(file), target);
    const node = fragment.split('/').reduce((item, key) => item[key], load(destination));
    assert.notEqual(node, undefined, value.$ref);
    return resolve(node, destination);
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolve(item, file)]));
}

for (const folder of ['paths', 'components', '.github']) {
  for (const name of fs.readdirSync(folder, { recursive: true }).filter(name => /\.ya?ml$/.test(name))) {
    const file = path.resolve(folder, name);
    resolve(load(file), file);
  }
}
const entry = path.resolve('openapi.yaml');
const spec = resolve(load(entry), entry);
let exampleCount = 0;
const operations = [];
const ids = new Set();
for (const [url, item] of Object.entries(spec.paths)) {
  for (const [method, operation] of Object.entries(item)) {
    operations.push(method.toUpperCase() + ' ' + url);
    assert(!ids.has(operation.operationId), operation.operationId);
    ids.add(operation.operationId);
    for (const message of [operation.requestBody, ...Object.values(operation.responses)]) {
      for (const media of Object.values(message?.content ?? {})) {
        const validate = ajv.compile(media.schema);
        const values = Object.values(media.examples ?? {}).map(example => example.value);
        if ('example' in media) values.push(media.example);
        for (const value of values) {
          assert(validate(value), operation.operationId + ': ' + JSON.stringify(validate.errors));
          exampleCount++;
        }
      }
    }
  }
}
const inventory = fs.readFileSync('docs/api-inventory.md', 'utf8');
const rows = Array.from(inventory.matchAll(/\| (GET|POST|PUT|PATCH|DELETE) \| `([^`]+)`/g), match => match[1] + ' ' + match[2]);
assert.deepEqual(rows.sort(), operations.sort());

const schemaFile = path.resolve('components/schemas/history.yaml');
const validateHistory = ajv.compile(resolve(load(schemaFile).ProcessedEmailItem, schemaFile));
const base = { itemId: 'item-1', gmailMessageId: 'msg-1', senderEmail: 'sender@example.com',
  senderDomain: 'example.com', subject: 'Example', receivedAt: '2026-04-20T12:00:00Z', sizeBytes: 10 };
const classified = { classificationSource: 'ai_model', classificationStatus: 'classified',
  categoryId: 'promotions', categoryNameAtProcessing: 'Promotions', confidenceScore: 0.62 };
const decisions = [
  [{ classificationSource: 'safety_filter', actionTaken: 'kept_safety_filter' }, true],
  [{ classificationSource: 'whitelist_rule', actionTaken: 'kept_whitelisted' }, true],
  [{ classificationSource: 'blacklist_rule', actionTaken: 'moved_to_trash' }, true],
  [{ ...classified, actionTaken: 'kept_below_threshold' }, true],
  [{ ...classified, actionTaken: 'kept_category_inactive' }, true],
  [{ ...classified, confidenceScore: undefined, actionTaken: 'moved_to_trash' }, false],
  [{ classificationSource: 'safety_filter', actionTaken: 'moved_to_trash' }, false],
  [{ classificationSource: 'whitelist_rule', actionTaken: 'moved_to_trash' }, false],
  [{ classificationSource: 'blacklist_rule', actionTaken: 'kept_category_inactive' }, false],
];
for (const status of ['uncertain', 'invalid', 'unavailable']) {
  const decision = { classificationSource: 'ai_model', classificationStatus: status };
  decisions.push([{ ...decision, actionTaken: 'kept_classification_' + status }, true]);
  decisions.push([{ ...decision, actionTaken: 'moved_to_trash' }, false]);
  decisions.push([{ ...decision, actionTaken: 'kept_category_inactive' }, false]);
}
for (const [decision, expected] of decisions) {
  assert.equal(validateHistory({ ...base, ...decision }), expected, JSON.stringify(decision));
}
const automationFile = path.resolve('components/schemas/automation.yaml');
const validateAutomation = ajv.compile(resolve(load(automationFile).AutomationStatus, automationFile));
const onboarding = load(path.resolve('components/examples/automation.yaml')).AutomationStatusOnboarding.value;
assert(validateAutomation(onboarding));
for (const change of [
  { mailboxConnectionState: 'connected' },
  { mailboxId: 'mbx-01' },
  { automationEnabled: true },
  { nextRunAt: '2026-04-26T19:00:00Z' },
  { activeRunId: 'run-1' },
]) {
  assert(!validateAutomation({ ...onboarding, ...change }), JSON.stringify(change));
}

const reset = load(path.resolve('components/examples/cleaning-settings.yaml')).ResetCleaningSettings.value;
assert.equal(reset.safetyFilters.excludeWithAttachments, true);
assert.equal(reset.safetyFilters.excludeStarred, true);
assert.equal(reset.safetyFilters.minAgeDays, 60);
assert.equal(reset.safetyFilters.confidenceThreshold, 0.92);
assert.equal(reset.automationEnabled, false);

console.log(`${operations.length} operations, ${Object.keys(spec.paths).length} paths, ${exampleCount} examples, ${decisions.length} decision cases`);

