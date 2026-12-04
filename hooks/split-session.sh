#!/usr/bin/env bash
set -euo pipefail

launcher=${1:?usage: split-session.sh <gnome-terminal|kitty|wezterm|alacritty|macos>}

input=$(cat)
prompt=$(jq -r '.prompt' <<<"$input")

if [[ "$prompt" != %* ]]; then
  exit 0
fi

session_id=$(jq -r '.session_id' <<<"$input")
cwd=$(jq -r '.cwd' <<<"$input")
transcript=$(jq -r '.transcript_path' <<<"$input")
rest=$(sed 's/^[[:space:]]*//' <<<"${prompt:1}")

title=$(jq -rs 'map(select(.type=="user" and (.isMeta|not) and (.message.content|type=="string") and (.message.content|startswith("<")|not)))[0].message.content' "$transcript")
if [[ -z "$title" || "$title" == "null" ]]; then
  echo "split-session: no first prompt found in $transcript" >&2
  exit 1
fi
if (( ${#title} > 64 )); then
  title="${title:0:64}..."
fi

if [[ -n "$rest" ]]; then
  name="⎇ $title [$rest]"
else
  name="⎇ $title"
fi

printf -v cmd 'claude --resume %q --fork-session --name %q' "$session_id" "$name"
if [[ "$rest" == /* ]]; then
  printf -v cmd '%s %q' "$cmd" "$rest"
  reason="Forked session opened with command."
elif [[ -n "$rest" ]]; then
  fork_prompt="You are a fork of session $session_id. Ignore the task that session was working on unless the prompt below says otherwise, and respond to this prompt instead:

$rest

The original session may still be running in the same working directory. Do not collide with it: leave files it is editing alone, and do not revert, stash, or commit its changes. When you finish, if your work touches anything it could notice, message that session that you completed parallel work and what changed, so it does not get confused."
  printf -v cmd '%s %q' "$cmd" "$fork_prompt"
  reason="Forked session opened with prompt."
else
  reason="Forked session opened in a new terminal."
fi

script="export CLAUDE_CODE_FORCE_SESSION_PERSISTENCE=1; unset CLAUDE_CODE_CHILD_SESSION; $cmd; exec bash"

case "$launcher" in
  gnome-terminal) gnome-terminal --working-directory="$cwd" -- bash -c "$script" ;;
  kitty) kitty --directory "$cwd" bash -c "$script" >/dev/null 2>&1 & ;;
  wezterm) wezterm start --cwd "$cwd" -- bash -c "$script" >/dev/null 2>&1 & ;;
  alacritty) alacritty --working-directory "$cwd" -e bash -c "$script" >/dev/null 2>&1 & ;;
  macos)
    command_file="$(mktemp "${TMPDIR:-/tmp}/split-session.XXXXXX").command"
    printf '#!/usr/bin/env bash\ncd %q || exit 1\n%s\n' "$cwd" "$script" > "$command_file"
    chmod +x "$command_file"
    open -a Terminal "$command_file" ;;
  *) echo "split-session: unknown launcher '$launcher'" >&2; exit 1 ;;
esac

jq -n --arg reason "$reason" '{decision: "block", reason: $reason}'
