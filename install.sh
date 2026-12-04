#!/usr/bin/env bash
set -euo pipefail

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
agents="$HOME/.agents"

ask() {
  local q=$1 default=$2 reply
  while true; do
    printf '%s [replace/ignore] (%s): ' "$q" "$default" >&2
    read -r reply || reply=$default
    reply=${reply:-$default}
    case "$reply" in
      replace|r) printf 'replace'; return 0 ;;
      ignore|i) printf 'ignore'; return 0 ;;
      *) printf 'install: answer replace or ignore\n' >&2 ;;
    esac
  done
}

remove() {
  local dst=$1
  if command -v gio >/dev/null; then
    gio trash "$dst"
  else
    rm -rf "$dst"
  fi
}

if [[ ! -e "$agents" && ! -L "$agents" ]]; then
  ln -sT "$repo" "$agents"
fi

top=$(git -C "$agents" rev-parse --show-toplevel)
if [[ "$top" != "$(readlink -f "$agents")" ]]; then
  case "$(ask "install: $agents is not this checkout; replace it?" ignore)" in
    replace) remove "$agents"; ln -sT "$repo" "$agents" ;;
    ignore) echo "install: $agents is not the dotagents checkout" >&2; exit 1 ;;
  esac
fi

link() {
  local src=$1 dst=$2
  if [[ -L "$dst" && "$(readlink -f "$dst")" == "$(readlink -f "$src")" ]]; then
    return 0
  fi
  if [[ -e "$dst" || -L "$dst" ]]; then
    case "$(ask "install: $dst exists; link it to $src?" ignore)" in
      replace) remove "$dst"; ln -sT "$src" "$dst" ;;
      ignore) echo "install: kept $dst" >&2 ;;
    esac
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

# Proxy credentials are optional: only needed when the shared settings point Claude Code at
# an alternate ANTHROPIC_BASE_URL. The token stays out of the repo; it lands in settings.json (mode 600).
settings="$HOME/.claude/settings.json"
secrets="$agents/claude/secrets.env"
url=""
token=""
if [[ -f "$secrets" ]]; then
  set -a
  # shellcheck source=/dev/null
  . "$secrets"
  set +a
  : "${ANTHROPIC_BASE_URL:?install: ANTHROPIC_BASE_URL is empty in claude/secrets.env}"
  : "${ANTHROPIC_AUTH_TOKEN:?install: ANTHROPIC_AUTH_TOKEN is empty in claude/secrets.env}"
  url="$ANTHROPIC_BASE_URL"
  token="$ANTHROPIC_AUTH_TOKEN"
fi

# Empty read-only files keep Claude Code from storing credentials or downloading remote
# settings and policy. A non-empty one holds real data, so it is never truncated without asking.
while IFS= read -r rel; do
  f="$HOME/$rel"
  if [[ -s "$f" ]]; then
    case "$(ask "install: $f holds data; replace it with an empty read-only file?" ignore)" in
      replace) : > "$f"; chmod 444 "$f"; echo "install: emptied $f" >&2 ;;
      ignore) echo "install: kept $f" >&2 ;;
    esac
    continue
  fi
  [[ -e "$f" ]] || : > "$f"
  chmod 444 "$f"
done < "$agents/claude/locked-files"

# Claude Code reads ~/.claude/.config.json when it holds data and ~/.claude.json is absent;
# otherwise ~/.claude.json. The flag cache is replaced whole when shared keys win.
global="$HOME/.claude.json"
if [[ ! -e "$global" && -s "$HOME/.claude/.config.json" ]]; then
  global="$HOME/.claude/.config.json"
fi
[[ -f "$global" ]] || echo '{}' > "$global"
collisions=$(jq --slurpfile shared "$agents/claude/config.json" -r '[keys[] | . as $k | select($shared[0] | has($k))] | join(", ")' "$global")
mode=replace
if [[ -n "$collisions" ]]; then
  mode=$(ask "install: shared config keys collide with $global ($collisions); replace local values?" ignore)
fi
tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/config.json" --arg mode "$mode" '
  . as $local
  | if $mode == "replace" then ($local * $shared[0] | .cachedGrowthBookFeatures = $shared[0].cachedGrowthBookFeatures)
    else ($shared[0] | with_entries(select(.key as $k | $local | has($k) | not))) * $local
    end
' "$global" > "$tmp"
chmod --reference="$global" "$tmp"
mv "$tmp" "$global"

link "$agents/claude/keybindings.json" "$HOME/.claude/keybindings.json"
mkdir -p "$HOME/.config/environment.d"
link "$agents/claude/environment.conf" "$HOME/.config/environment.d/claude-code.conf"
source_line='. "$HOME/.agents/claude/shell.sh"'
grep -qxF "$source_line" "$HOME/.bashrc" || printf '\n%s\n' "$source_line" >> "$HOME/.bashrc"

[[ -f "$settings" ]] || echo '{}' > "$settings"
collisions=$(jq --slurpfile shared "$agents/claude/settings.json" -r '[keys[] | . as $k | select($shared[0] | has($k))] | join(", ")' "$settings")
mode=replace
if [[ -n "$collisions" ]]; then
  mode=$(ask "install: shared settings keys collide with settings.json ($collisions); replace local values?" ignore)
fi
tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/settings.json" --arg url "$url" --arg token "$token" --arg mode "$mode" '
  . as $local
  | if $mode == "replace" then ($local * $shared[0])
    else ($shared[0] | with_entries(select(.key as $k | $local | has($k) | not))) * $local
    end
  | .env += (if $url == "" then {} else {ANTHROPIC_BASE_URL: $url} end)
  | .env += (if $token == "" then {} else {ANTHROPIC_AUTH_TOKEN: $token} end)
' "$settings" > "$tmp"
chmod 600 "$tmp"
mv "$tmp" "$settings"

# Register the fork hook only if a terminal launcher exists. The hook opens a new window;
# GNOME, macOS Terminal/iTerm, kitty, wezterm, and alacritty are supported.
launcher=""
if command -v gnome-terminal >/dev/null; then
  launcher="gnome-terminal"
elif command -v kitty >/dev/null; then
  launcher="kitty"
elif command -v wezterm >/dev/null; then
  launcher="wezterm"
elif command -v alacritty >/dev/null; then
  launcher="alacritty"
elif command -v open >/dev/null && [[ "$(uname -s)" == Darwin ]]; then
  launcher="macos"
fi
tmp=$(mktemp)
jq --arg home "$HOME" --arg launcher "$launcher" '
  .hooks.Stop = ((.hooks.Stop // []) |
    if any(.[]; .hooks[]?.command == "\($home)/.claude/hooks/stop-verify.sh") then .
    else . + [{"hooks": [{"type": "command", "command": "\($home)/.claude/hooks/stop-verify.sh"}]}] end)
  | if $launcher != "" then
      .hooks.UserPromptSubmit = ((.hooks.UserPromptSubmit // []) |
        if any(.[]; .hooks[]?.command == "\($home)/.claude/hooks/split-session.sh") then .
        else . + [{"hooks": [{"type": "command", "command": "\($home)/.claude/hooks/split-session.sh"}]}] end)
    else . end
' "$settings" > "$tmp"
chmod 600 "$tmp"
mv "$tmp" "$settings"
if [[ -z "$launcher" ]]; then
  echo "install: no terminal launcher found; % fork hook not registered (install gnome-terminal, kitty, wezterm, or alacritty)" >&2
fi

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
