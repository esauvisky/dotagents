#!/usr/bin/env bash
set -euo pipefail

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
agents="$HOME/.agents"
if [[ ! -e "$agents" && ! -L "$agents" ]]; then
  ln -sT "$repo" "$agents"
fi

top=$(git -C "$agents" rev-parse --show-toplevel)
if [[ "$top" != "$(readlink -f "$agents")" ]]; then
  echo "install: $agents must be the dotagents checkout" >&2
  exit 1
fi

link() {
  local src=$1 dst=$2
  if [[ -L "$dst" && "$(readlink -f "$dst")" == "$(readlink -f "$src")" ]]; then
    return 0
  fi
  ln -sT "$src" "$dst"
}

mkdir -p "$HOME/.claude/skills" "$HOME/.local/bin"

link "$agents/AGENTS.md" "$HOME/.claude/CLAUDE.md"
link "$agents/hooks" "$HOME/.claude/hooks"
link "$agents/commands" "$HOME/.claude/commands"
link "$agents/bin/cfind" "$HOME/.local/bin/cfind"
for d in "$agents/skills"/*/; do
  [[ -f "${d}SKILL.md" ]] || continue
  s=$(basename "$d")
  link "$agents/skills/$s" "$HOME/.claude/skills/$s"
done

secrets="$agents/claude/secrets.env"
if [[ ! -f "$secrets" ]]; then
  echo "install: copy claude/secrets.env.example to claude/secrets.env and fill in the proxy URL and token" >&2
  exit 1
fi
set -a
# shellcheck source=/dev/null
. "$secrets"
set +a
: "${ANTHROPIC_BASE_URL:?install: ANTHROPIC_BASE_URL is empty in claude/secrets.env}"
: "${ANTHROPIC_AUTH_TOKEN:?install: ANTHROPIC_AUTH_TOKEN is empty in claude/secrets.env}"

# Empty read-only files keep Claude Code from storing credentials or downloading remote
# settings and policy. A non-empty one holds real data, so it is never truncated here.
while IFS= read -r rel; do
  f="$HOME/$rel"
  if [[ -s "$f" ]]; then
    echo "install: $f is not empty; move it away, then rerun" >&2
    exit 1
  fi
  [[ -e "$f" ]] || : > "$f"
  chmod 444 "$f"
done < "$agents/claude/locked-files"

# Claude Code reads ~/.claude/.config.json when it holds data and ~/.claude.json is absent;
# otherwise ~/.claude.json. The flag cache is replaced whole so no stale flag goes live.
global="$HOME/.claude.json"
if [[ ! -e "$global" && -s "$HOME/.claude/.config.json" ]]; then
  global="$HOME/.claude/.config.json"
fi
[[ -f "$global" ]] || echo '{}' > "$global"
tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/config.json" \
  '. * $shared[0] | .cachedGrowthBookFeatures = $shared[0].cachedGrowthBookFeatures' \
  "$global" > "$tmp"
chmod --reference="$global" "$tmp"
mv "$tmp" "$global"

link "$agents/claude/keybindings.json" "$HOME/.claude/keybindings.json"
mkdir -p "$HOME/.config/environment.d"
link "$agents/claude/environment.conf" "$HOME/.config/environment.d/claude-code.conf"
source_line='. "$HOME/.agents/claude/shell.sh"'
grep -qxF "$source_line" "$HOME/.bashrc" || printf '\n%s\n' "$source_line" >> "$HOME/.bashrc"

settings="$HOME/.claude/settings.json"
[[ -f "$settings" ]] || echo '{}' > "$settings"
tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/settings.json" \
  --arg url "$ANTHROPIC_BASE_URL" --arg token "$ANTHROPIC_AUTH_TOKEN" \
  '. * $shared[0] | .env.ANTHROPIC_BASE_URL = $url | .env.ANTHROPIC_AUTH_TOKEN = $token' \
  "$settings" > "$tmp"
chmod 600 "$tmp"
mv "$tmp" "$settings"
tmp=$(mktemp)
jq --arg home "$HOME" '
  def ensure_hook($event; $cmd):
    .hooks[$event] = ((.hooks[$event] // []) |
      if any(.[]; .hooks[]?.command == $cmd) then .
      else . + [{"hooks": [{"type": "command", "command": $cmd}]}]
      end);
  ensure_hook("Stop"; "\($home)/.claude/hooks/stop-verify.sh")
  | ensure_hook("Stop"; "\($home)/.claude/hooks/auto-title.sh")
  | ensure_hook("UserPromptSubmit"; "\($home)/.claude/hooks/split-session.sh")
' "$settings" > "$tmp"
chmod 600 "$tmp"
mv "$tmp" "$settings"

for h in .iflow .qwen .augment .openhands .openclaw .qoder .config/goose; do
  if [[ -d "$HOME/$h" ]]; then
    link "$agents/skills" "$HOME/$h/skills"
  fi
done

if [[ -d "$HOME/.codex" ]]; then
  link "$agents/AGENTS.md" "$HOME/.codex/AGENTS.md"
fi
if [[ -d "$HOME/.config/opencode" ]]; then
  link "$agents/AGENTS.md" "$HOME/.config/opencode/AGENTS.md"
  link "$agents/commands" "$HOME/.config/opencode/commands"
  link "$agents/skills" "$HOME/.config/opencode/skills"
fi
