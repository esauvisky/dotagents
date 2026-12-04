#!/usr/bin/env bash
set -euo pipefail

if [[ -t 2 && -z ${NO_COLOR:-} ]]; then
  bold=$'\e[1m' dim=$'\e[2m' cyan=$'\e[36m' yellow=$'\e[33m' green=$'\e[32m' reset=$'\e[0m'
else
  bold='' dim='' cyan='' yellow='' green='' reset=''
fi

repo=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
agents="$HOME/.agents"
backed_up=0
backup="$HOME/.dotagents-backup/$(date +%Y%m%d-%H%M%S)"

title() { printf '\n%s%s%s\n' "$bold$cyan" "$*" "$reset" >&2; }
say()   { printf '  %s\n' "$*" >&2; }
warn()  { printf '%s%s%s\n' "$yellow" "$*" "$reset" >&2; }
act()   { printf '%s%s%s\n' "$green" "$*" "$reset" >&2; }

# Reads one answer from stdin. EOF takes the default so piped and unattended runs do not hang.
confirm() { # confirm <question> <y|n default>
  local question=$1 default=$2 reply hint
  if [[ $default == y ]]; then hint='Y/n'; else hint='y/N'; fi
  while true; do
    printf '%s%s%s %s[%s]%s ' "$bold" "$question" "$reset" "$dim" "$hint" "$reset" >&2
    read -r reply || reply=''
    reply=${reply:-$default}
    case "$reply" in
      y|Y|yes) return 0 ;;
      n|N|no) return 1 ;;
      *) warn "answer y or n" ;;
    esac
  done
}

retire() { # retire <path under $HOME>: moves it into the backup tree
  local dst="$backup/${1#"$HOME"/}"
  mkdir -p -m 700 "$backup"
  mkdir -p "$(dirname "$dst")"
  mv -- "$1" "$dst"
  backed_up=1
}

keep() { # keep <path under $HOME>: copies it into the backup tree before it is rewritten
  local dst="$backup/${1#"$HOME"/}"
  mkdir -p -m 700 "$backup"
  mkdir -p "$(dirname "$dst")"
  cp -a -- "$1" "$dst"
  backed_up=1
}

commit_json() { # commit_json <target> <tmp>: swaps in the merged file, backing up the target only if it changes
  if cmp -s "$1" "$2"; then
    rm -f -- "$2"
    return 0
  fi
  keep "$1"
  chmod --reference="$1" "$2"
  mv -- "$2" "$1"
  act "updated $1"
}

is_linked() { [[ -L $2 && $(readlink -f -- "$2") == "$(readlink -f -- "$1")" ]]; }

conflicts() { # conflicts <src|dst>...: prints destinations holding something other than the wanted link
  local pair
  for pair in "$@"; do
    if is_linked "${pair%%|*}" "${pair#*|}"; then continue; fi
    if [[ -e ${pair#*|} || -L ${pair#*|} ]]; then printf '%s\n' "${pair#*|}"; fi
  done
}

decide_group() { # decide_group <title> <src|dst>...: prints y if the group's conflicts may be replaced, else n
  local heading=$1 path
  shift
  local -a found
  mapfile -t found < <(conflicts "$@")
  if (( ${#found[@]} == 0 )); then
    printf n
    return 0
  fi
  title "$heading"
  for path in "${found[@]}"; do say "$path"; done
  if confirm "Replace them with links? Originals move to $HOME/.dotagents-backup." n; then
    printf y
  else
    printf n
  fi
}

apply_link() { # apply_link <src|dst> <y|n approved>
  local src=${1%%|*} dst=${1#*|}
  if is_linked "$src" "$dst"; then return 0; fi
  if [[ -e $dst || -L $dst ]]; then
    if [[ $2 != y ]]; then
      warn "kept $dst"
      return 0
    fi
    retire "$dst"
  fi
  mkdir -p "$(dirname "$dst")"
  ln -sT "$src" "$dst"
  act "linked $dst"
}

collide() { # collide <local json> <shared json>: shared keys whose local value differs (flag cache excluded, it always comes from the repo)
  jq -r --slurpfile shared "$2" '. as $local
    | [$shared[0] | keys[] | . as $k | select($k != "cachedGrowthBookFeatures") | select($local | has($k)) | select($local[$k] != $shared[0][$k])]
    | join(", ")' "$1"
}

if [[ ! -e $agents && ! -L $agents ]]; then
  ln -sT "$repo" "$agents"
fi

top=$(git -C "$agents" rev-parse --show-toplevel)
if [[ $top != "$(readlink -f "$agents")" ]]; then
  title "$agents is not the dotagents checkout"
  if ! confirm "Replace it with a link to $repo? The old directory moves to backup." n; then
    warn "install: $agents must be the dotagents checkout"
    exit 1
  fi
  retire "$agents"
  ln -sT "$repo" "$agents"
fi

# Proxy credentials are optional: only needed when the shared settings point Claude Code at
# an alternate ANTHROPIC_BASE_URL. The token stays out of the repo; it lands in settings.json (mode 600).
secrets="$agents/claude/secrets.env"
url=''
token=''
if [[ -f $secrets ]]; then
  set -a
  # shellcheck source=/dev/null
  . "$secrets"
  set +a
  : "${ANTHROPIC_BASE_URL:?install: ANTHROPIC_BASE_URL is empty in claude/secrets.env}"
  : "${ANTHROPIC_AUTH_TOKEN:?install: ANTHROPIC_AUTH_TOKEN is empty in claude/secrets.env}"
  url=$ANTHROPIC_BASE_URL
  token=$ANTHROPIC_AUTH_TOKEN
fi

# Fork hook launcher: the first terminal found. The hook gets it as an argument at registration.
launcher=''
if command -v gnome-terminal >/dev/null; then
  launcher=gnome-terminal
elif command -v kitty >/dev/null; then
  launcher=kitty
elif command -v wezterm >/dev/null; then
  launcher=wezterm
elif command -v alacritty >/dev/null; then
  launcher=alacritty
elif [[ $(uname -s) == Darwin ]]; then
  launcher=macos
fi

instr_links=(
  "$agents/AGENTS.md|$HOME/.claude/CLAUDE.md"
  "$agents/claude/keybindings.json|$HOME/.claude/keybindings.json"
  "$agents/claude/environment.conf|$HOME/.config/environment.d/claude-code.conf"
  "$agents/bin/cfind|$HOME/.local/bin/cfind"
)
dir_links=(
  "$agents/hooks|$HOME/.claude/hooks"
  "$agents/commands|$HOME/.claude/commands"
)
for d in "$agents/skills"/*/; do
  [[ -f ${d}SKILL.md ]] || continue
  s=$(basename "$d")
  dir_links+=("$agents/skills/$s|$HOME/.claude/skills/$s")
done
if [[ -d $HOME/.codex ]]; then
  instr_links+=("$agents/AGENTS.md|$HOME/.codex/AGENTS.md")
fi
if [[ -d $HOME/.config/opencode ]]; then
  instr_links+=("$agents/AGENTS.md|$HOME/.config/opencode/AGENTS.md")
  dir_links+=("$agents/commands|$HOME/.config/opencode/commands" "$agents/skills|$HOME/.config/opencode/skills")
fi
for h in .iflow .qwen .augment .openhands .openclaw .qoder .config/goose; do
  if [[ -d $HOME/$h ]]; then
    dir_links+=("$agents/skills|$HOME/$h/skills")
  fi
done

mkdir -p "$HOME/.claude"
mapfile -t locked < "$agents/claude/locked-files"
data=()
for rel in "${locked[@]}"; do
  if [[ -s $HOME/$rel ]]; then data+=("$HOME/$rel"); fi
done

global="$HOME/.claude.json"
if [[ ! -e $global && -s $HOME/.claude/.config.json ]]; then
  global="$HOME/.claude/.config.json"
fi
[[ -f $global ]] || echo '{}' > "$global"
settings="$HOME/.claude/settings.json"
[[ -f $settings ]] || echo '{}' > "$settings"

# Every question is asked here, before anything changes on disk.
instr_ok=$(decide_group "Instruction and config files" "${instr_links[@]}")
dirs_ok=$(decide_group "Directories and skill links" "${dir_links[@]}")

locked_ok=n
if (( ${#data[@]} )); then
  title "Credential and state files that hold data"
  warn "  These hold OAuth tokens and cached remote settings. Replacing moves them to the backup and leaves an empty read-only file."
  for f in "${data[@]}"; do say "$f"; done
  if confirm "Replace them?" n; then locked_ok=y; fi
fi

cfg_hits=$(collide "$global" "$agents/claude/config.json")
set_hits=$(collide "$settings" "$agents/claude/settings.json")
merge_mode=ignore
if [[ -n $cfg_hits || -n $set_hits ]]; then
  title "Shared values that differ from your local config"
  if [[ -n $set_hits ]]; then say "settings.json: $set_hits"; fi
  if [[ -n $cfg_hits ]]; then say "$global: $cfg_hits"; fi
  if confirm "Replace these local values with the shared ones? (no keeps yours)" n; then merge_mode=replace; fi
fi

# Apply.
for pair in "${instr_links[@]}"; do apply_link "$pair" "$instr_ok"; done
for pair in "${dir_links[@]}"; do apply_link "$pair" "$dirs_ok"; done

for rel in "${locked[@]}"; do
  f="$HOME/$rel"
  if [[ -s $f ]]; then
    if [[ $locked_ok != y ]]; then
      warn "kept $f"
      continue
    fi
    retire "$f"
  fi
  [[ -e $f ]] || : > "$f"
  chmod 444 "$f"
done

tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/config.json" --arg mode "$merge_mode" '
  . as $local
  | (if $mode == "replace" then ($local * $shared[0])
     else ($shared[0] | with_entries(select(.key as $k | $local | has($k) | not))) * $local
     end)
  | .cachedGrowthBookFeatures = $shared[0].cachedGrowthBookFeatures
' "$global" > "$tmp"
commit_json "$global" "$tmp"

touch "$HOME/.bashrc"
grep -qxF '. "$HOME/.agents/claude/shell.sh"' "$HOME/.bashrc" \
  || printf '\n%s\n' '. "$HOME/.agents/claude/shell.sh"' >> "$HOME/.bashrc"

tmp=$(mktemp)
jq --slurpfile shared "$agents/claude/settings.json" --arg mode "$merge_mode" \
  --arg url "$url" --arg token "$token" --arg home "$HOME" --arg launcher "$launcher" '
  def entry($c): {hooks: [{type: "command", command: $c}]};
  def without($name): map(select(any(.hooks[]?; (.command // "") | contains($name)) | not));
  . as $local
  | (if $mode == "replace" then ($local * $shared[0])
     else ($shared[0] | with_entries(select(.key as $k | $local | has($k) | not))) * $local
     end)
  | .env += (if $url == "" then {} else {ANTHROPIC_BASE_URL: $url} end)
  | .env += (if $token == "" then {} else {ANTHROPIC_AUTH_TOKEN: $token} end)
  | .hooks.Stop = ((.hooks.Stop // []) | without("stop-verify.sh")
      + [entry($home + "/.claude/hooks/stop-verify.sh")])
  | .hooks.UserPromptSubmit = ((.hooks.UserPromptSubmit // []) | without("split-session.sh")
      + (if $launcher == "" then [] else [entry($home + "/.claude/hooks/split-session.sh " + $launcher)] end))
' "$settings" > "$tmp"
commit_json "$settings" "$tmp"

title "Done"
if [[ -z $launcher ]]; then
  warn "No terminal launcher found: the % fork hook is not registered."
fi
if (( backed_up )); then
  warn "Backups: $backup (mode 700; includes any credentials that were replaced)"
fi
