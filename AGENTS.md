# AGENTS.md — Documentation generation guide

Go Mode owns Android shell, reusable transport, and voice-stack documentation at [docs.gomode.dev](https://docs.gomode.dev/). Keep caic-specific integration guidance here and link to Go Mode for shared features.

The documentation website at [docs.caic.xyz](https://docs.caic.xyz) serves **end users** of [caic](https://github.com/caic-xyz/caic) and [md](https://github.com/caic-xyz/md). It is built with [VitePress](https://vitepress.dev/) and deployed as a Cloudflare Worker.

## Audience and scope

Everything in these docs targets **end users** — people installing, configuring, and using caic and md. Write for someone who wants to get things done, not for someone reading the source code.

### In scope

- Features and how to use them
- Configuration options and their effects
- Workflows and patterns (multi-repo, fork, CI)
- Troubleshooting common issues
- Architecture at a level that helps users understand behavior (image layers, build triggers, container lifecycle)
- Security boundaries that affect user decisions (what's isolated, what's shared, how to restrict)

### Out of scope

- Internal implementation details: function names, file paths within the source tree, Go types, internal label keys
- Build system internals: CI workflow file names, Dockerfile paths, setup script numbering
- Developer documentation: how to contribute, how to run tests, how the code is structured
- Speculation about future features

### Anti-patterns

These are things that look reasonable but don't belong in end-user docs. When in doubt, ask: "Would a user need to know this to use the tool?"

| Instead of this... | ...do this |
|---|---|
| "`imageBuildNeeded()` in `docker.go` checks..." | "md checks whether the image needs rebuilding." |
| "We chose the COPY approach over `docker cp` because..." | Just describe the current behavior. Users don't need the decision history. |
| A table with `~/.claude, ~/.codex, etc.` that looks exhaustive | Either list everything, or write prose and link to the full list. |
| "`md.base_digest` label stores the..." | Users don't care about image labels. Describe the _trigger_ ("rebuilds when the image changes"), not the _mechanism_. |
| Dockerfile examples with `LABEL md.cache_key=...` lines | Show only the parts that explain what's added (SSH keys, caches). Drop tracking labels. |
| "per-user layer", "on top of the base" | "host-specific layer", "on top of the `md-user` image". Prefer specific names. |

## What goes where

Each page has a distinct purpose. Before writing, pick the right one.

| Page | Purpose | Good for | Not for |
|---|---|---|---|
| **index.md** | Landing page, product boundaries, guide index | Links to caic, md, and Go Mode | Detailed guides |
| **tasks.md** | Task workflow | Creating, steering, reviewing, and pushing tasks | Native shell internals |
| **recovery.md** | Retained work and handoffs | Reconnection, revive, fork, quota, purge | Full task-state reference |
| **commands.md** | Reference for every flag and subcommand | Tables, flag lists, one-line examples | Long-form explanations of how features work internally |
| **configuration.md** | What users can configure and where files live | Env vars, cache tables, agent config paths | Architecture diagrams, design rationale |
| **installation.md** | How to install and verify | Prerequisites, platform notes, upgrade steps | Post-install usage |
| **harnesses.md** | Agent-specific setup | Config file paths, symlink recipes, Claude Code settings | General architecture |
| **preinstalled-tools.md** | Reference inventory of container contents | What's available inside the container | How things are installed |
| **tailscale.md** | Tailscale setup and usage | ACL config, SSH over tailnet, cleanup | General networking security |
| **architecture.md** | How the system is structured at a high level | Image layers, startup flow, container lifecycle | Design rationale (that's design.md) |
| **design.md** | Why things work the way they do | Cache injection strategy, rebuild logic, env injection chain | What the commands are (that's commands.md) |
| **security.md** | Security model and boundaries | Isolation, capabilities, credential handling, outbound restrictions | Tailscale setup (that's tailscale.md) |

## Last synced

The docs were last reconciled against these upstream commits. When updating, review the upstream log since these hashes (`git log <hash>..HEAD`) to focus only on the delta. Update this block after each sync.

| Repo | Tag | Commit | Date |
|---|---|---|---|
| caic | v0.17.0 | `4c3e33413f9a6622da1829dcfebccf4029e1ec4e` | 2026-12-28 |
| md | v0.23.0 | `9cf98b5158d3cf048c69cb04d0679c5fa4787498` | 2026-12-28 |

Screenshots in `public/screenshots/frontend` are captured from the caic commit in the table. When you update that commit, refresh the screenshots with `pnpm run screenshots:import` before committing.

## Source of truth

Always read the upstream source files before writing or updating documentation. Extract user-facing information — ignore implementation details.

| Doc section | Upstream source | What to extract |
|---|---|---|
| `caic/*` | `/home/user/src/caic/README.md`, `AGENTS.md` | Feature descriptions, install steps, workflows |
| `md/*` | `/home/user/src/md/README.md`, `AGENTS.md` | Same — user-facing features and behavior |
| `md/commands.md` | `/home/user/src/md/cmd/md/main.go` | CLI flags, defaults, help text. Not the Go implementation. |
| `md/configuration.md` | `/home/user/src/md/AGENTS.md` | Cache injection behavior, shell env, Chrome config. Not build labels. |
| `md/harnesses.md` | `/home/user/src/md/AGENTS.md` | Agent list, config paths, skills directories |
| `md/security.md` | `/home/user/src/md/docs/NETWORKING.md`, `/home/user/src/md/AGENTS.md` | Capabilities, isolation model, outbound restriction options |
| `md/preinstalled-tools.md` | `/home/user/src/md/rsc/user/home/user/src/AGENTS.md` | Tool inventory and categories |
| `md/design.md` | `/home/user/src/md/AGENTS.md` | Design decisions explained in user terms, not code terms |

These paths assume the projects are checked out under `/home/user/src/`.

When writing user-facing pages, reference static resources (config templates, Dockerfiles, tool lists) with GitHub permalinks, not local filesystem paths. For example, `https://github.com/caic-xyz/md/blob/main/rsc/user/home/user/src/AGENTS.md` for `/home/user/src/AGENTS.md`.

## Conventions

### Frontmatter

The home page uses `layout: home`. Each other page starts with a `# purpose` comment for the file index and a `description` for search results: one unique sentence or two, at most 160 characters.

### Headings

- Each page starts with a single `# H1` matching the page title
- Use `##` for major sections, `###` for subsections
- Do not use H4 or deeper

### Links

- Cross-links between pages use relative paths without `.md` extension: `[Commands](./commands)`, `[md](../md/)`
- External links use full URLs

### Code blocks

Always specify the language: ` ```bash `, ` ```json `, ` ```go `, etc.

### Tables

Prefer pipe tables for reference material (env vars, commands, flags, options). Only use tables when the list is exhaustive — a partial table with "etc." is misleading. If you can't list everything, use prose and link to the full reference.

### Writing style

- Be concise. Users are reading to solve a problem, not to appreciate prose.
- Use "you" and "your" — speak directly to the user.
- Prefer concrete examples over abstract descriptions.
- Explain *why* a feature exists or a choice was made when it helps the user understand behavior.
- Never reference source files, function names, or internal types.
- Cross-link to related pages rather than duplicating content.
- Use specific, concrete terms: write "`md-user` image", not "the base". Write "host-specific layer", not "per-user layer".
- **Do not use em-dashes or hyphens to separate clauses in prose.** Write two sentences instead of joining them with `—`.
- **Do not overwrite user-authored content.** When editing existing pages, change only what was asked. Preserve example values, phrasing, and structure unless explicitly told to replace them.

## Adding a new page

1. Create the markdown file in the appropriate directory (`caic/` or `md/`)
2. Add it to the sidebar in `.vitepress/config.ts` under the correct section
3. Link to it from the relevant overview page (`index.md`)
4. Run `python3 scripts/update_agents_file_index.py` to update AGENTS_INDEX.md

## Updating the sidebar

The sidebar is defined in `.vitepress/config.ts`. When adding a page, add an entry to the `items` array for the corresponding section:

```ts
{ text: 'Page Title', link: '/md/page-name' }
```

## Theme

Keep the palette in `.vitepress/theme/style.css` equal to the Brand table in caic.xyz’s README.

## VitePress patch

`patches/vitepress@1.6.4.patch`, applied through `patchedDependencies` in `pnpm-workspace.yaml`, makes local search return focus to the Search button when Escape closes it. Without it, focus falls to the page body and keyboard users lose their place. Check it by hand after a VitePress upgrade. VitePress 1.6.4 and 2.0.0-alpha.21 still lack the fix. When VitePress changes version, keep the patch only if the new `VPLocalSearchBox.vue` still omits `setReturnFocus`, and regenerate it with `pnpm patch vitepress`.

## Formatting

Run `pnpm run fix`, then `pnpm run verify`. This site serves only static files, so it needs no tests and no CI. Add both if it gains Worker code. `pnpm run fix` applies Prettier, ruff, shfmt, and refreshes
AGENTS_INDEX.md; `pnpm run verify` is the read-only gate (formatting, ruff, binaries, file index).
`.editorconfig` is the source of truth for indentation and width; Prettier has no separate config.

## Build

```bash
pnpm install
pnpm run build    # output: .vitepress/dist/
pnpm run dev      # local dev server
```

## Deploy

Deployed automatically through Workers Builds on push. To deploy manually:

```bash
pnpm run build
pnpm exec wrangler deploy
```

## Pre-publish checklist

**The build must pass (`pnpm run build`) before any change is committed or deployed.** No exceptions.

Before considering a doc change done, verify:

- [ ] No source file paths (`.go`, `.py`, `.ts`) in user-facing pages
- [ ] No function names, Go types, or internal label keys
- [ ] No descriptions of rejected alternatives or implementation history
- [ ] Tables are exhaustive or replaced with prose + link
- [ ] Dockerfile examples show only end-user-relevant lines (SSH keys, caches, not LABEL)
- [ ] Cross-links use relative paths without `.md` extension
- [ ] Content is in the right page per the "What goes where" table
- [ ] `pnpm run build` succeeds
- [ ] `python3 scripts/update_agents_file_index.py` has been run

## File index

[AGENTS_INDEX.md](AGENTS_INDEX.md) maps source files to their topics. Read it to choose which files to open before you list directories or search the repository.
