---
# Tailscale networking inside containers: SSH over tailnet, VNC, HTTPS, ACL policy, ephemeral nodes
description: Reach an md development container from any device on your tailnet over SSH and HTTPS, with an ephemeral Tailscale node and ACL tags.
---

# Tailscale

The `-tailscale` flag enables [Tailscale](https://tailscale.com) networking inside the container, allowing SSH access from any machine on your tailnet and serving HTTP over HTTPS on the tailnet.

## Setup

### 1. Create an API access token

Create an API access token at [console.tailscale.com/admin/settings/keys](https://console.tailscale.com/admin/settings/keys), then set it:

```bash
export TAILSCALE_API_KEY=tskey-api-...
```

`-tailscale` requires this token. Right before it creates the container, md uses the token to mint a single-use, pre-authorized key for an ephemeral node. If md cannot mint the key, for example because the token expired or the API rejected the tags, the command fails before it creates the container.

### 2. Configure ACL policy

Each node carries `tag:md` unless you pass `-tailscale-tag`. The owner of the API access token must own every tag. Edit your ACL at [console.tailscale.com/admin/acls](https://console.tailscale.com/admin/acls):

```json
"tagOwners": {
  "tag:md": ["your-email@example.com"]
},
"ssh": [
  {
    "action": "accept",
    "src":    ["autogroup:members"],
    "dst":    ["tag:md"],
    "users":  ["autogroup:nonroot"]
  }
]
```

## Usage

```bash
md start -tailscale
```

To use other tags, repeat `-tailscale-tag`, for example `md start -tailscale -tailscale-tag tag:agents -tailscale-tag tag:dev`. md records the tags on the container. A fork inherits them unless you pass `-tailscale-tag` to `md fork`, and a revive reuses them.

Tailscale derives the node name from the container's hostname and may add a `-2` suffix. Check the FQDN printed on SSH login or use `md list`, which also shows the node ID.

### SSH from any tailnet machine

```bash
ssh user@<host>.<tailnet>.ts.net
```

Add to `~/.ssh/config` to avoid typing `user@`:

```text
Host md-*.*.ts.net
    User user
```

### VNC over Tailscale

```bash
md start -tailscale -display
vncviewer <host>.<tailnet>.ts.net:5901
```

### HTTP server over tailnet HTTPS

Inside the container:

```bash
tailscale serve --bg 2242
```

Then open `https://<host>.<tailnet>.ts.net` from any tailnet device.

## Cleanup

Every node is ephemeral. Tailscale removes a node from the tailnet 30 to 60 minutes after it goes offline, for example after `md stop` or `md purge`.

When you revive a stopped container, the node resumes its saved login if it is still on the tailnet. If Tailscale already removed it, `md start` mints a new key with `TAILSCALE_API_KEY` and the container's recorded tags, and the node joins again with a new node ID. Without the token, only a revive that needs a new login fails.

Containers created by an earlier md version keep their startup script. Recreate them, rather than revive or fork them, to get the current login behavior.

A container that an older md created with browser authentication starts without Tailscale and logs a warning.
