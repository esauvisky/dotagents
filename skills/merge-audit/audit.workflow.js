export const meta = {
  name: 'branch-audit',
  description: 'Steps 3-6 of a branch audit: intent, lens x chunk review, ledger, merge, verify',
  whenToUse: 'From the audit-branch or merge-audit skill, after steps 1-3 (chunks, helper models)',
  phases: [
    { title: 'Intent', detail: 'what was asked, per feature' },
    { title: 'Review', detail: 'one helper per lens group and chunk' },
    { title: 'Ledger', detail: 'per-feature cost ledger and bundle' },
    { title: 'Merge', detail: 'one finding per root cause' },
    { title: 'Verify', detail: 'one verifier per finding, or per file above 40' },
  ],
}

// args: {
//   repo: absolute repo path, skillDir: absolute path of the skill folder (lenses.md, SKILL.md),
//   base: 'develop', range: 'develop...HEAD',
//   chunks: [{ id: 1, spans: ['src/a.js: 1-720', 'src/b.js: 300-420'] }],
//   groups: [['tradeoff', 'reset'], ['dispose', 'threads'], ...]   (one lens per group when not grouping),
//   order: ['tradeoff', 'reset', 'dispose', ...]                   (round order; owns merged duplicates),
//   extraIntent: 'optional notes from the user', bundle: true | false,
//   transcripts: '/abs/dir/of/*.jsonl session transcripts', currentSession: '<id to skip>' (both optional by design: a harness without readable transcripts passes none),
//   models: { review: 'sonnet', verify: 'sonnet' }   (the user's pick at step 3; a missing key runs that stage on the session's model)
// }
const A = args
const ORDER = A.order
// Model per stage: optional by design, an absent key means the session's model.
const M = A.models || {}
const on = (stage, opts) => (M[stage] ? { ...opts, model: M[stage] } : opts)

const OPTION = {
  type: 'object',
  properties: {
    label: { type: 'string' },
    saves: { type: 'string' },
    behavior: { type: 'string', description: '"none" or the exact behavior difference' },
    preview: { type: 'string', description: 'short before/after code, or empty' },
  },
  required: ['label', 'saves', 'behavior'],
}
const FINDING = {
  type: 'object',
  properties: {
    lens: { type: 'string' },
    item: { type: 'string', description: 'lens item tag without brackets (for example "own-destroy"), or "new"' },
    where: { type: 'array', items: { type: 'string' }, description: 'HEAD file:line' },
    what: { type: 'string' },
    asked: { type: 'string', description: 'tradeoff: what was asked and where, or "no request found"; else "none"' },
    cost: { type: 'string', description: 'counts and sizes; "estimated, unverified" unless measured' },
    critical: { type: 'boolean' },
    options: { type: 'array', items: OPTION, description: 'recommended first' },
    samePattern: { type: 'array', items: { type: 'string' } },
    record: { type: 'string', description: 'pitfall/rule/probe worth adding, or "none"' },
    newPattern: { type: 'string', description: 'with item "new": the one-line lens item; else "none"' },
    probe: { type: 'string', description: 'read-only live check that would settle it, or "none"' },
  },
  required: ['lens', 'item', 'where', 'what', 'cost', 'options', 'samePattern', 'record', 'newPattern', 'probe'],
}
const REVIEW = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: FINDING },
    bugs: { type: 'array', items: { type: 'string' }, description: 'correctness problems seen in passing, file:line + one line' },
  },
  required: ['findings', 'bugs'],
}
const INTENT = {
  type: 'object',
  properties: {
    features: {
      type: 'array',
      items: {
        type: 'object',
        properties: { feature: { type: 'string' }, asked: { type: 'string' }, source: { type: 'string' } },
        required: ['feature', 'asked', 'source'],
      },
    },
  },
  required: ['features'],
}
const LEDGER = {
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          feature: { type: 'string' }, hooks: { type: 'string' }, perFrame: { type: 'string' },
          perEvent: { type: 'string' }, lines: { type: 'string' }, assets: { type: 'string' }, cut: { type: 'string' },
        },
        required: ['feature', 'hooks', 'perFrame', 'perEvent', 'lines', 'assets', 'cut'],
      },
    },
    assets: {
      type: 'array',
      items: {
        type: 'object',
        properties: { name: { type: 'string' }, bytes: { type: 'number' }, status: { type: 'string' } },
        required: ['name', 'bytes', 'status'],
      },
    },
    bundle: { type: 'string', description: 'head vs base size, or why it was skipped' },
    findings: { type: 'array', items: FINDING, description: 'the branch-wide i18n-keys and persisted-keys checks' },
  },
  required: ['rows', 'assets', 'bundle', 'findings'],
}
const MERGED = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: FINDING },
    kept: {
      type: 'array',
      items: { type: 'object', properties: { where: { type: 'string' }, what: { type: 'string' }, reason: { type: 'string' } }, required: ['where', 'what', 'reason'] },
      description: 'findings whose recommendation is to change nothing',
    },
  },
  required: ['findings', 'kept'],
}
const VERDICT = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['CONFIRMED', 'PARTIAL', 'REJECTED'] },
    reason: { type: 'string' },
    finding: { ...FINDING, description: 'the finding as it should go forward (rewritten when PARTIAL or corrected)' },
    patternVerdict: { type: 'string', enum: ['CONFIRMED', 'REJECTED', 'none'] },
    mergeWith: { type: 'array', items: { type: 'string' }, description: 'file:line of other findings this one should merge with' },
    bugs: { type: 'array', items: { type: 'string' }, description: 'correctness problems seen in passing' },
  },
  required: ['verdict', 'reason', 'patternVerdict'],
}
const FILE_VERDICTS = {
  type: 'object',
  properties: { verdicts: { type: 'array', items: VERDICT } },
  required: ['verdicts'],
}

const ctx = `Repo: ${A.repo}. Range: \`git diff ${A.range}\`. Skill folder: ${A.skillDir} (SKILL.md, lenses.md). ` +
  `Read code only; never edit files, commit, check out, or touch a device or live service.`

phase('Intent')
const intentP = agent(
  `${ctx}\nStep 4 of ${A.skillDir}/SKILL.md: gather what was asked for each feature this branch adds or changes. ` +
  `Follow the sources that step lists. ` +
  (A.transcripts ? `Session transcripts are in ${A.transcripts} (skip ${A.currentSession}); reading them is required, they hold the user's own words, which outrank TODO.md and commit subjects. ` : '') +
  `${A.extraIntent ? 'User notes: ' + A.extraIntent : ''} ` +
  `One entry per feature; "asked" is "no request found" when nothing says so.`,
  on('review', { label: 'intent', phase: 'Intent', schema: INTENT }))

phase('Ledger')
const ledgerP = agent(
  `${ctx}\nThe "Ledger and bundle" section of ${A.skillDir}/lenses.md, only for features with code in these spans:\n` +
  `${A.chunks.flatMap(c => c.spans).join('\n')}\n${A.extraIntent ? 'User notes: ' + A.extraIntent + '\n' : ''}` +
  `A "cut" is a concrete removal or simplification you would recommend; write "none" when keeping the feature as is is the better call. ` +
  `Also run the two branch-wide checks over the whole range, as findings: [i18n-keys] and [persisted-keys] from ${A.skillDir}/lenses.md. ` +
  (A.bundle ? 'Build both bundles as it says.' : 'Skip the bundle build; set bundle to "skipped" and list assets only.'),
  on('review', { label: 'ledger', phase: 'Ledger', schema: LEDGER }))

const intent = await intentP
const intentText = intent ? intent.features.map(f => `- ${f.feature}: ${f.asked} (${f.source})`).join('\n') : 'Intent gathering failed: say "no request found".'

phase('Review')
const jobs = A.chunks.flatMap(c => A.groups.map(g => ({ chunk: c, lenses: g })))
log(`${jobs.length} review helpers (${A.chunks.length} chunks x ${A.groups.length} lens groups)`)
const reviews = await parallel(jobs.map(j => () => agent(
  `${ctx}\nYou are one helper of step 5 in ${A.skillDir}/SKILL.md. Your lenses: ${j.lenses.join(', ')}; ` +
  `read their sections in ${A.skillDir}/lenses.md and apply exactly those checklists.\n` +
  `Your chunk (HEAD line ranges; read \`git diff ${A.range} -- <path>\` for what changed):\n${j.chunk.spans.join('\n')}\n` +
  `Report only findings anchored in your chunk, with HEAD line numbers, each tagged with the lens item it came from ` +
  `(or item "new" plus newPattern). Options: recommended first. No padding: an empty list is a fine answer.\n` +
  `What was asked, per feature:\n${intentText}`,
  on('review', { label: `chunk ${j.chunk.id}: ${j.lenses.join('+')}`, phase: 'Review', schema: REVIEW }))))

const ledger = await ledgerP
const raw = reviews.filter(Boolean).flatMap(r => r.findings).concat(ledger ? ledger.findings : [])
const bugs = [...new Set(reviews.filter(Boolean).flatMap(r => r.bugs))]
const failed = reviews.filter(r => !r).length
if (failed) log(`${failed} review helpers failed: their lens and chunk pairs are not covered`)

phase('Merge')
log(`Merging ${raw.length} findings in one helper: it reads all of them at once, so it shows no progress for a few minutes`)
const merged = raw.length || (ledger && ledger.rows.length) ? await agent(
  `${ctx}\nStep 7, merge part, of ${A.skillDir}/SKILL.md. Merge these findings: one root cause from several lenses ` +
  `or chunks becomes one finding listing all its spots, owned by the lens that comes first in this order: ${ORDER.join(', ')}. ` +
  `Conflicting recommendations become options of the one finding. Keep every distinct finding. ` +
  `A finding whose recommended option changes nothing (keep, leave as is, no action) goes to kept with its reason, not to findings; ` +
  `the report lists it, and it gets no question round. ` +
  `Then add one tradeoff finding (item "ledger-cut") for each ledger "cut" that is not "none", that no finding already covers, ` +
  `and whose code lies in the audited chunks; its recommended option is the cut.\n` +
  `Findings:\n${JSON.stringify(raw)}\n\nLedger rows:\n${JSON.stringify(ledger ? ledger.rows : [])}`,
  on('verify', { label: 'merge', phase: 'Merge', schema: MERGED })) : { findings: [] }
const findings = merged ? merged.findings : raw
const kept = merged ? merged.kept : []
log(`${raw.length} raw findings, ${findings.length} after merge`)

phase('Verify')
const verifyText = (f) => `${ctx}\nStep 7, verify part, of ${A.skillDir}/SKILL.md. Re-read the code (and the dumps when a game ` +
  `or platform member is involved). Answer CONFIRMED, PARTIAL (rewrite the finding to the part that holds) or REJECTED, ` +
  `with the reason. If an option or cost is wrong, return the corrected finding. If item is "new", judge newPattern as ` +
  `the improving.md says (generic, not already covered by a lens item); else patternVerdict "none". Name in mergeWith any other ` +
  `finding this one duplicates, and list in bugs any correctness problem you saw in passing.\nFinding:\n${JSON.stringify(f)}`

const noVerdict = (f) => ({ verdict: 'UNVERIFIED', reason: 'verifier failed or returned no verdict', patternVerdict: 'none', finding: f })
let verdicts
if (findings.length <= 40) {
  // parallel() turns a thunk that throws into null: the fallback is applied after it, by index.
  const results = await parallel(findings.map((f, i) => () =>
    agent(verifyText(f), on('verify', { label: `verify ${i + 1}: ${f.where[0]}`, phase: 'Verify', schema: VERDICT }))))
  verdicts = results.map((v, i) => v ? { ...v, finding: v.finding || findings[i] } : noVerdict(findings[i]))
} else {
  const byFile = {}
  findings.forEach(f => { const file = f.where[0].split(':')[0]; (byFile[file] = byFile[file] || []).push(f) })
  log(`${findings.length} findings: one verifier per file (${Object.keys(byFile).length})`)
  const groups = Object.values(byFile)
  const perFile = await parallel(groups.map((fs) => () =>
    agent(`${verifyText('(each of the list below)')}\nOne verdict per finding, same order:\n${JSON.stringify(fs)}`,
      on('verify', { label: `verify ${fs[0].where[0].split(':')[0]}`, phase: 'Verify', schema: FILE_VERDICTS }))))
  verdicts = perFile.flatMap((r, g) => groups[g].map((f, i) => (r && r.verdicts[i]) ? { ...r.verdicts[i], finding: r.verdicts[i].finding || f } : noVerdict(f)))
}

const confirmed = verdicts.filter(v => v.verdict !== 'REJECTED')
const unverified = verdicts.filter(v => v.verdict === 'UNVERIFIED').length
if (unverified) log(`${unverified} findings have no verdict (verifier failed): kept, marked UNVERIFIED`)
return {
  intent: intent ? intent.features : [],
  ledger,
  kept,
  findings: confirmed.map(v => ({ ...v.finding, verdict: v.verdict, verifyNote: v.reason, patternVerdict: v.patternVerdict, mergeWith: v.mergeWith || [] })),
  rejected: verdicts.filter(v => v.verdict === 'REJECTED').map(v => ({ where: v.finding.where, what: v.finding.what, reason: v.reason })),
  probes: confirmed.map(v => v.finding).filter(f => f.probe && f.probe !== 'none').map(f => ({ where: f.where[0], probe: f.probe })),
  bugs: [...new Set(bugs.concat(verdicts.flatMap(v => v.bugs || [])))],
  coverage: { reviewHelpers: jobs.length, reviewFailed: failed, verifyFailed: unverified },
}
