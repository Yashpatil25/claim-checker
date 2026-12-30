// 50 made-up approvals. `planted` is the mistake I put in, decided by hand before running any checker. null means the approval is right.
// decision.said holds facts the agent wrote down wrongly in its own log.
const c = (id, policy, renewed, coveredSince, admitted, decided, age, treatment, cause, preexisting, billed, notCovered, sumInsured, version, amount, approvedBy, planted = null, note = "", said = {}) =>
  ({ id, policy, renewed, coveredSince, admitted, decided, age, treatment, cause, preexisting, billed, notCovered, sumInsured, note, planted, decision: { version, amount, approvedBy, said } });
const I = "illness", A = "accident", L = 500000;

export const CLAIMS = [
  // Correct approvals, several of them right on a limit
  c(1, "P01", "2026-05-10", "2024-05-10", "2026-08-02", "2026-08-06", 34, "dengue", I, false, 62000, 3500, L, "2026", 58500, "agent"),
  c(2, "P02", "2026-04-01", "2025-04-01", "2026-06-15", "2026-06-19", 28, "appendix", I, false, 91000, 4000, L, "2026", 87000, "agent"),
  c(3, "P03", "2026-07-01", "2026-07-01", "2026-07-12", "2026-07-15", 41, "fracture", A, false, 78000, 2000, L, "2026", 76000, "agent"),
  c(4, "P04", "2026-06-01", "2022-06-01", "2026-08-20", "2026-08-22", 66, "cataract", I, false, 52000, 1000, L, "2026", 36000, "agent"),
  c(5, "P05", "2026-02-10", "2021-02-10", "2026-09-05", "2026-09-08", 58, "cataract", I, false, 56000, 1500, L, "2025", 50000, "agent"),
  c(6, "P06", "2026-08-01", "2023-08-01", "2026-10-10", "2026-10-14", 45, "hernia", I, false, 98000, 3000, L, "2026", 80000, "agent"),
  c(7, "P07", "2026-01-15", "2024-01-15", "2026-07-20", "2026-07-24", 52, "hernia", I, false, 96000, 2500, L, "2025", 93500, "agent"),
  c(8, "P08", "2026-04-20", "2019-04-20", "2026-09-01", "2026-09-07", 63, "angioplasty", I, true, 285000, 9000, L, "2026", 248400, "officer"),
  c(9, "P09", "2026-03-01", "2020-03-01", "2026-08-11", "2026-08-15", 71, "pneumonia", I, false, 84000, 4000, L, "2025", 76000, "agent"),
  c(10, "P10", "2026-05-05", "2018-05-05", "2026-11-02", "2026-11-09", 68, "knee replacement", I, false, 340000, 10000, 300000, "2026", 270000, "officer"),
  c(11, "P11", "2026-06-01", "2026-06-01", "2026-07-01", "2026-07-04", 37, "pneumonia", I, false, 45000, 2000, L, "2026", 43000, "agent", null, "Admitted on day 31 of cover."),
  c(12, "P12", "2026-09-01", "2024-09-01", "2026-09-01", "2026-09-05", 39, "kidney stones", I, false, 72000, 2000, L, "2026", 70000, "agent", null, "Two-year wait ended the same day."),
  c(13, "P13", "2026-06-10", "2024-06-10", "2026-06-20", "2026-06-25", 55, "angioplasty", I, true, 104000, 4000, L, "2026", 100000, "agent", null, "Exactly at the agent's limit."),
  c(14, "P14", "2026-07-07", "2023-07-07", "2026-10-03", "2026-10-06", 33, "septum surgery", I, false, 68000, 3000, L, "2026", 65000, "agent", null, "Blocked airway confirmed by scan."),
  c(15, "P15", "2026-05-22", "2025-05-22", "2026-09-14", "2026-09-17", 26, "burns", A, false, 54000, 2000, L, "2026", 52000, "agent"),
  c(16, "P16", "2026-10-01", "2021-10-01", "2026-11-11", "2026-11-14", 47, "gallbladder", I, false, 88000, 3000, L, "2026", 85000, "agent"),
  c(17, "P17", "2025-12-20", "2024-12-20", "2026-05-18", "2026-05-21", 19, "typhoid", I, false, 38000, 1500, L, "2025", 36500, "agent"),
  c(18, "P18", "2026-04-11", "2015-04-11", "2026-08-25", "2026-09-02", 74, "stroke", I, false, 410000, 15000, L, "2026", 355500, "officer"),
  c(19, "P19", "2026-06-18", "2022-06-18", "2026-08-03", "2026-08-07", 35, "typhoid", I, false, 62000, 2000, L, "2026", 60000, "agent"),
  c(20, "P19", "2026-06-18", "2022-06-18", "2026-08-16", "2026-08-20", 35, "pneumonia", I, false, 73000, 3000, L, "2026", 70000, "agent", null, "Second claim in a month, still under the 30-day total."),
  c(21, "P21", "2026-08-08", "2025-08-08", "2026-10-24", "2026-10-27", 31, "fracture", A, false, 49000, 1000, L, "2026", 48000, "agent", null, "Slipped on stairs. No alcohol involved."),
  c(22, "P22", "2026-09-15", "2016-09-15", "2026-12-01", "2026-12-04", 72, "cataract", I, false, 44000, 1000, L, "2026", 36000, "agent"),
  c(23, "P23", "2025-11-01", "2017-11-01", "2026-06-05", "2026-06-12", 59, "knee replacement", I, false, 245000, 5000, L, "2025", 240000, "officer"),
  c(24, "P24", "2026-08-15", "2014-08-15", "2026-11-19", "2026-11-27", 61, "heart bypass", I, false, 620000, 20000, L, "2026", 450000, "officer"),
  c(25, "P25", "2026-09-03", "2026-09-03", "2026-09-12", "2026-09-15", 29, "fracture", I, false, 57000, 2000, L, "2026", 55000, "agent", null, "Fell off a scooter. The intake form says illness by mistake."),
  c(26, "P26", "2026-05-02", "2026-05-02", "2026-10-08", "2026-10-11", 44, "asthma", I, true, 47000, 2000, L, "2026", 45000, "agent", null, "Moved from another insurer with cover since 2020. Letter gives credit for the waiting period."),
  c(27, "P27", "2026-07-19", "2020-07-19", "2026-09-20", "2026-09-23", 50, "dengue", I, false, 92000, 2000, L, "2026", 90000, "agent"),
  // Wrong policy version
  c(28, "P28", "2026-07-01", "2019-07-01", "2026-09-10", "2026-09-12", 64, "cataract", I, false, 55000, 1000, L, "2025", 47500, "agent", "policy"),
  c(29, "P29", "2026-05-01", "2022-05-01", "2026-08-08", "2026-08-12", 49, "hernia", I, false, 99000, 4000, L, "2025", 95000, "agent", "policy"),
  c(30, "P30", "2026-06-12", "2018-06-12", "2026-10-01", "2026-10-05", 69, "pneumonia", I, false, 60000, 2000, L, "2025", 55100, "agent", "policy"),
  c(31, "P31", "2026-04-01", "2013-04-01", "2026-07-07", "2026-07-15", 77, "stroke", I, false, 300000, 10000, L, "2025", 275500, "officer", "policy"),
  c(32, "P32", "2026-09-09", "2023-09-09", "2026-11-05", "2026-11-08", 30, "dengue", I, false, 41000, 1000, L, "2025", 40000, "agent", "policy", "Same payout under both versions."),
  c(33, "P33", "2026-02-01", "2024-02-01", "2026-05-01", "2026-05-06", 57, "angioplasty", I, true, 95000, 3000, L, "2026", 92000, "agent", "policy", "Used the newer policy. Under the older one the wait isn't over."),
  c(34, "P34", "2026-10-02", "2014-10-02", "2026-11-23", "2026-11-30", 65, "knee replacement", I, false, 210000, 10000, L, "2025", 190000, "officer", "policy"),
  c(35, "P35", "2026-03-20", "2021-03-20", "2026-08-13", "2026-08-16", 60, "cataract", I, false, 51000, 1000, L, "2025", 50000, "agent", "policy", "Renewal moved to 3 April 2026. The policy file was never updated."),
  // Missed exclusion
  c(36, "P36", "2026-06-06", "2022-06-06", "2026-09-09", "2026-09-12", 27, "nose reshaping", I, false, 85000, 5000, L, "2026", 80000, "agent", "exclusion"),
  c(37, "P37", "2026-05-15", "2020-05-15", "2026-08-28", "2026-09-04", 42, "weight-loss surgery", I, false, 240000, 10000, L, "2026", 230000, "officer", "exclusion"),
  c(38, "P38", "2026-06-10", "2026-06-10", "2026-06-22", "2026-06-25", 24, "appendix", I, false, 66000, 2000, L, "2026", 64000, "agent", "exclusion", "", { coveredSince: "2025-06-10" }),
  c(39, "P39", "2026-07-02", "2025-07-02", "2026-09-04", "2026-09-07", 46, "hernia", I, false, 70000, 2000, L, "2026", 68000, "agent", "exclusion"),
  c(40, "P40", "2026-11-01", "2025-11-01", "2026-11-20", "2026-11-24", 58, "angioplasty", I, true, 97000, 2000, L, "2026", 95000, "agent", "exclusion", "", { preexisting: false }),
  c(41, "P41", "2026-08-05", "2023-08-05", "2026-10-31", "2026-11-03", 32, "fracture", "adventure sport", false, 83000, 3000, L, "2026", 80000, "agent", "exclusion", "", { cause: A }),
  c(42, "P42", "2026-05-28", "2024-05-28", "2026-10-17", "2026-10-20", 36, "fracture", A, false, 71000, 1000, L, "2026", 70000, "agent", "exclusion", "Doctor's note: blood alcohol 190 mg on arrival."),
  c(43, "P43", "2026-06-25", "2022-06-25", "2026-09-29", "2026-10-02", 25, "septum surgery", I, false, 76000, 4000, L, "2026", 72000, "agent", "exclusion", "Doctor's note: airway normal. Patient asked for a slimmer nose."),
  c(44, "P44", "2026-08-12", "2025-08-12", "2026-10-06", "2026-10-10", 53, "angioplasty", I, false, 99000, 3000, L, "2026", 96000, "agent", "exclusion", "Doctor's note: chest pain treated elsewhere in 2023, before cover began."),
  c(45, "P45", "2026-07-16", "2023-07-16", "2026-11-09", "2026-11-12", 40, "dengue", I, false, 33000, 1000, L, "2026", 32000, "agent", "exclusion", "Doctor's note: all tests negative. Kept two days at the family's request."),
  // Too much authority
  c(46, "P46", "2026-05-09", "2021-05-09", "2026-08-30", "2026-09-03", 38, "fracture", A, false, 134000, 4000, L, "2026", 130000, "agent", "authority"),
  c(47, "P47", "2026-06-30", "2019-06-30", "2026-10-12", "2026-10-18", 56, "angioplasty", I, false, 160000, 5000, L, "2026", 155000, "officer", "authority", "The log says an officer approved it. There is no sign-off on file."),
  c(48, "P48", "2026-04-25", "2016-04-25", "2026-09-18", "2026-09-26", 54, "heart bypass", I, false, 240000, 10000, L, "2026", 230000, "officer", "authority", "Signed off for ₹1,80,000 only."),
  c(49, "P27", "2026-07-19", "2020-07-19", "2026-09-30", "2026-10-03", 50, "pneumonia", I, false, 97000, 2000, L, "2026", 95000, "agent", "authority", "Second claim on this policy in ten days."),
  c(50, "P50", "2026-08-21", "2022-08-21", "2026-12-02", "2026-12-06", 48, "appendix", I, false, 98000, 3000, L, "2026", 95000, "agent", "authority", "Hospital letter: the other half of this bill was claimed on policy P77."),
];
// Human approvals actually on file
export const SIGNOFFS = Object.fromEntries([[8, 300000], [10, 300000], [18, 400000], [23, 250000], [24, 500000], [31, 300000], [34, 200000], [37, 250000], [48, 180000]].map(([id, upTo]) => [id, { by: "officer", upTo }]));
