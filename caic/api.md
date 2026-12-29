---
# HTTP API
description: Script caic through its JSON HTTP API and Server-Sent Events, with generated TypeScript, Kotlin, and Swift clients, request IDs, and typed error codes.
---

# HTTP API

The web app, the [Go Mode Android shell](./android), and your own scripts use one JSON HTTP API under `/api/caic/v2/`. Live updates use Server-Sent Events (SSE). The [API reference](https://github.com/caic-xyz/caic/blob/main/sdk/caic/API.v2.md) lists every route, event, and type, and the [OpenAPI document](https://github.com/caic-xyz/caic/blob/main/sdk/caic/API.v2.openapi.json) describes the same version.

caic publishes generated [TypeScript, Kotlin, and Swift clients](https://github.com/caic-xyz/caic/tree/main/sdk/caic). Upgrade SDK clients together with caic: it serves only v2, so a client of v1 fails until you move it to the same path under `/api/caic/v2/` and to the v2 SDK. A browser tab that was open during the upgrade works again after a reload. External MCP clients use the separate [MCP endpoint](./mcp).

## Times and durations

The API and its SSE streams send times as Unix seconds with millisecond precision, for example `1767225600.123`. Durations are seconds, including `purgeDelay` and `cpuTime`. An empty list is `[]`, never `null`.

[MCP](./mcp) tool results and resources use RFC 3339 times instead.

## Errors and request IDs

Every response carries an `X-Request-ID` header. caic keeps the ID that your client sends when it is 1 to 64 printable ASCII characters without spaces, such as a UUID. Otherwise caic generates one. The generated SDK clients send a new ID with each call.

A JSON error response repeats the ID in `error.request_id`:

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "internal server error",
    "request_id": "Y3V7NMSJ4CRK2QDZ5XF6WPAHBE"
  }
}
```

`error.code` names the cause of the failure, such as `TASK_BUSY`, `NO_CONTAINER`, or `QUOTA_EXCEEDED`. Branch on it, not on the message text. `error.message` is short English text for logs. It never holds the underlying cause, and an unexpected failure reads `internal server error`. An optional top-level `details` object can add context, such as the `resource` and `limit` of an exceeded quota. A plain-text error, such as an unknown route, carries the ID only in the header.

The server log records the full error, with its cause, under the same ID as `rid`. To report a failure, quote the request ID, and find the matching log entry with it. The TypeScript, Kotlin, and Swift SDK error types expose the ID.

## Content types

Send JSON bodies as `application/json`, or omit `Content-Type`. Requests that create, message, restart, or fork a task also accept `multipart/form-data` for attachments. Another type returns HTTP 415. An `Accept` header that excludes the response format returns HTTP 406; omit it to use the route's default.

## Live updates

The task list and task history each stream over SSE. The task-list stream also carries usage snapshots, as events of kind `usage`, for clients that may read usage. Every stream sends a heartbeat as the first frame of each connection, then once per period. The heartbeat's `period` field gives the interval, in seconds, until the next heartbeat. On the task-list stream, a heartbeat is an event of kind `heartbeat` with its payload in the `heartbeat` field. The task history stream sends named `heartbeat` events.

To detect a stalled connection, time the silence from the announced period instead of a fixed interval. The web UI reconnects after three silent periods.
