export const meta = {
  name: 'orcaslicer-settings-docs',
  description: 'Research and document every OrcaSlicer setting, one agent per settings group',
  phases: [
    { title: 'Research', detail: 'one agent per settings group writes its markdown file' },
    { title: 'Fill gaps', detail: 'retry keys a group file left out' },
  ],
}

// args: { docs: absolute docs folder holding groups.json and settings-meta.json,
//         count: number of entries in groups.json, model: helper model id, or absent for the session's model }
const DOCS = args.docs
// Optional by design: without a model the helpers run on the session's model.
const on = (opts) => (args.model ? { ...opts, model: args.model } : opts)
const RESULT = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    file: { type: 'string' },
    missing_keys: { type: 'array', items: { type: 'string' } },
    sources: { type: 'array', items: { type: 'string' } },
  },
  required: ['title', 'file', 'missing_keys', 'sources'],
}

function checkCmd(i) {
  return `python3 -c "import json,re;g=json.load(open('${DOCS}/groups.json'))[${i}];t=open('${DOCS}/'+g['file']).read();d=set(re.findall(r'^## \\\`([^\\\`]+)\\\`',t,re.M));print(json.dumps([k for k in g['keys'] if k not in d]))"`
}

const FORMAT = `File format (markdown, exactly this shape so other agents can parse it):

# <group title>

Settings type: <process|filament|printer>. Settings page: <Page > Group>.

<2-4 sentence overview of what this group controls and how its settings interact.>

## \`<key>\` - <label>

- **Value type**: <type, unit, range, allowed values with their labels, as in the metadata>
- **What it does**: <precise behaviour, including edge values like 0, -1, %, nil/inherit>
- **When to change it**: <concrete situations and symptoms that call for a change>
- **Tradeoffs and interactions**: <what gets better/worse; settings it depends on or overrides>
- **Typical values**: <by nozzle size (0.4 / 0.6 especially), material (PLA, PETG, ASA/ABS, TPU), and firmware (Marlin/Prusa vs Klipper) where it matters>
- **Gotchas**: <known bugs, misleading labels, community-reported pitfalls; "none known" if none>
- **Sources**: <URLs you actually opened for this setting>

The heading line must start with "## " followed by the key in backticks. Repeat the ## section for every key, in the order given. Do not skip any key, even obscure or irrelevant ones (multi-material, belt, IDEX, plugin, Bambu-only): document what it is and say when it applies.`

function lookup(i) {
  return `Your work item is entry ${i} (0-based) of ${DOCS}/groups.json: jq '.[${i}]' ${DOCS}/groups.json
It gives "title", "type" (process, filament or printer), "keys" and "file" (path relative to ${DOCS}).
Read each key's metadata (label, description, type, unit, range, allowed values, where) from ${DOCS}/settings-meta.json:
  jq --argjson ks "$(jq '.[${i}].keys' ${DOCS}/groups.json)" --arg t "$(jq -r '.[${i}].type' ${DOCS}/groups.json)" '.[$t][] | select(.key as $k | $ks | index($k))' ${DOCS}/settings-meta.json
The "value" field there is one project's current value, not a default; do not present it as the default.`
}

const RESEARCH = `Research what each setting means and how people use it, with the web search and fetch tools (load them via tool search). Look at, in this order: the OrcaSlicer wiki (github.com/SoftFever/OrcaSlicer/wiki and orcaslicer.com docs), OrcaSlicer source (src/libslic3r/PrintConfig.cpp tooltips and defaults, GitHub issues and discussions), PrusaSlicer and Bambu Studio docs for inherited settings, then Reddit (r/OrcaSlicer, r/3Dprinting, r/prusa3d, r/BambuLab, r/klippers) and other forums for practical advice and pitfalls. Group related keys into shared searches; you do not need a separate search for every key, but every key needs a researched answer. Only list URLs you actually opened. Where something comes only from the metadata description or your own knowledge and no source confirmed it, end that bullet with "(unverified)".`

function researchPrompt(i) {
  return `Document one group of OrcaSlicer settings in one markdown file.

${lookup(i)}

${RESEARCH}

Write the file at ${DOCS}/<file> (create parent dirs).

${FORMAT}

When done, run this check, which prints the keys that still have no section, as a JSON list:
${checkCmd(i)}
If it lists any, add them and run it again. Return title, file, missing_keys (the check's final output, verbatim) and sources (all URLs used).`
}

function fillPrompt(i, missing) {
  return `A markdown file documenting one group of OrcaSlicer settings is missing sections for these keys: ${missing.join(', ')}.

${lookup(i)}

Read the existing file first and keep everything already in it. ${RESEARCH}

Add a section for each missing key, in the same format as the existing sections:

${FORMAT}

Then run this check, which prints the keys that still have no section, as a JSON list:
${checkCmd(i)}
Return title, file, missing_keys (the check's final output, verbatim) and sources (URLs used in this pass).`
}

const indices = Array.from({ length: args.count }, (_, i) => i)

phase('Research')
const results = await pipeline(
  indices,
  (i) => agent(researchPrompt(i), on({ label: `group ${i}`, phase: 'Research', schema: RESULT })),
  async (res, i) => {
    if (res && !res.missing_keys.length) return { ...res, i }
    const missing = res ? res.missing_keys : ['(whole file: first attempt failed)']
    const fix = await agent(fillPrompt(i, missing), on({ label: `fill ${i}`, phase: 'Fill gaps', schema: RESULT }))
    if (!fix) return { title: res ? res.title : `group ${i}`, file: res ? res.file : '', missing_keys: missing, sources: res ? res.sources : [], i }
    return { ...fix, sources: [...(res ? res.sources : []), ...fix.sources], i }
  },
)
const failed = indices.filter(i => !results[i])
const incomplete = results.filter(Boolean).filter(r => r.missing_keys.length).map(r => ({ i: r.i, title: r.title, missing: r.missing_keys }))
log(`${results.filter(Boolean).length}/${indices.length} groups written; ${incomplete.length} still missing keys; ${failed.length} failed`)
return { failed, incomplete, files: results.filter(Boolean).map(r => ({ i: r.i, file: r.file, sources: r.sources.length })) }
