#!/usr/bin/env bash
# PreToolUse (Bash): bloqueia comando que usa as credenciais de produção ou envia código para a main.
# Sem jq o hook não consegue ler o comando: bloqueia em vez de liberar tudo.
cmd=$(jq -r '.tool_input.command // ""') || { echo "Bloqueado: o hook precisa do jq instalado para conferir o comando." >&2; exit 2; }

if grep -q '\.env\.prod' <<<"$cmd"; then
  echo "Bloqueado: .env.prod guarda as credenciais de produção. Use o banco de dev do .env." >&2
  exit 2
fi

if grep -qE '\bgit\b.*\bpush\b' <<<"$cmd"; then
  branch=$(git -C "${CLAUDE_PROJECT_DIR:-.}" branch --show-current 2>/dev/null)
  # --all e --mirror enviam a main local mesmo sem citá-la.
  if grep -qE '\bmain\b|--all\b|--mirror\b' <<<"$cmd" || [ "$branch" = "main" ]; then
    echo "Bloqueado: a main é produção e só recebe merge pela Larissa. Trabalhe numa branch criada da develop." >&2
    exit 2
  fi
fi
