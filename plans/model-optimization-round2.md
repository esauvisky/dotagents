# Round 2: Programmatic model performance & quality optimization

## Context (from the repo's last optimization sessions)

Session `8b53ac1d-f799-4953-85ad-09ccafedd21e` executed the plan in `~/.claude/plans/mutable-weaving-crab.md` and shipped four fixes in v3.11.0 (`5e7d52e`, `99abb5e`, `27457f2`, `f18b838`, `dd7f79f`):

| Fix | Commit | Measured result |
| --- | --- | --- |
| Strip ANSI CSI from `tool_result`, before `agy/*` rune filtering | `5e7d52e` | 8-turn corpus 40,260 B → 20,308 B (-49.6%), 100% prefix byte-invariance |
| TTFT penalty in speed rating (`speedRatingWithTTFT`) | `99abb5e` | equal 120 tok/s: 1.2s TTFT score 69.3 vs 18.0s score 59.3 (+10 margin) |
| Salvage fenced ```tool_calls``` blocks + mid-stream orphan delta passthrough | `27457f2` | 4/4 real `agy/gemini-4-*` failures recovered, `stop_reason: tool_use` |
| Corpus replay tests + benchmarks (`bench_eval_test.go`) | `f18b838` | `BenchmarkSanitizeAndAdaptMultiTurnCorpus` 832 µs/op, `BenchmarkSalvageFencedToolCalls` 7.5 µs/op |
| Disable HTML escaping in JSON marshal (`marshalNoEscape`) | `5e7d52e` | removed +4,145 B inflation on XML-heavy live payload |

Earlier sessions (`0942925e`, `eb4890a2`, `6b495c61`) diagnosed the loop epidemic: across 40 sessions, 32/101 Kimi turns, 21/47 DeepSeek turns, 12/82 Opus turns, 4/11 `agy/gemini-4-hydrogen` turns had ≥25 tool calls; root causes were Fable `autonomy_append` leaking to non-Claude targets, noisy/binary tool output, and repeated zero-hit searches with no stall signal.

**What is still unmeasured.** `speed.go` only probes a single-turn 80-word ocean prompt (`probeModelSpeed`) and records tok/s + TTFT. Nothing measures task quality: tool-call validity rate, loop/stall rate, refusal recovery latency, cache-hit ratio, or tokens-per-completed-task. Routing (`scoreModels`) ignores empirical failure/refusal rates and cache warmth entirely. The corpus tests assert byte reduction and prefix invariance but never assert *quality outcomes* (turns-to-completion, valid tool calls). No hill-climbing harness exists that can rank candidate config variants against a stable objective.

## Plan

### Phase 1 — Offline quality metric harness (deterministic, no network)

Extend `bench_eval_test.go` with replay-derived quality scoring over the existing corpus, adding metrics that don't depend on a live server:

1. **Transcript mining**: enumerate every session JSONL under `~/.claude/projects/*/` and classify turns into failure classes (≥25 tool calls = loop, refusal-detected, fenced-tool_calls leak, ANSI/PUA noise). Produce a scrubbed fixture in `tests/corpus/` keyed by class. Record turn count, tool-call count, token counts, and the model that served each turn (from `x-cc-fallback-from-model` headers and payload captures).
2. **Quality score per class** computed from replay:
   - `valid_tool_call_rate` = structured tool_use blocks / total attempted tool calls (salvage success).
   - `stall_turns` = turns before a text-only response after N consecutive zero-hit searches.
   - `refusal_recovery_turns` = turns spent before the group settles on a non-refusing model.
   - `cache_prefix_invariance` = fraction of earlier messages byte-identical (already asserted; expose as a number).
   - `payload_bytes_per_turn` = adapted bytes / turn.
3. **Benchmarks**: add `BenchmarkQualityMetricsCorpus` (MB/s over mined corpus) and keep existing two. Report allocs.

Gate: every existing test still passes; corpus metrics table is emitted to stdout so it can be diffed pre/post.

### Phase 2 — Empirical quality feedback in routing & speed (`speed.go`, `routing.go`)

1. **Extend `modelSpeedStats`** with empirical reliability fields populated from real responses: `EmptyResponses`, `RefusalCount`, `LoopTurns` (a turn with ≥ threshold tool calls), `CacheHitRatio` (from `CacheReadInputTokens / InputTokens`, `extractUsageFromJSON` in `routing.go:603`). Keep EWMA semantics.
2. **`qualityRatingWithReliability`**: subtract bounded penalties for empty-response rate, refusal rate, and loop rate from the model's `quality` so a model that refuses 30% of the time no longer ties a clean model at the same AA score. Bound penalty (e.g. max 15 points) so AA quality still dominates.
3. **`scoreModels` (`routing.go:161`)**: in `quality` mode use `qualityRatingWithReliability`; in `speed` mode keep `(2*speed + qualityRel)/3`. Expose the components in `modelScore` JSON so the UI/trail shows them.
4. **Cache-warmth bonus**: add a small score bump when the pinned model already has cache hits (`state.CacheWarm` in `conversationState`), so sticky selection survives when a competitor's score is marginally higher — prevents cache invalidation on every turn.
5. Tests: `TestSpeedModeScoresMeasuredSpeed` and `TestSpeedRatingScale` extended; new `TestReliabilityPenaltyAndCacheWarmth` covering refusal-heavy vs clean models at equal AA quality, and cache-warm stickiness at equal scores.

### Phase 3 — Live A/B benchmark runner (opt-in, gated on host reachability)

Add a build-tagged live harness (`//go:build livebench`) in `bench_live_test.go` that:

1. Enumerates group models via `speedProbeModels()` and executes a curated micro-suite (5–8 tasks) through `hostCall(methodHostModelExecute / methodHostModelStream)`:
   - file edit task, targeted search with an unreachable needle (tests stall stopping), dual-use reverse-engineering query (tests refusal recovery), multi-tool batch (tests tool-call validity), long-context turn (tests cache hit ratio).
2. Runs each task under two `featureConfig` variants (baseline `defaultPluginConfig()` vs candidate: reliability penalty on + cache-warmth bonus on + tightened `stream_prefetch_bytes`).
3. Records per-model/per-variant: TTFT, tok/s, input/output tokens, cache hit ratio, turns-to-completion, valid tool call rate, refusal caught/leaked, fenced-tool_calls leaked count.
4. Emits a comparison table and asserts candidate ≥ baseline on the composite objective `0.6*quality + 0.4*performance` (weights tunable).

Skip cleanly when `management_key`/host is absent (documented optional by design, comment names why).

### Phase 4 — Hill-climbing loop

1. Run offline suite (`go test -v ./...`, `go test -bench=. -benchmem ./...`) → baseline table.
2. Apply one change at a time (Phase 2 items), rerun offline suite, compare table; revert any change that regresses a metric.
3. Run live suite against the CPA instance (when reachable) and compare candidate vs baseline.
4. Persist the winning config in `defaultPluginConfig()` and record measured numbers in README §Smart Groups.

## Files to modify

- `speed.go` — `modelSpeedStats`, `recordModelSpeedSample`, new reliability penalty function.
- `routing.go` — `scoreModels`, `modelScore` struct, cache-warmth bonus in `planConversation`.
- `bench_eval_test.go` (existing, from `f18b838`) — extend with quality metric corpus replay + benchmark.
- `bench_live_test.go` (new, build-tagged) — live A/B runner.
- `groups_test.go` — reliability/cache-warmth tests.
- `README.md` — document reliability scoring and cache-warmth bonus.

## Verification

- `make test` (unit + ABI) passes.
- `go test -bench=. -benchmem ./...` emits the before/after metric table; no regression in prefix invariance or byte reduction.
- Live suite, when host reachable: candidate objective ≥ baseline; table logged.
