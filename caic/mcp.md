---
# MCP Server
description: Connect Claude, ChatGPT, or another MCP client to caic to inspect repositories, create and steer coding agent tasks, and push their branches.
---

# MCP Server

caic exposes a Model Context Protocol (MCP) endpoint at `/api/caic/v2/mcp`. Clients such as Claude and ChatGPT can inspect repositories and coding tasks, create or steer tasks, and perform approved repository actions.

## Tools and resources

| Tool                         | Scope               | What it does                                                         |
| ---------------------------- | ------------------- | -------------------------------------------------------------------- |
| `harnesses_list`             | `caic:mcp.read`     | List available harnesses, models, and reasoning effort options       |
| `repos_list`                 | `caic:mcp.read`     | List managed repositories                                            |
| `get_usage`                  | `caic:mcp.read`     | Read local and provider usage                                        |
| `get_system_stats`           | `caic:server.admin` | Read whole-machine CPU, memory, network, and filesystem utilization  |
| `tasks_list`                 | `caic:tasks.read`   | List tasks                                                           |
| `task_get_detail`            | `caic:tasks.read`   | Read one task's detail, recent output, and optional file diffstats   |
| `tasks_show_on_glasses`      | `caic:tasks.read`   | Show the task list on the client's connected glasses                 |
| `task_show_on_glasses`       | `caic:tasks.read`   | Show one task's status on the client's connected glasses             |
| `agent_last_message`         | `caic:tasks.read`   | Read an agent's most recent message                                  |
| `task_create`                | `caic:tasks.create` | Create a coding task with zero or more repositories                  |
| `task_send_message`          | `caic:tasks.write`  | Send a message to a task                                             |
| `task_answer_question`       | `caic:tasks.write`  | Answer a task's structured question                                  |
| `task_fork`                  | `caic:tasks.write`  | Fork a task                                                          |
| `task_stop`                  | `caic:tasks.write`  | Stop a task                                                          |
| `task_revive`                | `caic:tasks.write`  | Revive a stopped or crashed task                                     |
| `task_purge`                 | `caic:tasks.admin`  | Purge a task                                                         |
| `clone_repo`                 | `caic:repos.write`  | Clone a repository                                                   |
| `task_push_branch_to_remote` | `caic:repos.write`  | Push a task branch, or squash-push its changes to the default branch |
| `task_cancel_push`           | `caic:repos.write`  | Cancel a task's running push                                         |
| `task_fix_pr`                | `caic:repos.write`  | Repair CI for an existing task's pull request                        |
| `bot_fix_ci`                 | `caic:repos.write`  | Create a task to repair CI on a repository's default branch          |
| `accounts_list`              | `caic:server.admin` | List accounts with their provider ID, role, and enabled state        |
| `account_set_role`           | `caic:server.admin` | Make an account `admin` or `member`                                  |
| `account_set_enabled`        | `caic:server.admin` | Disable or re-enable an account                                      |

The account tools also need your current [account role](./security#account-roles). Admins can list, disable, and re-enable accounts. Only the super administrator can change roles. These tools are absent in no-auth mode.

Repository and task list tools are paginated. The MCP `resources/list` response is paginated too. A response can contain fewer results than requested to stay within response-size limits. Continue with `nextCursor` until it is absent.

`task_get_detail` accepts `include_diffstat` to add each repository's committed and uncommitted file counts, branch, upstream, and ahead or behind counts. Its output is bounded to 32 KiB with an explicit truncation notice.

`tasks_show_on_glasses` and `task_show_on_glasses` need a [Go Mode](https://docs.gomode.dev/) client that declares connected glasses, and caic lists them only for such a client. What they draw goes only to the glasses, never to the model, so the assistant neither reads it aloud nor spends tokens on it. See [Voice](./voice#tasks-on-glasses) for how the cards look and how to page through them.

`task_create` accepts an optional `title`. caic keeps a title that you set and generates one otherwise.

Tool results and resources use RFC 3339 times. The [HTTP API](./api#times-and-durations) uses Unix seconds instead.

caic also publishes one static MCP Skill, `tasks`, at `skill://tasks/SKILL.md`. It documents the task workflow for clients that load skills.

The current read-only resources are:

- `caic://repos/{path}` for one managed repository
- `caic://tasks/{id}` for one task
- `caic://system/health` for the last observed machine CPU and memory usage, pressure warnings, and sampling errors
- `caic://usage` for local and provider usage
- `caic://catalog` for native-client task summaries
- `caic://conversation/context` for the authorized conversation state that native clients read as model context
- `gomode://notifications` for native-client notifications
- `gomode://widget` for the task counts that Go Mode shows [beside the glasses clock](./voice#task-counts-beside-the-clock)

The `caic:mcp.read` scope exposes repository and usage resources. The `caic:tasks.read` scope exposes task resources plus `caic://catalog`, `caic://conversation/context`, `gomode://notifications`, and `gomode://widget`. The `caic:server.admin` scope exposes machine health. Resource instances outside the approved scopes are omitted from `resources/list`.

Clients that support subscriptions can listen for task or repository changes. When a client subscribes, caic delivers the current state of each subscribed resource. A later notification invalidates the resource, so read it again to get the latest state.

Some tools require a linked forge identity. Pushing a branch, repairing pull request CI, or repairing default-branch repository CI needs connected [GitHub](./github) or [GitLab](./gitlab) authority.

## Connecting a remote client

Remote clients can use OAuth 2.0 Authorization Code with PKCE or the Device Authorization Grant. Set `[server] external_url` to an explicit stable HTTPS URL. The default `"auto"` mode supports browser login and same-origin session MCP, but it cannot provide the immutable issuer required by remote MCP OAuth.

Most clients register through Dynamic Client Registration. A client that publishes an HTTPS Client ID Metadata Document can use that document as its client ID and authenticate with `private_key_jwt` instead.

Point the client at the full endpoint URL, for example `https://caic.example.com/api/caic/v2/mcp`. The client discovers the authorization service and opens caic so you can sign in and approve access.

### Reconnect after the endpoint moved

Releases up to v0.16.1 served MCP at `/api/caic/v1/mcp`. When you upgrade from one of them, change the URL to `/api/caic/v2/mcp` in each MCP client that you configured by hand, such as Claude Code or Codex, and sign in again. caic revokes every grant for the old endpoint on its first start. Go Mode finds the new endpoint by itself and only asks you to sign in.

### Consent and scopes

The consent screen lists the requested permissions. Read-only permissions are selected by default. Tools and resources that the approved scopes do not allow are omitted from discovery results.

| Scope               | Grants                                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `caic:mcp.read`     | Use basic MCP tools, usage, and non-task resources                                                                                                    |
| `caic:tasks.read`   | Read task information                                                                                                                                 |
| `caic:tasks.create` | Create coding tasks                                                                                                                                   |
| `caic:tasks.write`  | Send and answer messages, fork tasks, and stop or revive existing tasks                                                                               |
| `caic:tasks.admin`  | Purge tasks                                                                                                                                           |
| `caic:repos.write`  | Clone repositories, push task branches or squash-push directly to default branches, repair pull request CI, and create default-branch CI repair tasks |
| `caic:server.admin` | Read whole-machine CPU, memory, network, and filesystem statistics, and server health, and administer accounts                                        |

Task-scoped agents do not receive `caic:server.admin` through their task scope. A client must request the scope explicitly during consent.

Grants created before the task-creation scope was introduced do not gain it automatically. Reapprove the client if it needs to create tasks.

The grant covers caic MCP only. caic does not disclose your GitHub, GitLab, OpenAI, or Anthropic credentials to the client.

### Device authorization

A device-capable client starts at `/oauth/device_authorization` and shows a code and verification URL. Open `/oauth/device`, sign in, and approve the displayed code. The client polls `/oauth/token` until approval completes.

Authorization Code consent lets you select a subset of the requested scopes. Device-code approval grants every scope the client requested, so review the requested permissions before approving the code.

## Reaching a non-loopback server

caic enforces an origin allowlist. Add the matching named origin for a hosted client: `"anthropic"` for Claude or `"openai"` for ChatGPT.

```toml
[server]
external_url = "https://caic.example.com"
allow_origins = ["local", "tailscale", "anthropic"]
```

The endpoint is disabled on a non-loopback listener when OAuth login is not configured. See [Configuration](./configuration) for HTTPS and origin setup, and [Security](./security) for the trust boundaries.

## Rate limits

caic allows 120 MCP requests per minute with a burst of 120. It counts them per task for task-scoped agents, and otherwise per OAuth subject, signed-in account, or client address. A client over the limit receives HTTP 429 with a `Retry-After` header that gives the wait until its next request. Every limited response carries `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset`, so a client can pace itself before it reaches the limit.

The OAuth endpoints, including client registration and device-code polling, have a separate limit of 60 requests per minute with a burst of 20. Polling at the advertised five-second interval uses 12 requests per minute.

## Revoking access

Revoke a client's grant from **Settings** in the web app. Revocation takes effect immediately. The client must complete consent again before reconnecting.
