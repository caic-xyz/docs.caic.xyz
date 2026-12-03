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

With glasses connected to a [Go Mode](https://docs.gomode.dev/guide/voice) client, ask to see your tasks. The glasses show the first eight tasks in list order, each with its number and title. Glasses that draw images, such as Halo, show a card with a status dot per task: amber when it waits for you, green while it works, red when it failed, and gray when it stopped. Other glasses, such as Even G2, show one line of text per task. The assistant does not read the list aloud.

Use the glasses' yes and no gestures to move to the next and previous page of tasks. On image cards, swipes also page. On text cards, swipes scroll lines within the page. The available gestures depend on the glasses and their firmware, and paging needs a Go Mode client with glasses input support. If the task list changes while you page, ask to see the tasks again.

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

The embedded gateway serves voice gateway v2 only. Update clients that still use `/api/voicegateway/v1` to v2 before you upgrade caic.

The gateway accepts only I-JSON: send voice messages in valid UTF-8 with unique object keys. It sends empty tool-call arguments as `{}`. caic's OAuth endpoints also require valid UTF-8 parameters and return `invalid_request` otherwise.

If you use browser voice with `mode = "external"` and the gateway is on a different origin from caic, upgrade the standalone gateway to Go Mode [v0.7.0](https://github.com/gomodedev/gomode/releases/tag/v0.7.0) or later before you upgrade caic. Earlier gateways, such as v0.6.0, do not allow the `X-Request-ID` and `Idempotency-Key` headers in CORS preflights, so the browser blocks voice requests.

## Network access

The embedded gateway's WebRTC audio needs a reachable UDP port. The default chooses an ephemeral port; the gateway can request a temporary UPnP mapping on a compatible router. To create a stable firewall rule, set a fixed port:

```toml
[voice-gateway]
mode = "embedded"
webrtc_udp_port = 3479
```

Allow that UDP port through your firewall. Signaling also needs access to the gateway's HTTP endpoint. A working HTTPS page does not prove that WebRTC UDP traffic can reach the gateway.

See [Configuration](./configuration#voice-gateway) for caic's gateway fields and [Security](./security#voice-security) for the trust boundary.
