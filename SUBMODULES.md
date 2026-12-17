# Stack source submodules

`services/` holds full-history source checkouts of the stack components. Each
module URL points at its `HYPER12755/supabase-*` fork; the original upstream is
shown in parentheses in the inventory. Modules track the branches listed below
and are not pinned to commits, tags, or releases. Pulling advances every module
to the latest remote branch tip. Every module is a full clone with its complete
branch and tag history; there is no shallow boundary.

Git records the checked-out commit in the parent index as a gitlink (the pointer
that makes the directory a submodule). Treat that value as working-tree state,
not a pin: the pull commands below always move modules to the latest remote
commit.

Verify full history at any time:

```sh
git submodule foreach 'git rev-parse --is-shallow-repository'
```

These submodules are **source references, not build inputs**. The running stack
pulls the images listed below; changing a file under `services/` does not change
a container until a local image is built and the compose service is overridden.
No build wiring is included yet.

## Inventory

| Path | Fork (upstream) | Branch | Compose service | Deployed image |
| --- | --- | --- | --- | --- |
| `services/auth` | `HYPER12755/supabase-auth` (`supabase/auth`) | `master` | `auth` | `supabase/gotrue:v2.199.0` |
| `services/realtime` | `HYPER12755/supabase-realtime` (`supabase/realtime`) | `main` | `realtime` | `supabase/realtime:v2.177.1` |
| `services/storage` | `HYPER12755/supabase-storage` (`supabase/storage`) | `master` | `storage` | `supabase/storage-api:v1.98.7` |
| `services/postgres` | `HYPER12755/supabase-postgres` (`supabase/postgres`) | `develop` | `db` | `supabase/postgres:17.6.1.136` |
| `services/postgres-meta` | `HYPER12755/supabase-postgres-meta` (`supabase/postgres-meta`) | `master` | `meta` | `supabase/postgres-meta:v0.100.1` |
| `services/edge-runtime` | `HYPER12755/supabase-edge-runtime` (`supabase/edge-runtime`) | `main` | `functions` | `supabase/edge-runtime:v1.79.2` |
| `services/supavisor` | `HYPER12755/supabase-supavisor` (`supabase/supavisor`) | `main` | `supavisor` | `supabase/supavisor:2.10.2` |
| `services/logflare` | `HYPER12755/supabase-logflare` (`Logflare/logflare`) | `main` | `analytics` | `supabase/logflare:1.56.0` |
| `services/postgrest` | `HYPER12755/supabase-postgrest` (`PostgREST/postgrest`) | `main` | `rest` | `postgrest/postgrest:v14.18` |
| `services/centrifugo` | `HYPER12755/supabase-centrifugo` (`centrifugal/centrifugo`) | `master` | `centrifugo` | `centrifugo/centrifugo:v6.10.6` |
| `services/envoy` | `HYPER12755/supabase-envoy` (`envoyproxy/envoy`) | `main` | `api-gw` | `envoyproxy/envoy:v1.39.6` |
| `services/vector` | `HYPER12755/supabase-vector` (`vectordotdev/vector`) | `master` | `vector` | `timberio/vector:0.62.0-alpine` |
| `services/imgproxy` | `HYPER12755/supabase-imgproxy` (`imgproxy/imgproxy`) | `master` | `imgproxy` | `ghcr.io/imgproxy/imgproxy:v4.0.25` |
| `services/redis` | `HYPER12755/supabase-redis` (`redis/redis`) | `unstable` | `redis` | `redis:7.4.2-alpine` |
| `services/rustfs` | `HYPER12755/supabase-rustfs` (`rustfs/rustfs`) | `main` | `rustfs` (logs overlay) | `rustfs/rustfs:1.0.6` |
| `services/nginx-certbot` | `HYPER12755/supabase-nginx-certbot` (`JonasAlfredsson/docker-nginx-certbot`) | `master` | `nginx` (TLS overlay) | `jonasal/nginx-certbot:6.2.0-nginx1.31.10` |

`supabase-auth` carries the prefix because `HYPER12755/auth` already exists as an
unrelated fork. Image tags in the compose files are separate from the source
modules and remain pinned for reproducible stack upgrades.

## Pulling latest

```sh
# Existing clone: pull the parent, then advance every module to its branch tip
git pull --ff-only
git submodule update --init --remote --merge

# Fresh clone (does not recurse into imgproxy's nested SSH fixture)
git clone --branch _nazmiforreal <parent-url>
cd <parent-dir>
git submodule update --init --remote --merge
git submodule foreach 'b=$(git config -f "$toplevel/.gitmodules" "submodule.$name.branch") && git switch -C "$b" --track "origin/$b"'

# Update a single module
git -C services/auth pull --ff-only
```

Each module is checked out on its tracking branch (`git -C services/<name>
status -sb` shows it), so `git -C services/<name> pull` also pulls the latest
commit for that component.

## Common tasks

```sh
# Inspect branch and latest commit for every module
git submodule foreach 'git status -sb | head -1'

# Point a module at another fork
git submodule set-url services/auth https://github.com/<owner>/supabase-auth.git
git submodule sync services/auth
git add .gitmodules

# Push child work (origin is your fork)
git -C services/auth push origin master
```

Do not clone with `--recurse-submodules`. `services/imgproxy` declares a
test-only nested submodule at `testdata/test-images` with an SSH URL; the
top-level `git submodule update --init --remote --merge` deliberately leaves it
uninitialized.

Do not commit inside a detached submodule HEAD. Every module is checked out on
its branch; switch back before editing if needed.

## What is intentionally not here

- **Studio**: the source is already in this repo at `apps/studio`.
- **Centrifugo auth and outbox**: those are local services in
  `docker/volumes/centrifugo/auth` and `docker/volumes/centrifugo/outbox`, not
  part of the Centrifugo server repo.
- **Alternative overlays**: Caddy, Kong, HAProxy, PgBouncer, and MinIO are
  alternative configurations, not the active stack, so their sources are not
  tracked here. `rustfs/rc` (used by `rustfs-createbucket`) has no public GitHub
  source repository.
- **imgproxy test fixture**: `services/imgproxy` declares a nested
  `testdata/test-images` submodule over SSH; it is intentionally uninitialized.

## Secrets

These submodules contain source only. `.env`, `.env.centrifugo`, volumes, and
backups stay untracked.
