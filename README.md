# claim-checker

An independent checker for an AI agent that approves insurance claims. It looks for three mistakes: the wrong policy version, a missed exclusion and too much authority. See the results: https://yashpatil25.github.io/claim-checker/

- `docs/policy.mjs`: two versions of a made-up health policy, and who may approve how much.
- `docs/claims.mjs`: 50 made-up approvals, 23 with a planted mistake.
- `docs/checker.mjs`: the checker, plus a weaker one that trusts the agent's log, for comparison.
- `test.mjs`: limits, bad data and every number on the page. Run `node test.mjs`.

Everything is invented, and one person wrote both the claims and the checker. The scores say nothing about a real insurer.
