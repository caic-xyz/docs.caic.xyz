---
# Installation
description: Install caic on Linux, macOS, or Windows with WSL2, using Docker or Podman, to run coding agents in parallel containers.
---

# Installation

## Prerequisites

- Linux or macOS on amd64 or arm64
- **Docker or Podman** installed and usable by your user. Docker also needs the [Buildx plugin](https://github.com/docker/buildx) and enabled BuildKit: leave `DOCKER_BUILDKIT` unset or set it to `1`.

caic discovers runtimes through [md](../md/installation#prerequisites). It offers Docker when Docker passes this check, and Podman when Podman is installed. If Docker fails the check, caic logs a warning and uses Podman when it is available. [Configuration](./configuration) covers choosing the runtime for new tasks.

## Install

```bash
curl -fsSL https://caic.xyz/install.sh | bash
```

The install script takes no arguments. It:

1. Downloads the latest stable `caic` and `md` releases, verifies their SHA-256 checksums, and installs both binaries in `~/.local/bin/`
2. Copies a default `config.toml` to `~/.config/caic/`, or `$XDG_CONFIG_HOME/caic/` when set, if none exists
3. Installs and starts a user service

Run the same command to update. It keeps your configuration and settings. If a step fails after others completed, the script lists what it installed; correct the error and run it again.

After installation, caic is running on `http://localhost:2242`. The default `root = "."` resolves from the service working directory, not from the directory where you ran the installer. Set an explicit `[core] root` in `~/.config/caic/config.toml` before adding repositories.

| Platform | User service                | Logs                                                                  |
| -------- | --------------------------- | --------------------------------------------------------------------- |
| Linux    | systemd `caic.service`      | `journalctl --user -o cat -f -u caic`                                 |
| macOS    | launchd `com.fghbuild.caic` | `~/Library/Logs/caic/stdout.log` and `~/Library/Logs/caic/stderr.log` |

caic watches its own executable and `config.toml` and restarts when either changes.

On Linux, caic starts with the systemd user manager, so it does not need a graphical login. To start caic at boot and keep it running after you log out, for example on a headless server, enable lingering:

```bash
loginctl enable-linger "$USER"
```

If you enabled caic under `graphical-session.target` with an earlier release, run `systemctl --user reenable caic.service` after updating to refresh its enablement links.

On Linux, tasks get KVM acceleration when the service user can write `/dev/kvm`. When it cannot, the installer prints the missing step. Usually you join the device's group with `sudo usermod -aG kvm "$USER"` and reboot, so the user service gains the group. When `/dev/kvm` is missing, enable virtualization (Intel VT-x or AMD-V) in the firmware settings. On Debian and Ubuntu, `sudo apt install cpu-checker && kvm-ok` diagnoses the problem.

caic imports `PATH`, `SSH_AUTH_SOCK`, and other exported values from your interactive login shell at startup. To use only the service environment instead, set `[core] shell_env = false` in `config.toml`. On Linux, the unit then reads service-only overrides, such as adding a directory to `PATH`, from the optional `~/.config/systemd/user/caic.env`.

On macOS, the launchd agent sets no working directory, so do not rely on the relative default `root = "."`. Set `[core] root` to an absolute repository parent directory.

### Upgrade from v0.16.1 or earlier

caic v0.17.0 moves the HTTP API and the MCP endpoint to v2. Before you upgrade:

1. If you want a way back, copy `~/.config/caic/`. On its first start, caic rewrites `users.json`, the sessions file, and `preferences.json` in a format that v0.16.0 and earlier cannot read.
2. Upgrade a [standalone voice gateway](./voice#upgrading-voice-clients) first.

After you upgrade:

1. Reload each open browser tab.
2. Update the Go Mode app on your phone.
3. Change the URL of each MCP client and [sign in again](./mcp#reconnect-after-the-endpoint-moved).
4. Move your own scripts to the [v2 API](./api).

If a reverse proxy allowlists caic paths, allow `/api/caic/v2/` and `/api/devicelogin/v1/`.

### Upgrade Linux amd64 from v0.5.6 through v0.8.1

On Linux amd64, caic v0.5.6 through v0.8.1 look for a release archive that newer releases no longer publish, so automatic updates fail. Rerun the install command above to upgrade directly. Alternatively, install [v0.16.0](https://github.com/caic-xyz/caic/releases/tag/v0.16.0) manually; automatic updates resume from there.

### Upgrade from an earlier macOS agent

Earlier releases installed the launchd agent as `com.caic.caic`. The installer does not remove it, and both agents would run caic. Remove the old agent:

```bash
launchctl bootout "gui/$(id -u)/com.caic.caic"
rm ~/Library/LaunchAgents/com.caic.caic.plist
```

## Install from source

See the [caic README](https://github.com/caic-xyz/caic#from-source) for building and installing `caic` from source with Go.

## Next steps

- [Configure caic](./configuration): config file, auth modes, service management
- [GitHub integration](./github): connect GitHub for automatic PR creation
- [GitLab integration](./gitlab): connect GitLab for automatic MR creation
- [Go Mode on Android](./android): connect the separate Android shell
