---
# Voice
description: Talk to your coding agents with caic. Ask about tasks, answer their questions, see their status on smart glasses, and set up a voice gateway.
---

# Voice

Use voice to ask about tasks, answer an agent's question, and steer work away from the keyboard. caic supplies task-specific tools and context; [Go Mode](https://docs.gomode.dev/guide/voice) supplies the shared voice interface and gateway. Voice is available in the web app and the [Go Mode Android shell](./android).

## Start a session

Press `F4` in the web app to start or stop voice mode, including while the composer has focus. Say “hang up”, “end call”, or “stop voice mode” to end the session.

On a phone, the voice panel stays at the bottom of the screen, and the task prompt stays above it while you scroll.

caic announces every task transition to waiting, asking, failed, or crashed immediately, before answering anything else, even when no one asked for a status update. For a failure, it reads the recorded error instead of an unknown cause.

When voice moves to a task, only the browser tab or hosted Go Mode page that runs that voice conversation follows it. Other tabs signed in to the same account stay on their current task.

Voice numbers active tasks before settled tasks. Check the visible list when a number could be ambiguous. The voice interface's supported speech modes and language settings depend on the client platform; see the [Go Mode voice guide](https://docs.gomode.dev/guide/voice).

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/overview-voice-light.webp" dark="/screenshots/frontend/desktop/overview-voice-dark.webp" alt="caic task dashboard with the idle voice bar at the bottom of the window" :width="1280" :height="800" />
  <figcaption>With a gateway configured, the voice bar stays at the bottom of the web app.</figcaption>
</figure>

## Tasks on glasses

With glasses connected to a [Go Mode](https://docs.gomode.dev/guide/voice) client, ask to see your tasks. The glasses show one page of the list, with the number, state, and title of each task. The assistant does not read the list aloud.

<figure class="docs-figure docs-figure--glasses">
  <img src="/screenshots/glasses/g2-faceclaw-list.png" alt="Task list on Even G2 glasses with a shape for each task's state: a dot, a ring, a cross, or a dash" width="640" height="480" loading="lazy" decoding="async" />
  <img src="/screenshots/glasses/halo-list.png" alt="The first six tasks on Halo glasses with the same shapes in color" width="256" height="256" loading="lazy" decoding="async" />
  <figcaption>The task list on Even G2 with Faceclaw firmware and on Brilliant Labs Halo.</figcaption>
</figure>

A shape marks the state of each task:

| Shape | State                                  | Color on Halo |
| ----- | -------------------------------------- | ------------- |
| Dot   | It waits for you                       | Amber         |
| Ring  | It works                               | Green         |
| Cross | It failed, crashed, or is out of quota | Red           |
| Dash  | It stopped or is purged                | Gray          |

Even G2 shows the marks in one color, brightest when a task needs you or failed. With its stock firmware, Even G2 draws text only and names the state instead. A page holds as many tasks as fit: 6 on Halo, 10 on Even G2 with its stock firmware.

Use the glasses' yes and no gestures to move to the next and previous page of tasks. On image cards, swipes also page. On text cards, swipes scroll lines within the page. The available gestures depend on the glasses and their firmware, and paging needs a Go Mode client with glasses input support. If the task list changes while you page, ask to see the tasks again.

### Status of one task

Ask for the status of a task to see its overview: its state and the time in it, repository and branch, changed lines, pull request and CI, work time and cost. The latest error, question, result, or message follows.

<figure class="docs-figure docs-figure--glasses">
  <img src="/screenshots/glasses/g2-faceclaw-status.png" alt="Status of a task on Even G2 glasses: asking for 3 minutes, 120 lines added, a failed CI run, and the agent's question" width="640" height="480" loading="lazy" decoding="async" />
  <img src="/screenshots/glasses/halo-status.png" alt="The same task's state, branch, and question on Halo glasses" width="256" height="256" loading="lazy" decoding="async" />
  <figcaption>Read an agent's question without taking out your phone.</figcaption>
</figure>

### Task counts beside the clock

During voice, glasses that draw images show two counts beside their clock: how many tasks wait for you, after a dot, and how many work, after a ring. Even G2 with its stock firmware shows none. A count of zero is hidden. Halo has room for one count and shows the tasks that wait for you, or the tasks that work when none wait. The counts update as your tasks change.

## Embedded gateway

Voice stays disabled until you choose a mode. Set `mode = "embedded"` to host the gateway inside caic:

```toml
[voice-gateway]
mode = "embedded"
```

The embedded gateway offers the same voice choices as the [standalone Go Mode gateway](https://docs.gomode.dev/guide/voice#voice-choices): realtime models, separate recognition, language model, and speech stages, and local models. Without a `voice-choices.toml` file beside `config.toml`, caic uses the defaults built into its release. Copy the [default choices](https://github.com/gomodedev/gomode/blob/main/voicegateway/voice-choices.toml) to customize them; the copy replaces the defaults entirely.

Provider API keys such as `GEMINI_API_KEY` come from caic's process environment, including values imported from your login shell. `[core.env]` does not supply them. Audio for a cloud choice is sent to that provider.

## Standalone gateway

A standalone gateway lets you run voice separately from caic. Set `mode = "external"`, a fixed service URL and instance ID, and choose its session credential mode. Before using OAuth credentials, configure a supported [dashboard login provider](./configuration#github) so caic can issue and verify authenticated sessions. Then add:

```toml
[server]
external_url = "https://caic.example.com"

[voice-gateway]
mode = "external"
url = "https://voice.example.com"
instance_id = "caic-main"
token_mode = "oauth"
```

Configure the gateway to trust service `caic` with issuer `https://caic.example.com` and `oauth = true`. The gateway discovers caic's verification keys through authorization-server metadata. caic issues short-lived voice-only credentials rather than sharing provider or forge tokens.

The default `token_mode = "scoped"` uses a separate Ed25519 signing key instead. Generate it with:

```bash
openssl genpkey -algorithm Ed25519 -out ~/.config/caic/voice-signing-key.pem
```

Change `token_mode` to `"scoped"` and set `signing_private_key_pem = "voice-signing-key.pem"` alongside `instance_id`, and configure the gateway's trusted issuer with the public key printed by caic at startup. See [Go Mode voice](https://docs.gomode.dev/guide/voice) for gateway installation and trust configuration.

## Upgrading voice clients

The web app and the embedded gateway use voice gateway v3, under `/api/voicegateway/v3/voice/`. caic serves no v2 route.

- **Go Mode on Android:** update the app with caic. Voice does not start in version v0.7.1 or earlier.
- **Standalone gateway:** upgrade it to Go Mode v0.8.0 or later before you upgrade caic. Earlier gateways serve only v2, and voice fails to connect to them.
- **Your own clients:** move them to the v3 SDK. [Go Mode voice](https://docs.gomode.dev/guide/voice) lists the changes.
- **Your own `voice-choices.toml`:** it replaces the defaults, so copy the entries you want from the new [default choices](https://github.com/gomodedev/gomode/blob/main/voicegateway/voice-choices.toml), such as `gpt-live`, `moss-live`, or `qwen-audio-live`.

The gateway accepts only I-JSON: send voice messages in valid UTF-8 with unique object keys. It sends empty tool-call arguments as `{}`. caic's OAuth endpoints also require valid UTF-8 parameters and return `invalid_request` otherwise.

## Network access

The embedded gateway's WebRTC audio needs a reachable UDP port. The default chooses an ephemeral port; the gateway can request a temporary UPnP mapping on a compatible router. To create a stable firewall rule, set a fixed port:

```toml
[voice-gateway]
mode = "embedded"
webrtc_udp_port = 3479
```

Allow that UDP port through your firewall. Signaling also needs access to the gateway's HTTP endpoint. A working HTTPS page does not prove that WebRTC UDP traffic can reach the gateway.

See [Configuration](./configuration#voice-gateway) for caic's gateway fields and [Security](./security#voice-security) for the trust boundary.
