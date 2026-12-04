export const meta = {
  name: 'branch-audit',
  description: 'Steps 4-6 of a branch audit: lens x chunk review, ledger, merge, verify',
  whenToUse: 'From the audit skill, after steps 1-3 (chunks, helper models)',
  phases: [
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
//   bundle: true | false,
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
    kind: { type: 'string', enum: ['fix', 'investigate', 'keep'] },
    title: { type: 'string', description: 'imperative, at most 80 characters' },
    benefit: { type: 'string', description: 'what it saves or gains, with numbers; for investigate, what is measured or tried and how' },
    caveats: { type: 'string', description: 'what changes for the user or what is unverified, or "none"' },
    preview: { type: 'string', description: 'short before/after code for a fix, or empty' },
  },
  required: ['kind', 'title', 'benefit', 'caveats'],
}
const FINDING = {
  type: 'object',
  properties: {
    lens: { type: 'string' },
    item: { type: 'string', description: 'lens item tag without brackets (for example "own-destroy"), or "new"' },
    where: { type: 'array', items: { type: 'string' }, description: 'HEAD file:line' },
    title: { type: 'string', description: 'at most 70 characters, plain words, says what is wrong; no symbol lists' },
    summary: { type: 'string', description: 'one or two sentences on what the code does, naming the file and main symbol in backticks' },
    why: { type: 'string', description: 'why it is a problem or what the alternative gains: totals in lines, hooks, managed calls, field reads/writes; likely effect in play; whether anything was measured' },
    critical: { type: 'boolean' },
    options: { type: 'array', items: OPTION, description: 'fix options (recommended first), an investigate option when a claim is unverified, then one keep option' },
    samePattern: { type: 'array', items: { type: 'string' } },
    record: { type: 'string', description: 'pitfall/rule/probe worth adding, or "none"' },
    newPattern: { type: 'string', description: 'with item "new": the one-line lens item; else "none"' },
  },
  required: ['lens', 'item', 'where', 'title', 'summary', 'why', 'options', 'samePattern', 'record', 'newPattern'],
}
const REVIEW = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: FINDING },
    bugs: { type: 'array', items: { type: 'string' }, description: 'correctness problems seen in passing, file:line + one line' },
  },
  required: ['findings', 'bugs'],
}
const LEDGER = {
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          feature: { type: 'string', description: 'short name, at most 40 characters' },
          hooks: { type: 'integer', description: 'hooks or interceptors the feature installs' },
          perFrame: { type: 'integer', description: 'calls per frame while the feature is active; 0 when it does nothing per frame' },
          perEvent: { type: 'integer', description: 'calls for one occurrence of its most frequent event (named in note)' },
          lines: { type: 'integer', description: 'lines the branch adds for it' },
          assets: { type: 'integer', description: 'bytes of embedded assets it adds' },
          cutLines: { type: 'integer', description: 'lines the recommended cut removes; 0 when the cut is none' },
          note: { type: 'string', description: 'one or two plain sentences, using the column names ("Calls per event"), not field names: which event that column counts, what the cut is and what the user would lose, what is estimated' },
        },
        required: ['feature', 'hooks', 'perFrame', 'perEvent', 'lines', 'assets', 'cutLines', 'note'],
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
      items: { type: 'object', properties: { where: { type: 'string' }, title: { type: 'string' }, reason: { type: 'string' } }, required: ['where', 'title', 'reason'] },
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

phase('Ledger')
const ledgerP = agent(
  `${ctx}\nThe "Ledger and bundle" section of ${A.skillDir}/lenses.md, only for features with code in these spans:\n` +
  `${A.chunks.flatMap(c => c.spans).join('\n')}\n` +
  `Every cell but feature and note is a single integer: the best estimate, never a range or a sentence. A "cut" is a concrete removal or simplification you would recommend; ` +
  `when keeping the feature as is is the better call, cutLines is 0 and the note says so. ` +
  `Also run the two branch-wide checks over the whole range, as findings: [i18n-keys] and [persisted-keys] from ${A.skillDir}/lenses.md. ` +
  (A.bundle ? 'Build both bundles as it says.' : 'Skip the bundle build; set bundle to "skipped" and list assets only.'),
  on('review', { label: 'ledger', phase: 'Ledger', schema: LEDGER }))

phase('Review')
const jobs = A.chunks.flatMap(c => A.groups.map(g => ({ chunk: c, lenses: g })))
log(`${jobs.length} review helpers (${A.chunks.length} chunks x ${A.groups.length} lens groups)`)
const reviews = await parallel(jobs.map(j => () => agent(
  `${ctx}\nYou are one helper of step 4 in ${A.skillDir}/SKILL.md. Your lenses: ${j.lenses.join(', ')}; ` +
  `read their sections in ${A.skillDir}/lenses.md and apply exactly those checklists.\n` +
  `Your chunk (HEAD line ranges; read \`git diff ${A.range} -- <path>\` for what changed):\n${j.chunk.spans.join('\n')}\n` +
  `Report only findings anchored in your chunk, with HEAD line numbers, each tagged with the lens item it came from ` +
  `(or item "new" plus newPattern). Write each finding for a person, as the "Helper output format" in SKILL.md says: ` +
  `a short plain title, a summary, a why with totals and an honest note on measurement, then fix / investigate / keep options. ` +
  `No padding: an empty list is a fine answer.`,
  on('review', { label: `chunk ${j.chunk.id}: ${j.lenses.join('+')}`, phase: 'Review', schema: REVIEW }))))

const ledger = await ledgerP
const raw = reviews.filter(Boolean).flatMap(r => r.findings).concat(ledger ? ledger.findings : [])
const bugs = [...new Set(reviews.filter(Boolean).flatMap(r => r.bugs))]
const failed = reviews.filter(r => !r).length
if (failed) log(`${failed} review helpers failed: their lens and chunk pairs are not covered`)

phase('Merge')
log(`Merging ${raw.length} findings in one helper: it reads all of them at once, so it shows no progress for a few minutes`)
const merged = raw.length || (ledger && ledger.rows.length) ? await agent(
  `${ctx}\nStep 6, merge part, of ${A.skillDir}/SKILL.md. Merge these findings: one root cause from several lenses ` +
  `or chunks becomes one finding listing all its spots, owned by the lens that comes first in this order: ${ORDER.join(', ')}. ` +
  `Conflicting recommendations become options of the one finding. Keep every distinct finding. ` +
  `A finding whose recommended option changes nothing (keep, leave as is, no action) goes to kept with its reason, not to findings; ` +
  `the report lists it, and it gets no question round. ` +
  `Then add one tradeoff finding (item "ledger-cut") for each ledger row with cutLines above 0 whose cut (in its note) no finding already covers, ` +
  `and whose code lies in the audited chunks; its recommended option is the cut. Keep the finding format (title, summary, why, options).\n` +
  `Findings:\n${JSON.stringify(raw)}\n\nLedger rows:\n${JSON.stringify(ledger ? ledger.rows : [])}`,
  on('verify', { label: 'merge', phase: 'Merge', schema: MERGED })) : { findings: [] }
const findings = merged ? merged.findings : raw
const kept = merged ? merged.kept : []
log(`${raw.length} raw findings, ${findings.length} after merge`)

phase('Verify')
const verifyText = (f) => `${ctx}\nStep 6, verify part, of ${A.skillDir}/SKILL.md. Re-read the code (and the platform's docs or sources when a library ` +
  `or platform member is involved). Answer CONFIRMED, PARTIAL (rewrite the finding to the part that holds) or REJECTED, ` +
  `with the reason. If an option, a number or the wording is wrong, return the corrected finding; the title must be a short plain verdict ` +
  `(at most 70 characters, no symbol lists) and the why must say whether anything was measured. If item is "new", judge newPattern as ` +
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
  ledger,
  kept,
  findings: confirmed.map(v => ({ ...v.finding, verdict: v.verdict, verifyNote: v.reason, patternVerdict: v.patternVerdict, mergeWith: v.mergeWith || [] })),
  rejected: verdicts.filter(v => v.verdict === 'REJECTED').map(v => ({ where: v.finding.where, title: v.finding.title, reason: v.reason })),
  bugs: [...new Set(bugs.concat(verdicts.flatMap(v => v.bugs || [])))],
  coverage: { reviewHelpers: jobs.length, reviewFailed: failed, verifyFailed: unverified },
}
