#!/usr/bin/env bash
# PreToolUse (Bash): bloqueia comando que usa as credenciais de produção ou envia código para a main.
cmd=$(jq -r '.tool_input.command // ""')

if grep -q '\.env\.prod' <<<"$cmd"; then
  echo "Bloqueado: .env.prod guarda as credenciais de produção. Use o banco de dev do .env." >&2
  exit 2
fi

if grep -qE '\bgit\b.*\bpush\b' <<<"$cmd"; then
  branch=$(git -C "${CLAUDE_PROJECT_DIR:-.}" branch --show-current 2>/dev/null)
  if grep -qE '\bmain\b' <<<"$cmd" || [ "$branch" = "main" ]; then
    echo "Bloqueado: a main é produção e só recebe merge pela Larissa. Trabalhe numa branch criada da develop." >&2
    exit 2
  fi
fi
