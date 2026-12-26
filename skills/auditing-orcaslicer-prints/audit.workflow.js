export const meta = {
  name: 'orcaslicer-settings-audit',
  description: 'Judge every OrcaSlicer setting of the open project against the settings docs, then reconcile the proposed changes',
  whenToUse: 'From the orcaslicer-settings-audit skill, after the project snapshot is written',
  phases: [
    { title: 'Judge', detail: 'one helper per settings group: keep or change each value' },
    { title: 'Reconcile', detail: 'one helper checks all proposed changes together' },
  ],
}

// args: {
//   docs: absolute docs folder (groups.json, settings-meta.json, <type>/<group>.md),
//   snapshot: absolute path of the project snapshot JSON (snapshot.py),
//   count: number of entries in groups.json,
//   context: what is printed and what the user wants (printer, nozzle, material, parts, goals, constraints),
//   apply_types: setting types the skill may change, e.g. ['process', 'filament'],
//   models: { judge: model id, reconcile: model id }; a stage left out runs on the session's model,
//   efforts: { judge: level, reconcile: level }; a stage left out runs at the session's effort,
//            except the reconciler, which defaults to high,
//   judge_agent_type: 'orcaslicer-settings-judge' (agents/ in this skill, installed as an agent type),
//                     or absent where the harness has no custom agent types,
//   only: [group indices] to judge just those (tests), or absent for all,
// }
const A = args
// Optional by design: a stage without a model or effort runs on the session's (reconcile: high).
const on = (stage, opts) => ({
  ...opts,
  ...(A.models[stage] ? { model: A.models[stage] } : {}),
  ...(A.efforts[stage] ? { effort: A.efforts[stage] } : {}),
  // Optional by design: the judge type exists only where the agent definition is installed.
  ...(stage === 'judge' && A.judge_agent_type ? { agentType: A.judge_agent_type } : {}),
})

const CHANGE = {
  type: 'object',
  properties: {
    type: { type: 'string', enum: ['process', 'filament', 'printer'] },
    key: { type: 'string' },
    slot: { type: 'integer', description: 'filament slot (1-based) for filament settings, 0 otherwise' },
    current: { type: 'string' },
    proposed: { type: 'string', description: 'new value exactly as OrcaSlicer serializes it (enum value, number, percent, comma list)' },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    goal: { type: 'string', enum: ['quality', 'speed', 'reliability', 'strength', 'correctness'] },
    reason: { type: 'string', description: 'one or two sentences: what is wrong with the current value for this project and what the new one gains, citing the doc' },
  },
  required: ['type', 'key', 'slot', 'current', 'proposed', 'confidence', 'goal', 'reason'],
}
const JUDGED = {
  type: 'object',
  properties: {
    group: { type: 'string' },
    group_size: { type: 'integer', description: "number of keys in the group's groups.json entry (jq '.[i].keys | length')" },
    judged_keys: { type: 'array', items: { type: 'string' }, description: 'every key you judged, kept or changed' },
    changes: { type: 'array', items: CHANGE },
  },
  required: ['group', 'group_size', 'judged_keys', 'changes'],
}
const RECONCILED = {
  type: 'object',
  properties: {
    apply: { type: 'array', items: CHANGE },
    report_only: { type: 'array', items: CHANGE },
    dropped: {
      type: 'array',
      items: {
        type: 'object',
        properties: { key: { type: 'string' }, proposed: { type: 'string' }, why: { type: 'string' } },
        required: ['key', 'proposed', 'why'],
      },
    },
  },
  required: ['apply', 'report_only', 'dropped'],
}

function judgePrompt(i) {
  return `Judge whether an OrcaSlicer project would print better with different values for one group of settings.

The project:
${A.context}

Your group is entry ${i} (0-based) of ${A.docs}/groups.json: jq '.[${i}]' ${A.docs}/groups.json
It gives "title", "type" (process, filament or printer), "keys" and "file", the documentation for these settings at ${A.docs}/<file>. Read that whole file.

Current values are in the project snapshot ${A.snapshot}:
- process and printer settings: .process["<key>"] and .printer["<key>"]
- filament settings: .filaments[] (one entry per slot) .settings["<key>"]
- per-object overrides and height ranges: .objects[].overrides and .objects[].layer_config_ranges[].values. A key overridden there prints with the override in that object or Z range; judge the global value for the rest and mention the override in your reason.
- .objects[].flat_faces lists, per object, the Z heights of horizontal faces (floors, tops, raised text) and their area; .plates[].layer_gcode the pauses and color changes.
Allowed values, ranges and units of each key are in ${A.docs}/settings-meta.json (.<type>[] | select(.key=="<key>") | .meta).

For every key in the group, decide: keep the current value, or change it. Propose a change only when, for THIS project, the doc and your reasoning show a concrete gain in quality, speed, reliability, strength or correctness that outweighs its cost. Settings for features the project does not use (supports when supports are off, prime tower, IDEX, belt printers, Bambu-only, plugins, fuzzy skin...) stay as they are unless the current value causes harm. Values that only describe the hardware (bed size, machine limits, nozzle diameter) change only when the snapshot shows they contradict the stated printer. Do not propose a value the metadata does not allow. Use OrcaSlicer's serialized format for the value, as seen in the snapshot.

Return group (the title), group_size (the number of keys in the entry), judged_keys (every key you judged, kept or changed: all of the group's keys) and changes (only the keys you would change, with a proposed value different from the current one; an empty list when all should stay).`
}

function reconcilePrompt(proposals) {
  return `Several helpers each judged one group of OrcaSlicer settings for the same project and proposed changes. Reconcile them into one consistent set.

The project:
${A.context}

Project snapshot: ${A.snapshot}. Settings docs: ${A.docs} (groups.json maps keys to their doc file; settings-meta.json has allowed values and ranges).
Types the change may touch: ${A.apply_types.join(', ')}. A change of another type goes to report_only, never to apply.

Proposed changes (JSON):
${JSON.stringify(proposals, null, 1)}

For each proposal, check it against the docs and the other proposals:
- Two proposals that fight each other (one raises speed, another lowers flow; a pattern change that makes another change pointless) become one consistent choice or are dropped.
- A change whose value the metadata does not allow, that contradicts the stated goals or constraints, that depends on hardware the project does not have, or whose gain is negligible, is dropped.
- Keep the remaining ones, adjusted if needed, with a reason a person can read.
Return apply (changes to make now), report_only (worth making but of a type the skill does not change), and dropped (key, the proposed value and why it was dropped).`
}

// Optional by design: tests judge a subset.
const indices = A.only ? A.only : Array.from({ length: A.count }, (_, i) => i)

const covers = (j) => new Set(j.judged_keys).size === j.group_size

phase('Judge')
const judged = await parallel(indices.map(i => async () => {
  const first = await agent(judgePrompt(i), on('judge', { label: `judge ${i}`, phase: 'Judge', schema: JUDGED }))
  if (first && covers(first)) return first
  const note = first
    ? `\n\nA previous pass judged ${new Set(first.judged_keys).size} of the group's ${first.group_size} keys. Judge every key of the group this time.`
    : ''
  return agent(judgePrompt(i) + note, on('judge', { label: `rejudge ${i}`, phase: 'Judge', schema: JUDGED }))
}))
const failed = indices.filter((i, k) => !judged[k])
if (failed.length === indices.length) throw new Error(`every judge failed (${failed.length} groups); see the workflow's failures`)
const incomplete = judged.filter(Boolean).filter(j => !covers(j)).map(j => j.group)
const proposals = judged.filter(Boolean)
  .flatMap(j => j.changes.map(c => ({ ...c, group: j.group })))
  .filter(c => c.proposed !== c.current)
log(`${judged.filter(Boolean).length}/${indices.length} groups judged, ${incomplete.length} incomplete, ${proposals.length} changes proposed, ${failed.length} groups failed`)
if (!proposals.length) return { failed, incomplete, apply: [], report_only: [], dropped: [] }

phase('Reconcile')
const result = await agent(reconcilePrompt(proposals), on('reconcile', { label: 'reconcile', phase: 'Reconcile', schema: RECONCILED, effort: 'high' }))
if (!result) throw new Error(`reconcile helper returned nothing; ${proposals.length} proposals were not reconciled`)
return { failed, incomplete, proposed: proposals.length, ...result }
