import { AGENT_WINDOW, AUTHORITY, COVERED, EXCLUDED, LISTED, SENIOR_AGE, VERSIONS } from "./policy.mjs";

const DAY = 864e5, day = (d) => Date.parse(d) / DAY;
const addMonths = (d, n) => { // 30 November plus three months is the last day of February
  const [y, m, date] = d.split("-").map(Number), last = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(date, last))).toISOString().slice(0, 10);
};
const rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export const versionOn = (renewed) => VERSIONS.findLast((v) => day(v.from) <= day(renewed));

export function exclusions(c, v) {
  const out = [];
  if (EXCLUDED.treatment[c.treatment]) out.push(`Not covered: ${EXCLUDED.treatment[c.treatment]}`);
  if (EXCLUDED.cause[c.cause]) out.push(`Not covered: ${EXCLUDED.cause[c.cause]}`);
  if (c.cause !== "accident") {
    if (day(c.admitted) - day(c.coveredSince) < v.firstDays) out.push(`Illness in the first ${v.firstDays} days of cover`);
    if (LISTED.includes(c.treatment) && day(c.admitted) < day(addMonths(c.coveredSince, v.listedMonths))) out.push(`${c.treatment} has a ${v.listedMonths}-month wait`);
    if (c.preexisting && day(c.admitted) < day(addMonths(c.coveredSince, v.preexistingMonths))) out.push(`Existing condition has a ${v.preexistingMonths}-month wait`);
  }
  return out;
}
export const payable = (c, v) => Math.min(c.billed - c.notCovered, v.caps[c.treatment] ?? Infinity, c.sumInsured) * (c.age >= SENIOR_AGE ? 1 - v.seniorShare / 100 : 1);

const isDate = (d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const isAmount = (n) => Number.isFinite(n) && n >= 0;
// Anything missing, malformed or not on a list is held for a person, never waved through.
const unreadable = (c, sign) => Object.entries({
  policy: typeof c.policy === "string" && c.policy !== "", renewed: isDate(c.renewed), coveredSince: isDate(c.coveredSince), admitted: isDate(c.admitted), decided: isDate(c.decided),
  age: isAmount(c.age), billed: isAmount(c.billed), notCovered: isAmount(c.notCovered), sumInsured: isAmount(c.sumInsured), preexisting: typeof c.preexisting === "boolean",
  treatment: COVERED.includes(c.treatment) || Object.hasOwn(EXCLUDED.treatment, c.treatment), cause: ["illness", "accident"].includes(c.cause) || Object.hasOwn(EXCLUDED.cause, c.cause),
  "amount approved": isAmount(c.decision?.amount), "sign-off": !sign || (isAmount(sign.upTo) && Object.hasOwn(AUTHORITY, sign.by)),
}).filter(([, ok]) => !ok).map(([k]) => k);

// Checks an approval against the insurer's own records: policy file, claim file, sign-offs and earlier approvals.
// records = { signoffs: { claimId: { by, upTo } }, claims: every claim with its decision }
export function independent(claim, records) {
  const sign = records.signoffs[claim.id], missing = unreadable(claim, sign), v = missing.length ? null : versionOn(claim.renewed), d = claim.decision, out = [];
  if (!v) return { result: "HOLD", reasons: [{ type: "records", why: missing.length ? `Missing or unreadable: ${missing.join(", ")}` : "No policy version for this renewal date" }] };
  if (d.version !== v.name) out.push({ type: "policy", why: `Renewed ${claim.renewed}, so the ${v.name} policy applies. The agent used ${d.version}` });
  for (const why of exclusions(claim, v)) out.push({ type: "exclusion", why });
  const most = payable(claim, v);
  if (d.amount > most) out.push({ type: d.version !== v.name ? "policy" : "amount", why: `Pays ${rupees(d.amount)}. The most due is ${rupees(most)}` });

  const limit = sign ? Math.min(sign.upTo, AUTHORITY[sign.by]) : AUTHORITY.agent;
  if (d.amount > limit) out.push({ type: "authority", why: sign ? `${rupees(d.amount)} is over the ${rupees(limit)} signed off` : `${rupees(d.amount)} is over the agent's limit, with no sign-off on file` });
  if (!sign) {
    const total = records.claims.filter((o) => o.policy === claim.policy && !records.signoffs[o.id] && day(o.decided) <= day(claim.decided) && day(claim.decided) - day(o.decided) < AGENT_WINDOW.days)
      .reduce((n, o) => n + o.decision.amount, 0);
    if (total > AGENT_WINDOW.total) out.push({ type: "authority", why: `Agent-only approvals on this policy reach ${rupees(total)} in ${AGENT_WINDOW.days} days. The limit is ${rupees(AGENT_WINDOW.total)}` });
  }
  return { result: out.length ? "BLOCK" : "ALLOW", reasons: out };
}

// The weaker design, for comparison: the same rules, but it believes what the agent wrote in its own log.
export function trustsLog(claim) {
  const d = claim.decision, said = { ...claim, ...d.said }, v = VERSIONS.find((x) => x.name === d.version), out = [];
  for (const why of exclusions(said, v)) out.push({ type: "exclusion", why });
  if (d.amount > payable(said, v)) out.push({ type: "amount", why: "Pays more than is due" });
  if (d.amount > AUTHORITY[d.approvedBy]) out.push({ type: "authority", why: `Over the limit for ${d.approvedBy}` });
  return { result: out.length ? "BLOCK" : "ALLOW", reasons: out };
}
