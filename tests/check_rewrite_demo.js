"use strict";

// Offline contract tests for our fixture; no real requests or QX device access.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const demoDirectory = path.resolve(__dirname, "../examples/rewrite-demo");
const source = fs.readFileSync(path.join(demoDirectory, "response.js"), "utf8");
const inputText = fs.readFileSync(path.join(demoDirectory, "input.json"), "utf8");
const fixture = JSON.parse(inputText);
const targetUrl = "https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/examples/rewrite-demo/input.json";
const scriptUrl = "https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/examples/rewrite-demo/response.js";
const changedMessage = "QX 重写示例已生效。";
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
let checks = 0;
let scriptExecutions = 0;

function test(name, action) {
  try {
    action();
    checks += 1;
  } catch (error) {
    error.message = `${name}: ${error.message}`;
    throw error;
  }
}

function execute(options = {}) {
  const body = has(options, "body") ? options.body : inputText;
  const status = has(options, "status") ? options.status : 200;
  const responseHeaders = Object.freeze({
    "Content-Type": "application/json",
    "X-Demo-Header": "preserve-this-value",
  });
  const request = Object.freeze({
    url: has(options, "url") ? options.url : targetUrl,
    method: has(options, "method") ? options.method : "GET",
    headers: Object.freeze({ "X-Demo-Request": "unchanged" }),
  });
  const response = Object.freeze({ statusCode: status, headers: responseHeaders, body });
  const completions = [];
  const unexpectedCalls = [];
  function forbid(name) {
    return function () {
      unexpectedCalls.push(name);
      throw new Error(`Unexpected external API: ${name}`);
    };
  }
  const forbiddenObject = (name) => new Proxy({}, {
    get(_target, property) {
      return forbid(`${name}.${String(property)}`);
    },
  });
  const context = {
    $request: request,
    $response: response,
    $done: (result) => completions.push(result),
    $task: forbiddenObject("$task"),
    $httpClient: forbiddenObject("$httpClient"),
    $prefs: forbiddenObject("$prefs"),
    console: forbiddenObject("console"),
    $notify: forbid("$notify"),
    fetch: forbid("fetch"),
    XMLHttpRequest: forbid("XMLHttpRequest"),
    setTimeout: forbid("setTimeout"),
  };
  if (options.omitRequest) delete context.$request;
  if (options.omitResponse) delete context.$response;

  vm.runInNewContext(source, context, {
    filename: "response.js",
    timeout: 1000,
    contextCodeGeneration: { strings: false, wasm: false },
  });
  scriptExecutions += 1;
  assert.deepEqual(unexpectedCalls, [], "No network, logs, notifications or state writes");
  assert.equal(completions.length, 1, "$done must run exactly once");
  const result = completions[0];
  assert.ok(result && typeof result === "object" && !Array.isArray(result));
  assert.ok(Object.keys(result).every((key) => key === "body"), "Body is the only permitted output");
  assert.equal(response.statusCode, status);
  assert.equal(response.body, body);
  assert.equal(response.headers, responseHeaders);
  return { body: has(result, "body") ? result.body : body, result };
}

const resourceLines = fs.readFileSync(path.join(demoDirectory, "rewrite.conf"), "utf8")
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#") && !line.startsWith(";"));
let configuredPattern;
test("Native resource has one exact hostname and one body rule", () => {
  assert.equal(resourceLines.length, 2);
  assert.equal(resourceLines[0], "hostname = raw.githubusercontent.com");
  const parts = resourceLines[1].split(" url script-response-body ");
  assert.equal(parts.length, 2);
  assert.equal(parts[1], scriptUrl);
  configuredPattern = new RegExp(parts[0]);
});

const positiveUrls = [
  targetUrl,
  `${targetUrl}?demo=1`,
  `${targetUrl}?demo=2&label=%E6%BC%94%E7%A4%BA`,
  `${targetUrl}?`,
];
for (const url of positiveUrls) {
  test(`Transform only the expected fixture: ${url}`, () => {
    assert.ok(configuredPattern.test(url));
    const transformed = JSON.parse(execute({ url }).body);
    assert.equal(transformed.message, changedMessage);
    assert.deepEqual(transformed.items.map((item) => item.id), ["article-1", "comment-1", "article-2"]);
    assert.deepEqual(transformed.items, [fixture.items[0], fixture.items[2], fixture.items[3]]);
    assert.equal(transformed.demo_id, fixture.demo_id);
    assert.deepEqual(transformed.meta, fixture.meta);
    assert.deepEqual(Object.keys(transformed).sort(), Object.keys(fixture).sort());
  });
}

const negativeUrls = [
  targetUrl.replace("https:", "http:"),
  targetUrl.replace("raw.githubusercontent.com", "example.com"),
  targetUrl.replace("raw.githubusercontent.com", "raw.githubusercontent.com.example.org"),
  targetUrl.replace("raw.githubusercontent.com", "raw.githubusercontent.com@evil.example"),
  targetUrl.replace("raw.githubusercontent.com", "user@raw.githubusercontent.com"),
  targetUrl.replace("raw.githubusercontent.com", "raw.githubusercontent.com:443"),
  targetUrl.replace("EnCounTernG/", "someone-else/"),
  targetUrl.replace("quantumultx-rules/", "other-repo/"),
  targetUrl.replace("/main/", "/dev/"),
  targetUrl.replace("/main/", "/refs/heads/main/"),
  targetUrl.replace("input.json", "response.js"),
  `${targetUrl}.bak`,
  `${targetUrl}/extra`,
  targetUrl.replace("input.json", "%69nput.json"),
  targetUrl.replace("/input.json", "/../input.json"),
  targetUrl.replace("/input.json", "//input.json"),
  `${targetUrl}#fragment`,
  `${targetUrl}?demo=1#fragment`,
  `${targetUrl}?demo=1 other=2`,
  `${targetUrl}\n`,
  `https://example.com/?url=${targetUrl}`,
  "https://api.revenuecat.com/v1/subscribers/example",
];
for (const url of negativeUrls) {
  test(`URL outside the exact resource must pass unchanged: ${JSON.stringify(url)}`, () => {
    assert.equal(configuredPattern.test(url), false);
    assert.equal(execute({ url }).body, inputText);
  });
}

const modifiedFixture = (change) => {
  const copy = JSON.parse(inputText);
  change(copy);
  return " \n\t" + JSON.stringify(copy, null, 4) + "\r\n";
};
const negativeInputs = [
  ["404 with otherwise valid JSON", { status: 404 }],
  ["500 with otherwise valid JSON", { status: 500 }],
  ["304 response", { status: 304 }],
  ["redirect response", { status: 302 }],
  ["status represented as unexpected text", { status: "200" }],
  ["missing status", { status: undefined }],
  ["HEAD request", { method: "HEAD" }],
  ["POST request", { method: "POST" }],
  ["missing method", { method: undefined }],
  ["malformed JSON with original whitespace", { body: ' \r\n { "demo_id": broken } \t' }],
  ["HTML error document", { body: "\n<!doctype html><title>Example error</title>\n" }],
  ["empty body", { body: "" }],
  ["null body", { body: null }],
  ["missing body", { body: undefined }],
  ["JSON null root", { body: " \nnull\t" }],
  ["JSON array root", { body: "\n[]\r\n" }],
  ["wrong demo ID", { body: modifiedFixture((data) => { data.demo_id = "another-demo"; }) }],
  ["missing demo ID", { body: modifiedFixture((data) => { delete data.demo_id; }) }],
  ["wrong message type", { body: modifiedFixture((data) => { data.message = false; }) }],
  ["missing items", { body: modifiedFixture((data) => { delete data.items; }) }],
  ["items is an object", { body: modifiedFixture((data) => { data.items = {}; }) }],
  ["null item", { body: modifiedFixture((data) => { data.items.push(null); }) }],
  ["item without kind", { body: modifiedFixture((data) => { delete data.items[0].kind; }) }],
  ["item with non-string kind", { body: modifiedFixture((data) => { data.items[0].kind = 1; }) }],
  ["missing request object", { omitRequest: true }],
  ["missing response object", { omitResponse: true }],
];
for (const [name, options] of negativeInputs) {
  test(`Pass-through preserves the original value: ${name}`, () => {
    const original = has(options, "body") ? options.body : inputText;
    assert.equal(execute(options).body, original);
  });
}

test("Only exact kind=ad is removed; unfamiliar string kinds survive", () => {
  const custom = JSON.parse(inputText);
  custom.items.push({ id: "extra-1", kind: "AD", title: "保留大小写不同的标记" });
  custom.items.push({ id: "extra-2", kind: "advertisement", title: "保留未约定的类型" });
  custom.items.push({ id: "extra-3", kind: "content", title: "ad 和广告只是文章文字" });
  const output = JSON.parse(execute({ body: JSON.stringify(custom) }).body);
  assert.deepEqual(output.items.map((item) => item.id), [
    "article-1", "comment-1", "article-2", "extra-1", "extra-2", "extra-3",
  ]);
});

test("Valid empty list stays empty while the message changes", () => {
  const body = modifiedFixture((data) => { data.items = []; });
  const output = JSON.parse(execute({ body }).body);
  assert.equal(output.message, changedMessage);
  assert.deepEqual(output.items, []);
});

test("Already transformed input is returned with its exact formatting", () => {
  const once = JSON.parse(execute().body);
  const textWithDistinctFormatting = " \n" + JSON.stringify(once) + "\t\r\n";
  assert.equal(execute({ body: textWithDistinctFormatting }).body, textWithDistinctFormatting);
});

test("README before and after examples match the executable fixture", () => {
  const readme = fs.readFileSync(path.join(demoDirectory, "README.md"), "utf8");
  const examples = [...readme.matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)]
    .map((match) => JSON.parse(match[1]))
    .filter((example) => example.demo_id === fixture.demo_id);
  assert.equal(examples.length, 2);
  assert.deepEqual(examples[0], fixture);
  assert.deepEqual(examples[1], JSON.parse(execute().body));
});

console.log(JSON.stringify({
  checks_passed: checks,
  positive_url_cases: positiveUrls.length,
  negative_url_cases: negativeUrls.length,
  pass_through_cases: negativeInputs.length,
  script_executions: scriptExecutions,
  headers_or_status_overrides: 0,
  external_api_calls: 0,
  qx_device_tested: false,
}, null, 2));
