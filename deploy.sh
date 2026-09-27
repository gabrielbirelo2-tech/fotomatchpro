#!/usr/bin/env sh
set -eu

APP_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$APP_DIR"

if [ "${DEPLOY_SKIP_PULL:-0}" != "1" ]; then
  if [ -f /root/.ssh/fotomatchpro_github ]; then
    export GIT_SSH_COMMAND="${GIT_SSH_COMMAND:-ssh -i /root/.ssh/fotomatchpro_github -o IdentitiesOnly=yes}"
  fi
  git pull --ff-only
fi

docker compose up -d --build

container_id=$(docker compose ps -q fotomatch)
if [ -z "$container_id" ]; then
  echo "Erro: o serviço fotomatch não criou um container." >&2
  exit 1
fi

health_status=""
attempt=1
while [ "$attempt" -le 30 ]; do
  health_status=$(docker inspect --format "{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}" "$container_id" 2>/dev/null || true)

  case "$health_status" in
    healthy)
      docker compose ps
      echo "Deploy concluído: container saudável."
      exit 0
      ;;
    unhealthy)
      echo "Erro: o container ficou unhealthy." >&2
      docker compose logs --tail 80 fotomatch >&2 || true
      exit 1
      ;;
    no-healthcheck)
      echo "Aviso: container sem healthcheck configurado."
      docker compose ps
      exit 0
      ;;
  esac

  sleep 2
  attempt=$((attempt + 1))
done

echo "Erro: timeout aguardando o healthcheck do container (último estado: $health_status)." >&2
docker compose ps >&2 || true
docker compose logs --tail 80 fotomatch >&2 || true
exit 1
