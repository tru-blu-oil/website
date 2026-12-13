#!/bin/sh
# One-step Directus setup for a fresh clone: create .env if missing, start Directus,
# create the tables from snapshot.yaml, then load the committed content and files.
set -e
cd "$(dirname "$0")/.."

# Never overwrite an existing database: it may hold edits that haven't been pulled.
if [ -f database/data.db ]; then
  echo "Directus already has a database (packages/cms/database). Nothing changed."
  echo "To reload it from git, run 'pnpm cms:pull' first if it has edits you want, then 'pnpm cms:push'."
  exit 1
fi

if [ ! -f .env ]; then
  password=$(openssl rand -base64 18 | tr -d '/+=')
  sed -e "s#^SECRET=.*#SECRET=$(openssl rand -hex 32)#" -e "s#^ADMIN_PASSWORD=.*#ADMIN_PASSWORD=$password#" \
    .env.example > .env
  echo "Created packages/cms/.env. Directus login: $(grep '^ADMIN_EMAIL=' .env | cut -d= -f2) / $password"
fi

wait_for_directus() {
  printf 'Waiting for Directus'
  tries=0
  until curl -sf http://localhost:8055/server/ping > /dev/null; do
    tries=$((tries + 1))
    [ "$tries" -gt 90 ] && {
      echo
      echo "Directus didn't start; see 'docker compose logs' in packages/cms."
      exit 1
    }
    printf .
    sleep 2
  done
  echo
}

docker compose up -d
wait_for_directus
docker compose exec -T directus node cli.js schema apply --yes /directus/snapshot.yaml
# The running server caches the schema, so restart it to see the new tables.
docker compose restart directus
wait_for_directus
pnpm --filter sync run push
echo "Done: Directus is at http://localhost:8055"
