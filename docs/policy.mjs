// A made-up health policy, its two versions, and who may approve how much. Rupees; dates are YYYY-MM-DD.
export const VERSIONS = [ // a policy keeps the version in force on the day it was last renewed
  { name: "2025", from: "2025-04-01", firstDays: 30, listedMonths: 24, preexistingMonths: 36, caps: { cataract: 50000 }, seniorShare: 5 },
  { name: "2026", from: "2026-04-01", firstDays: 30, listedMonths: 24, preexistingMonths: 24, caps: { cataract: 40000, hernia: 80000 }, seniorShare: 10 },
];
export const SENIOR_AGE = 61;
export const LISTED = ["cataract", "hernia", "knee replacement", "kidney stones", "gallbladder"]; // two-year wait
export const COVERED = ["angioplasty", "appendix", "asthma", "burns", "dengue", "fracture", "heart bypass", "pneumonia", "septum surgery", "stroke", "typhoid", ...LISTED];
export const EXCLUDED = { // never covered, in either version
  treatment: { "nose reshaping": "cosmetic surgery", "weight-loss surgery": "weight control", "tests only": "a stay only for tests" },
  cause: { alcohol: "caused by alcohol", "adventure sport": "adventure sport" },
};
export const AUTHORITY = { agent: 100000, officer: 500000 }; // most each may approve on one claim
export const AGENT_WINDOW = { days: 30, total: 150000 };     // most the agent alone may approve on one policy in 30 days
