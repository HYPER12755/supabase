# Service source snapshots

`services/` contains the source for every stack component managed by this
repository. Each directory is a depth-1 snapshot of the latest commit on its
`HYPER12755/supabase-*` fork branch, imported as regular tracked files. There
are no submodules, gitlinks, or nested `.git` directories, so cloning this
repository brings the full source tree without extra remote setup.

The snapshots are input for local source builds. Compose image tags in
`docker/docker-compose*.yml` remain pinned for reproducible upgrades until a
service is switched to a local build. The build overlay and migration to
source-built images will be added incrementally per service.

## Inventory

Snapshot date: 2026-12-17.

| Path | Compose service | Current image | Source fork (upstream) | Branch | Snapshot commit |
| --- | --- | --- | --- | --- | --- |
| `services/auth` | `auth` | `supabase/gotrue:v2.199.0` | `HYPER12755/supabase-auth` (`supabase/auth`) | `master` | `9d6c7e76c4e3c4606ade700d8024a392bbb77884` |
| `services/realtime` | `realtime` | `supabase/realtime:v2.177.1` | `HYPER12755/supabase-realtime` (`supabase/realtime`) | `main` | `854771e07e7abd6eb2ae04df5257bc44e8069add` |
| `services/storage` | `storage` | `supabase/storage-api:v1.98.7` | `HYPER12755/supabase-storage` (`supabase/storage`) | `master` | `29605a2f86803ca3a2072d329ad3d410d4d481e9` |
| `services/supavisor` | `supavisor` | `supabase/supavisor:2.10.2` | `HYPER12755/supabase-supavisor` (`supabase/supavisor`) | `main` | `3e02a7b1ee83ca7d589312f7fd3b10aebed36867` |
| `services/postgres` | `db` | `supabase/postgres:17.6.1.136` | `HYPER12755/supabase-postgres` (`supabase/postgres`) | `develop` | `7f43acd41b66ad249dd794a10525095ec79472bd` |
| `services/postgres-meta` | `meta` | `supabase/postgres-meta:v0.100.1` | `HYPER12755/supabase-postgres-meta` (`supabase/postgres-meta`) | `master` | `ca8e76f09581c4129e3532597d9e9f4d9113ec4d` |
| `services/edge-runtime` | `functions` | `supabase/edge-runtime:v1.79.2` | `HYPER12755/supabase-edge-runtime` (`supabase/edge-runtime`) | `main` | `466c315f91310390546dfeb96d9cdc2e6ba50164` |
| `services/logflare` | `analytics` | `supabase/logflare:1.56.0` | `HYPER12755/supabase-logflare` (`Logflare/logflare`) | `main` | `99c0a51c28b9627047448823645bc8c245a8db59` |
| `services/postgrest` | `rest` | `postgrest/postgrest:v14.18` | `HYPER12755/supabase-postgrest` (`PostgREST/postgrest`) | `main` | `8faf072f4efa76f7b0db3f7a9518ac3e8ec08b50` |
| `services/centrifugo` | `centrifugo`, `centrifugo-2` | `centrifugo/centrifugo:v6.10.6` | `HYPER12755/supabase-centrifugo` (`centrifugal/centrifugo`) | `master` | `40919784e7163e5ec767b1e8fc49ad035f7bce9f` |
| `services/nginx-certbot` | `nginx` | `jonasal/nginx-certbot:6.2.0-nginx1.31.10` | `HYPER12755/supabase-nginx-certbot` (`JonasAlfredsson/docker-nginx-certbot`) | `master` | `42f855453682cdf90adfdfd35e62669a6ed32eff` |
| `services/imgproxy` | `imgproxy` | `ghcr.io/imgproxy/imgproxy:v4.0.25` | `HYPER12755/supabase-imgproxy` (`imgproxy/imgproxy`) | `master` | `00919de44092f67cd41804ee3b6cf8916dd6a037` |
| `services/vector` | `vector` | `timberio/vector:0.62.0-alpine` | `HYPER12755/supabase-vector` (`vectordotdev/vector`) | `master` | `823c9ff05c5128e32b4ea2e11c89d41517bcc54e` |
| `services/redis` | `redis`, HA reference | `redis:7.4.2-alpine` | `HYPER12755/supabase-redis` (`redis/redis`) | `unstable` | `d64e92bbbdbec2ece0dec6af983bfa206945f1fd` |
| `services/rustfs` | `rustfs` | `rustfs/rustfs:1.0.6` | `HYPER12755/supabase-rustfs` (`rustfs/rustfs`) | `main` | `4a7638549fc16d56d8a21e424354949ebee224c1` |
| `services/envoy` | `api-gw` | `envoyproxy/envoy:v1.39.6` | `HYPER12755/supabase-envoy` (`envoyproxy/envoy`) | `main` | `28de1be25db03b9d4f52e865f5b0e1bf01239317` |

## Working with snapshots

Edit files directly under `services/<name>` and commit them with the rest of
the repository. Update a snapshot by fetching the latest commit from the fork
or upstream into a temporary clone and syncing the working tree into the
matching `services/` directory. When a service is switched to a local build,
update the compose service to use its source-built image and keep the snapshot
commit in this table as the build provenance.
