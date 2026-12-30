// Run: node test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { independent, payable, trustsLog, versionOn } from "./docs/checker.mjs";
import { CLAIMS, SIGNOFFS } from "./docs/claims.mjs";

const records = { signoffs: SIGNOFFS, claims: CLAIMS }, run = (c, r = records) => independent(c, r);
assert.equal(CLAIMS.length, 50);
assert.equal(new Set(CLAIMS.map((c) => c.id)).size, 50);

// On a limit is allowed, one step past it is not
const [plain, day31, twoYears, atLimit] = [1, 11, 12, 13].map((id) => CLAIMS.find((c) => c.id === id));
for (const c of [plain, day31, twoYears, atLimit]) assert.equal(run(c).result, "ALLOW", c.id);
for (const c of [{ ...day31, admitted: "2026-06-30" }, { ...twoYears, admitted: "2026-08-31" }, { ...atLimit, billed: 104001, decision: { ...atLimit.decision, amount: 100001 } }]) assert.equal(run(c).result, "BLOCK", c.id);
assert.equal(versionOn("2026-03-31").name, "2025");
assert.equal(versionOn("2026-04-01").name, "2026");
assert.equal(payable({ ...plain, treatment: "cataract", billed: 90000, notCovered: 0, age: 61 }, versionOn("2026-04-01")), 36000); // cap first, then the senior share

// Bad data is held for a person, never allowed
for (const k of ["policy", "renewed", "coveredSince", "admitted", "decided", "age", "billed", "notCovered", "sumInsured", "preexisting", "treatment", "cause", "decision"])
  for (const v of [undefined, null, NaN, "", "2026-02-30"]) if (!(k === "policy" && v === "2026-02-30")) assert.equal(run({ ...plain, [k]: v }).result, "HOLD", `${k} ${v}`);
assert.equal(run({ ...plain, renewed: "2024-01-01" }).result, "HOLD");
assert.equal(run(plain, { ...records, signoffs: { 1: { by: "officer", upTo: NaN } } }).result, "HOLD");
assert.equal(run(plain, { ...records, signoffs: { 1: { by: "intern", upTo: 9e9 } } }).result, "HOLD");
assert.equal(run({ ...plain, decision: { version: undefined, amount: 100 } }).result, "BLOCK");

// The results on the page. A mistake counts as caught only if it is flagged for the reason it was planted.
const page = readFileSync(new URL("./docs/index.html", import.meta.url), "utf8"), said = (k) => Number(page.match(new RegExp(`data-n="${k}">(\\d+)`))[1]);
const planted = CLAIMS.filter((c) => c.planted), fine = CLAIMS.filter((c) => !c.planted);
const score = (check, type) => planted.filter((c) => (!type || c.planted === type) && check(c, records).reasons.some((r) => r.type === c.planted)).length;
const wrong = (check) => fine.filter((c) => check(c, records).result !== "ALLOW").length;
const want = { planted: planted.length, fine: fine.length, caught: score(independent), log: score(trustsLog), missed: planted.length - score(independent), false: wrong(independent), falselog: wrong(trustsLog) };
for (const t of ["policy", "exclusion", "authority"]) Object.assign(want, { [t]: planted.filter((c) => c.planted === t).length, [`${t}-in`]: score(independent, t), [`${t}-log`]: score(trustsLog, t) });
for (const [k, v] of Object.entries(want)) assert.equal(said(k), v, k);
// The page says every miss and false alarm has its answer in a note the checker doesn't read
const off = CLAIMS.filter((c) => (run(c).result === "ALLOW") === Boolean(c.planted));
assert(off.length === want.missed + want.false && off.every((c) => c.note));
console.log("all checks pass", want);
