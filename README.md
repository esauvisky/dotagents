# dotagents

My global agent configuration: one `AGENTS.md` with instructions, skills, slash commands, hooks, and a terminal helper. Built for Claude Code. The layout follows the `~/.agents` convention so other harnesses can reuse the same files.

## Layout

| Path | What it is |
|---|---|
| `AGENTS.md` | Global instructions. Linked as `~/.claude/CLAUDE.md`. |
| `bin/cfind` | Terminal command that finds an earlier session by description and resumes it. |
| `commands/deploy.md` | `/deploy`: bump version, commit, push, watch the pipeline. |
| `commands/release-note.md` | `/release-note`: draft a release announcement from commits and Discord exports. |
| `hooks/stop-verify.sh` | Stop: reminds you when the repo's `## Checks` command never ran in the session. |
| `hooks/split-session.sh` | UserPromptSubmit: a message starting with `%` forks the session into a new terminal. `%<text>` sends `<text>` to the fork wrapped in a note that it is a fork and must not collide with the original; `%/command` runs the command verbatim. |
| `skills/compress-commits` | Rewrites local, unpushed commits into a few clean feature commits. |
| `skills/humanizer` | Strips AI writing patterns and stock phrasing from prose. |
| `skills/local-first-device` | Researches a new smart device, ranks the most local ways to integrate it with the home server (HA, Z2M, ESPHome, pihole, MikroTik), and implements the chosen one. Home-infra facts live in a gitignored `references/home-infra.local.md`. |
| `claude/settings.json` | Shared Claude Code settings: proxy-ready env, side requests switched off, permissions, plugins. Merged into `~/.claude/settings.json`. |
| `claude/config.json` | Shared global-config keys (MCP servers, UI preferences, the local flag cache). Merged into the file Claude Code reads (`~/.claude.json` or `~/.claude/.config.json`). |
| `claude/keybindings.json` | Linked as `~/.claude/keybindings.json`. |
| `claude/locked-files` | Paths kept as empty read-only files so Claude Code cannot store OAuth credentials or download remote settings and policy. |
| `claude/shell.sh`, `claude/environment.conf` | Launch environment Claude Code ignores in `settings.json`: sourced from `~/.bashrc` and linked into `~/.config/environment.d/`. |
| `claude/secrets.env.example` | Template for the gitignored `claude/secrets.env` (proxy URL and token). |
| `skills/learn` | `/learn`: scans the session, proposes skills, commands, hooks, or AGENTS.md entries, and builds the ones you pick. |

## Commands

### `cfind "<description>"`

Asks a model to pick from the 50 most recently modified sessions across all projects. It shows up to three matches. Type a number to `cd` into that session's directory and resume it.

Requires `claude` and `jq` on `PATH`.

### `%` prefix (hook)

- `%` forks the current session into a new terminal window, opened with the launcher `install.sh` detected (`gnome-terminal`, `kitty`, `wezterm`, `alacritty`, or Terminal.app on macOS).
- `%do this and that` forks the session and sends `do this and that`, wrapped in a note naming the parent session and telling the fork to drop the parent's task, avoid colliding with it, and message it when done.
- `%/learn` forks the session and runs `/learn` there.

The original message is blocked, so it never reaches the model in the current session.

Requires `jq` and one of the launchers above. The hook is registered with the launcher as its argument, so `hooks/split-session.sh` opens windows with that launcher only.

### `/deploy`, `/release-note`

Project-specific. They assume a git repo with a deploy pipeline, and `/release-note` assumes optional Discord exports. Adapt them before use.

## Restore on a new machine

```
git clone git@github.com:esauvisky/dotagents.git ~/.agents
~/.agents/install.sh
```

`install.sh` creates the symlinks listed below, merges `claude/settings.json` into `~/.claude/settings.json`, merges `claude/config.json` into Claude Code's global config, creates the empty read-only files from `claude/locked-files`, and registers the hooks. Rerun it after pulling.

Every question is asked before anything changes, in four groups, each defaulting to no (`y/N`):

1. Instruction and config files (`CLAUDE.md`, keybindings, `environment.conf`, `cfind`) that already exist as real files.
2. Directories and skill links (`hooks/`, `commands/`, `skills/*`, other harness skill dirs) that already exist.
3. Credential and state files that hold data (`.credentials.json` and similar). Replacing them is the riskiest choice, so this is asked on its own.
4. Shared settings whose values differ from your local ones. Only keys whose values differ are listed. Yes replaces them with the shared values; no keeps yours and adds only keys you lack.

Whenever a question replaces something, the original moves to `~/.dotagents-backup/<timestamp>/` (mode 700) before the change, and config files are copied there only when their content changes. Answering no keeps the local file, so the question comes back on the next run until you answer yes. Output is colored unless stdout is not a terminal or `NO_COLOR` is set.

Proxy credentials are optional. If `claude/secrets.env` exists, `install.sh` merges its `ANTHROPIC_BASE_URL` and `ANTHROPIC_AUTH_TOKEN` into `~/.claude/settings.json`; without it, the shared settings are used as-is. `claude/secrets.env` is gitignored, and the token never enters the repo: it only lands in `~/.claude/settings.json` (mode 600). Start a new shell or log in again after the first install so `claude/shell.sh` and `environment.conf` reach Claude Code.

The fork hook (`%`) registers only when a terminal launcher is found: `gnome-terminal`, `kitty`, `wezterm`, `alacritty`, or macOS Terminal. Without one, the Stop hook registers and the fork hook is skipped with a message.

## Symlinks created by `install.sh`

- `~/.agents` → repo root (when cloned elsewhere, e.g. `~/Coding/dotagents`)
- `~/.claude/CLAUDE.md` → `AGENTS.md`
- `~/.claude/hooks` → `hooks/`
- `~/.claude/commands` → `commands/`
- `~/.claude/skills/<name>` → `skills/<name>` for each skill in `skills/`
- `~/.local/bin/cfind` → `bin/cfind`
- `~/.codex/AGENTS.md` → `AGENTS.md` (when `~/.codex` exists)
- `~/.claude/keybindings.json` → `claude/keybindings.json`
- `~/.config/environment.d/claude-code.conf` → `claude/environment.conf`
- `~/.config/opencode/{AGENTS.md,commands,skills}` → `AGENTS.md`, `commands/`, `skills/` (when `~/.config/opencode` exists)
- `~/.<harness>/skills` → `~/.agents/skills` for each other harness that is installed (`.iflow`, `.qwen`, `.augment`, `.openhands`, `.openclaw`, `.qoder`, `.config/goose`)

Other harnesses see everything in `~/.agents/skills`, including skills installed there from third-party sources.

## Hook registration

`install.sh` merges these entries into `~/.claude/settings.json`:

```json
{
  "hooks": {
    "Stop": [
      {"hooks": [{"type": "command", "command": "$HOME/.claude/hooks/stop-verify.sh"}]}
    ],
    "UserPromptSubmit": [
      {"hooks": [{"type": "command", "command": "$HOME/.claude/hooks/split-session.sh gnome-terminal"}]}
    ]
  }
}
```

## Dependencies

- `claude` (Claude Code CLI)
- `jq`
- `git`
- One terminal launcher for `%`: `gnome-terminal`, `kitty`, `wezterm`, `alacritty`, or macOS Terminal
- `gio` (for trashing files instead of deleting them)

## Not included

- **Third-party skills**, including `prelude`. Install them from their upstream repositories.
- **Skills with personal paths or third-party code:** `re-android`, `reverse-engineer-anything`, `playstore`, `huashu-design`.
- **Credentials and per-machine state:** `settings.json`, OAuth and credential files, session and transcript history, eval workspaces.
