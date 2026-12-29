---
# prerequisites, curl install, from source, platform notes, verification, upgrade, uninstall
description: Install md on Linux, macOS, or Windows with WSL2, check Docker or Podman, run a smoke test, and upgrade or uninstall it later.
---

# Installation

## Prerequisites

- **Docker with the Buildx plugin and BuildKit enabled, or Podman**
- **git**

md checks that `docker buildx version` runs and that `DOCKER_BUILDKIT` is unset or set to `1`. Install the [Docker Buildx plugin](https://github.com/docker/buildx) if the check fails.

md uses Docker when both runtime commands are installed and Docker passes this check. When Docker fails the check and Podman is installed, md prints a warning and uses Podman. When you select Docker explicitly, md reports the missing prerequisite instead. Pass the global flag `--runtime docker` or `--runtime podman` before a command to select one explicitly. Use `--runtime podman` when a Podman compatibility shim provides the `docker` command.

Commands that find a container from your repository and branch search Docker and Podman together, so `md diff`, `md pull`, `md stop`, and similar commands find a container in either runtime without `--runtime`.

### Platform-specific notes

| Platform    | Recommendation                                                                      |
| ----------- | ----------------------------------------------------------------------------------- |
| **Linux**   | Docker Engine or Podman. Rootless Podman is supported.                              |
| **macOS**   | [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/).       |
| **Windows** | Docker Desktop with WSL2 backend. Run `md` from inside the WSL2 Linux distribution. |

Docker Desktop alternatives haven't been tested. Please let us know if you run into issues.

### KVM with rootless Podman

Rootless Podman can pass `/dev/kvm` to a container that then has no permission to open it, and md prints a warning. The container works without KVM acceleration. To enable it, give the host account that runs md direct access to the device:

```bash
sudo apt install acl   # Debian or Ubuntu, when setfacl is missing
sudo setfacl -m "u:$(id -u):rw" /dev/kvm
```

Run the command again if a reboot or a device change removes the permission. A rootful runtime does not need it.

## Install

```bash
curl -fsSL https://caic.xyz/install.sh | bash
```

This installs both `caic` and `md` binaries to `~/.local/bin/`.

## Verify

```bash
md version

# Quick smoke test
md run -- echo "md works"
```

### Install from source

See the [md README](https://github.com/caic-xyz/md#from-source) for building and installing `md` from source with Go.

## Upgrading

```bash
curl -fsSL https://caic.xyz/install.sh | bash
```

Existing containers continue to work after upgrading. The container image is rebuilt on the next `md start` if the base image has changed.

To force a rebuild with the latest base image:

```bash
md prune    # remove unused md images and build caches from installed runtimes
md start    # will pull latest base and rebuild
```

## Uninstalling

```bash
# Purge all md containers first
for name in $(md list --json | jq -r '.[].name'); do
  md purge "$name"
done

# Remove md-specialized-* images
md prune

# Remove binaries
rm ~/.local/bin/md ~/.local/bin/caic
```

## Next steps

- [Commands](./commands): full command reference
- [Configuration](./configuration): caches, environment variables
- [Harnesses](./harnesses): agent-specific setup and persisted configuration
- [Tailscale](./tailscale): remote access over your tailnet
