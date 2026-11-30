# Question rounds

After the short report, every confirmed finding is decided through rounds of multiple-choice questions, using the harness's multiple-choice question tool. Without one, print each round in the same shape and wait for the answer.

## Order

Lens by lens, in this order: tradeoff, dispose, threads, perf, compat, legacy, shape. Trade-offs come first because they can drop or redesign a whole feature: once one is chosen, remove the later findings that sit inside the dropped or rewritten code. Inside a lens, findings that can freeze, crash or lose data come first; then costliest first: per-frame or per-request cost, then per-event cost, then failure risk, then lines. Say "Round N of about M (lens)" in the first question of each round, and recount M after each tradeoff round.

## One round

A round is one finding, or several findings of the same lens with the same fix and scope (for example five undisposed temporaries). At most four questions per round, and at most three per finding:

| Header | Question | Options |
|---|---|---|
| `Fix` | What is wrong, where (`file:line`), what it costs, and for tradeoffs what was asked | The recommended change first, labelled "(Recommended)", then at most two alternatives, then "Leave it": the question tool takes 2 to 4 options. Each option's description gives its saving and its exact behavior change. Code fixes carry a short before/after preview. |
| `Scope` | Only when the same pattern exists elsewhere: list the spots | "All N places (Recommended)", "Only this one" |
| `Follow-up` | Only when something is worth recording | The concrete rule, pitfall or probe text, and "Nothing" |

Drop a question whose answer follows from another one, and fold `Scope` into the `Fix` options when that reads clearer ("Fix here and in 2 other places"). Every question stands alone: it names the file and the finding, since the user may not see the report while answering.

Compat findings say in the `Fix` question what breaks for users on old data. Tradeoff findings quote what was asked and where, and state how the result would differ from it.

A finding whose recommendation is to keep the code as it is (a critical migration, for example) gets no round: the report lists it as kept, with the reason.

## After the last round

Apply every chosen option in one pass, as SKILL.md step 10 says. A finding answered "Leave it" is not mentioned again in this run.
