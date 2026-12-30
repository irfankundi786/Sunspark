import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { handleLead } from "./lead.js";

const env = { RESEND_API_KEY: "test-key", LEAD_TO_EMAIL: "owner@example.com" };
const lead = { name: "Test Person", phone: "0300-1234567", source: "chatbot" };
const realFetch = globalThis.fetch;
let nextIp = 0;
const send = (body, options = {}, environment = env) =>
  handleLead({ method: "POST", host: "site.test", ip: `10.0.0.${nextIp++}`, body, ...options }, environment);

function mockResend(status = 200) {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    return new Response("{}", { status });
  };
  return calls;
}
afterEach(() => { globalThis.fetch = realFetch; });

test("emails a valid lead to the business", async () => {
  const calls = mockResend();
  const result = await send({ ...lead, email: "a@b.com", service: "Tube-well", message: "Hello\nthere" });
  assert.equal(result.status, 200);
  assert.deepEqual(calls[0].body.to, ["owner@example.com"]);
  assert.equal(calls[0].body.reply_to, "a@b.com");
  assert.match(calls[0].body.text, /Phone: 0300-1234567/);
  assert.match(calls[0].body.text, /Hello\nthere/);
  assert.equal(calls[0].body.html, undefined);
});

test("attaches a JPEG photo and refuses anything else", async () => {
  const calls = mockResend();
  assert.equal((await send({ ...lead, photo: "/9j/4AAQSkZJRg==" })).status, 200);
  assert.deepEqual(calls[0].body.attachments, [{ filename: "electricity-bill.jpg", content: "/9j/4AAQSkZJRg==" }]);
  for (const photo of ["TVqQAAMAAAAEAAAA", "/9j/<script>", { a: 1 }, "/9j/" + "A".repeat(2_300_000)]) {
    assert.equal((await send({ ...lead, photo })).status, 400);
  }
  assert.equal(calls.length, 1);
});

test("accepts a calculator result with a phone number", async () => {
  const calls = mockResend();
  assert.equal((await send({ ...lead, source: "calculator", message: "System size: 5 kW" })).status, 200);
  assert.match(calls[0].body.text, /Source: Website calculator/);
});

test("rejects invalid details without sending", async () => {
  const calls = mockResend();
  for (const bad of [{ name: "" }, { phone: "abc" }, { phone: "123" }, { email: "nope" }, { source: "other" }]) {
    assert.equal((await send({ ...lead, ...bad })).status, 400);
  }
  assert.equal((await send(null)).status, 400);
  assert.equal(calls.length, 0);
});

test("line breaks cannot be injected into the subject", async () => {
  const calls = mockResend();
  await send({ ...lead, name: "Eve\r\nBcc: x@y.com" });
  assert.doesNotMatch(calls[0].body.subject, /[\r\n]/);
});

test("bots, other sites and wrong methods are turned away", async () => {
  const calls = mockResend();
  assert.equal((await send({ ...lead, website: "http://spam" })).status, 200);
  assert.equal((await send(lead, { origin: "https://evil.test" })).status, 403);
  assert.equal((await send(lead, { method: "GET" })).status, 405);
  assert.equal(calls.length, 0);
});

test("reports missing configuration and provider failures", async () => {
  mockResend(500);
  assert.equal((await send(lead, {}, {})).body.error, "not_configured");
  assert.deepEqual((await send(lead)).body, { error: "upstream_error" });
});

test("limits repeated submissions from one address", async () => {
  mockResend();
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await send(lead, { ip: "same" })).status);
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
});
