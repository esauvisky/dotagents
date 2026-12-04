# Question rounds

After the report, every confirmed finding is decided by the user. Two ways, same content and order:

- **Live review page** (`review/`), when the harness can run a background command and be woken when it exits. The user decides on a page and can ask back per finding; see "Live review page" below.
- **Chat rounds**, with the harness's multiple-choice question tool. Without one, print each round in the same shape and wait for the answer. Used when the page cannot run, or when the user prefers the chat.

## Order

Lens by lens, in this order: tradeoff, reset, dispose, threads, perf, compat, legacy, shape, harness. Trade-offs come first because they can drop or redesign a whole feature: once one is chosen, remove the later findings that sit inside the dropped or rewritten code. Inside a lens, findings that can freeze, crash or lose data come first; then costliest first: per-frame or per-request cost, then per-event cost, then failure risk, then lines. Say "Round N of about M (lens)" in the first question of each round, and recount M after each tradeoff round, since a chosen tradeoff can remove later findings.

## One round

A round is one finding, or several findings of the same lens with the same fix and scope (for example five undisposed temporaries). The `Fix` question carries the finding as the user should read it:

- the title;
- the summary;
- the why;
- then "What do you want to do?" with the options in the finding's order, each as its title, then "Benefit:" and "Caveats:" lines (an `investigate` option says what would be measured instead), then "Other" with a free-text answer.

The recommended option is first and labelled "(Recommended)". The question tool takes 2 to 4 options and adds "Other" itself; with more than three options, put the rest in the question text.

| Header | When | Options |
|---|---|---|
| `Fix` | Always | As above |
| `Scope` | The same pattern exists elsewhere | "All N places (Recommended)", "Only this one" |
| `Follow-up` | Something is worth recording | The concrete rule, pitfall or probe for the repo's instructions or docs, and "Nothing" |

Drop a question whose answer follows from another one, and fold `Scope` into the `Fix` options when that reads clearer ("Fix here and in 2 other places"). Every question stands alone: it names the file and the finding, since the user may not see the report while answering.

Compat findings say in the why what breaks for users on old data.

A finding whose recommendation is to keep the code as it is (a critical migration, for example) gets no round: the report lists it as kept, with the reason.

## Investigate options

Choosing an `investigate` option does not end the finding, and it is the user's permission for what the option says, work on a device or a live service included: do not ask again before doing it. Ask only for something the option did not describe (a change to persistent or account state, a step with real risk, a long run). A helper does what the option says (measure with the project's own profiling or benchmark tools, try the alternative on the real target: a device, an emulator, a running service, read the platform's docs or sources). When it is done:

1. Post what it found to the finding's thread, with the numbers, and mark the finding `investigated`.
2. Add a follow-up finding at the end of the review, `parent` set to the investigated one, with the same title prefixed "After measuring:", a summary and why rewritten from what was learned, and new options. Mark it `reply.py --finding F<new> --status "needs input"`, so the page shows it as waiting for the user. The follow-up is decided like any other finding.

In chat rounds the same happens: the follow-up becomes a new round after the current ones.

## After the last round

In chat rounds, apply every chosen option in one pass after the last round, as SKILL.md step 9 says. On the review page fixes are applied as they are answered (below). A finding answered "Keep the current solution" is not mentioned again in this run. An "Other" answer is read as the user's instruction for that finding: do it if it is clear, ask in the thread if not.

## Live review page

Files in `review/`: `server.py` serves the page on 127.0.0.1 only, `prepare.py` writes `run.json`, `wait.py` blocks until the page records new events, `reply.py` writes the agent's replies and adds follow-up findings.

1. `prepare.py <workflow result> runs/<branch>-<n> --branch <b> --base <base> --order <round order>`, then start `server.py runs/<branch>-<n>` in the background and give the user its URL, with nothing else from the report: the page opens on the Overview (SKILL.md step 7), and its Findings tab holds the decisions. Findings get ids F1, F2, ... in round order.
2. Start `wait.py runs/<branch>-<n> <last seq>` in the background. Its exit wakes the agent with the new events. After handling them, start it again with the new last seq. While the review is open, a wait is always running.
3. The page sends an answer only when the user presses Next (or "Send answer" on the last finding): picking and unpicking options stays on the page until then. Fixes are applied to the working tree as answers arrive, one at a time, in arrival order: each is computed against the tree as the previous fix left it, so two fixes in one file never collide. Per event:
   - `choice` with a `fix` option (finding, option, scope, followup): `reply.py --status queued`. When the fixes before it are done, `reply.py --status applying`, apply it (a helper may do the editing, never two at once), save its diff to `runs/.../patches/F<n>.diff`, then `reply.py --status applied`. If it cannot be applied as described, say why in the thread and set the status back to undecided with `reply.py --status "needs a decision"`.
   - A tradeoff choice that drops or rewrites a feature: mark the findings inside that code `reply.py --status dropped`; if one of them was already applied, revert it first.
   - `choice` with an `investigate` option: it joins the same queue as fixes (`reply.py --status queued`), since it may build from the tree and a device has one owner. When its turn comes, `reply.py --status investigating`, then a helper runs it as "Investigate options" says, without asking again, from the tree as it is at that moment (applied fixes included). At the end, `reply.py --text` with the results, `reply.py --status investigated`, and `reply.py --follow-up <finding json> --parent F<n>` to add the new finding.
   - `choice` with `keep`: nothing to do.
   - `choice` with `other` (and `text`): read the text as the instruction for that finding; if it means a code change, it goes through the same queue as a fix.
   - While a finding is `queued`, `applying`, `swapping` or `investigating`, the page locks its options: no new answer arrives for it until the work is done.
   - `clear` (finding), or a new `choice` for a finding already applied: one task at the end of the queue, `reply.py --status queued`. When its turn comes, `reply.py --status swapping`, revert the applied fix (`git apply -R` on its saved diff; if later fixes touched the same lines, revert it by hand), then apply the new answer as a fix would be, and save the new diff. End with `--status applied`, or `--status reverted` for a `clear`.
   - Whenever the agent cannot go on without the user (a permission the option did not cover, a question only the user can answer, a choice the investigation turned up), post the question with `reply.py --finding F<n> --text` and set `reply.py --finding F<n> --status "needs input"`. The page then shows the finding as open again, flags it in the header and offers quick answers. Never wait on the user without that status.
   - `question` (finding, text): answer in that finding's thread with `reply.py --finding F<n> --text`. Answer from the code, not from memory: a claim that one option is more or less code names the existing code it was compared with, and a claim about what the user gets is checked against the algorithm. When the question shows the finding missed something (a cost to the user, a different result), say so plainly, rewrite the finding's options in `run.json`, and offer the missed option. Reading code needs no permission. A check on a device or a live service does: say so in the thread, and run it only once the user agrees in the thread. Checks run one at a time; show `--status "running probe"` while one runs.
   - `finish`: the page offers "Finish review" once every finding is decided and nothing is queued or applying. Show the full diff of the review and go on with SKILL.md step 9 from "Report anything a change drops".
4. Stop the server and the wait when the review ends (finished and applied, or the user closes it in chat). Run folders stay in `runs/` (gitignored).
