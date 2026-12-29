---
# Task workflow
description: Create a coding agent task in caic, follow and steer its work, review the diff, push the branch, and check token usage from a desktop or phone.
---

# Task workflow

A task is a conversation with a coding agent in its own container. You choose the repositories and starting branches, then follow the work until you are ready to push the result.

## Create a task

1. Select one or more repositories from your configured root.
2. Choose a starting branch for each repository. caic adopts an available local branch with an upstream, or creates a task branch from your selection.
3. Choose a harness and model. Available models depend on the installed harness and its credentials.
4. Enter a concrete prompt and send it.

caic titles the task from your prompt and updates the title as the work changes. To set your own, click the title at the top of the open task, type, and press `Enter`. caic keeps a title that you set. Clear it to have caic write one again.

Use **Settings** to choose the default runtime, image, CPU settings, caches, and host mounts. Each task keeps the runtime it was created with. Sudo needs Docker; rootless Podman does not support it.

The agent edits repository copies inside the container. Your host checkout stays separate. Multi-repository tasks share one conversation and container. caic lists the repository you selected first, then the others by path.

## Follow and steer the work

The transcript streams agent text and tool calls. Finished turns collapse to one row with the prompt, a count of the tools it used, and the subagents that ran. A collapsed tool call says what it did, such as a command's description or the lines an edit changed. Expand it to inspect its arguments and result, or select a file path to open the file beside the conversation. Subagent and background-command cards show the activity the harness reports, including outcomes when available. The task header lists **Loaded skills** for the current context. The list resets after context compaction or a clear, while earlier loads stay linked in the transcript. Expand a past context to review its previous skills. Its duration opens the context's [Performance view](#inspect-usage-and-resources), which reports why the context ended and the context sizes that compaction reported.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-detail-light.webp" dark="/screenshots/frontend/desktop/task-detail-dark.webp" alt="Task transcript with streamed agent output, tool calls, repository state, and a message composer" :width="1280" :height="800" />
  <figcaption>Send a follow-up when the agent finishes a turn.</figcaption>
</figure>

Follow the agent while it runs. When a task waits for another message or asks a structured question, respond to continue. A message you send while the agent works is queued and delivered after the current turn; later messages append to the same queued prompt. Choose **Edit**, or press `Arrow Up` in an empty composer, to move the queued prompt back into the composer. When the harness retries a dropped model request, for example a Codex stream reconnect, the transcript shows the retry notice. Agents can also render interactive widgets in the conversation.

The **Full screen** button in the task header expands the conversation to the whole window and hides the surrounding chrome. Your draft and focus stay in place, and closing a task view returns to the same presentation.

When your browser allows notifications from caic, it tells you when a task is ready for you or a provider quota is available again, also while the caic tab is hidden. A task that became ready while the connection was down notifies you when caic reconnects. caic keeps the hidden tab's task list connected only when notifications are allowed.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-running-light.webp" dark="/screenshots/frontend/desktop/task-running-dark.webp" alt="Running agent task with streamed output and tool activity" :width="1280" :height="800" />
  <figcaption>Watch tool activity and output as the agent works.</figcaption>
</figure>

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-ask-light.webp" dark="/screenshots/frontend/desktop/task-ask-dark.webp" alt="A task asking a structured question with selectable answers" :width="1280" :height="800" />
  <figcaption>Choose an answer or add your own response.</figcaption>
</figure>

When an agent presents a plan, review it before continuing.

### Follow subagents

When an agent delegates work, the conversation keeps one row per subagent run with its status, model, and time. Select a row to open that subagent beside the conversation, with its prompt, live transcript, and result. A subagent that the agent resumes stays one conversation with a turn for each run. The line above the transcript shows the subagent's model, effort, and the context its latest API call used, each when the harness reports it.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-subagent-light.webp" dark="/screenshots/frontend/desktop/task-subagent-dark.webp" alt="A subagent's two turns open beside the conversation that delegated the work, which lists five subagent runs with their models and times, two of them still running" :width="1280" :height="800" mobile-light="/screenshots/frontend/mobile/task-subagent-light.webp" mobile-dark="/screenshots/frontend/mobile/task-subagent-dark.webp" :mobile-width="390" :mobile-height="844" />
  <figcaption>Read what a subagent did without losing your place in the conversation.</figcaption>
</figure>

Step through the task's subagents with the arrow buttons or the `←` and `→` keys. The subagent count in the task header lists all of them, including those in collapsed turns. The view has its own URL, so you can link to one subagent. What it shows depends on what the harness reports.

### Background work

Task cards show running background commands, subagents, and watches as icons beside the model, and a failed turn's error while the task waits. Hover over or tap the icons to list each running item by name. An Antigravity command that is still running when its turn ends becomes a background command. The task stays running until agy reports the command's end and finishes the turn that it wakes, and the late output attaches to the command's original row.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-background-light.webp" dark="/screenshots/frontend/desktop/task-background-dark.webp" alt="A running task with a background command, a watch, and a background subagent, counted by icons on its task card" :width="1280" :height="800" />
  <figcaption>Background work keeps a task running and stays visible on its card and below the conversation.</figcaption>
</figure>

Agent links to generated images and files open in a document pane beside the conversation. Prompt images appear as thumbnails and open in the same pane. caic serves them from the task log, so they survive reloads. The conversation stays mounted while you read, and app-viewport full screen hides the surrounding chrome. caic previews Markdown with relative links and images, PDFs, audio, video, bounded text, and CAD models: STL, STEP or STP, compressed STEP, and 3MF with filament colors and printing plates where the file provides them. Mermaid diagrams render inline in Markdown. Other files offer a raw download. A file link with a line suffix, such as `#L10`, `:10`, or `&line=10`, opens the file with that line highlighted. A `conversation://` link opens the caic task that holds that conversation. Otherwise, inside an active Antigravity task, it opens that agy conversation's transcript in the document pane. Text previews and diffs offer a word wrap button in their toolbar; unwrapped source is the default. Long file paths shorten from the left so the filename stays visible. On mobile, the task and document use separate views; use the browser's back action or `Escape` to close a view. These files depend on the task's retained runtime, so save artifacts you need before purging it.

### Find a task in the list

The task list groups tasks under the first repository of each. The other repositories of a task also get a heading, without the task, so you can see their CI status. When a check fails on a repository's default branch, its heading shows **Fix CI**, which starts a task to repair it.

Repositories without a running or waiting task keep their **Stopped** section collapsed when the page loads. Expand it to find a task to [revive](./recovery#revive-a-retained-task).

## Review and push

Open a repository's changes from the task card or task view. Check commit history, missing upstream commits, and file diffs. Expand individual files to read their changes.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-repository-changes-light.webp" dark="/screenshots/frontend/desktop/task-repository-changes-dark.webp" alt="Repository changes view with commit history and an expanded code diff" :width="800" :height="720" />
  <figcaption>Review the work in each repository before pushing.</figcaption>
</figure>

Choose the appropriate push action to send a task branch to its remote, or squash-push the changes to the default branch. caic scans for common secrets before pushing; treat this as a safety net, not a guarantee. When the repository has a pre-push hook, caic runs it inside the task container against the commit being pushed, and a rejection stops the push. The task timeline shows each push as one entry with the hook's output; cancel a running push from that entry. A multi-repository push can succeed for some repositories and fail for others. When a push stops after Git updated some branches, the result lists each confirmed repository, branch, and commit. Inspect the result before retrying.

The changes view lists initialized submodules, including nested ones, under their repository with their own status and file diffs. Task cards show how many submodules changed beside the file totals. caic compares a detached submodule with the commit that its parent repository pins, so changes that a push already published leave the card once the parent advances. A push first publishes each changed submodule commit that the pushed commits pin. It goes to the submodule's remote under the task branch name, even when you squash-push the repository to its default branch. caic refuses a push that changes a submodule's source URL.

An agent can also clone or create a repository under `~/src` that caic does not synchronize to your machine. The repository list shows those with changed files or unpushed commits after the task's own, and a broken-link icon in the task header marks them. **Task info** lists all of them with their branch, path, and remote. Push that work from inside the container before you purge the task.

[GitHub](./github) and [GitLab](./gitlab) integration provide pull request or merge request creation and CI monitoring. Check your forge setup before enabling automatic CI repair or PR creation in **Settings**.

## Inspect usage and resources

Open a task's **Performance** view from the stats icon in the task header or the resource indicator on its task card. It shows token usage, cost, tool timing, sampled container resources, and the task's configured CPU ceiling when the runtime reports it. Task CPU usage stays aggregate because the runtime stream has no per-CPU breakdown, and an explicit ceiling excludes inherited cgroup limits and process affinity. The process view shows running processes in a continuous tree.

Performance starts with the turns and subagents of the task by the clock, so you can see which subagents ran side by side and which one held up the rest. Long pauses are shortened. The table below gives the time, tokens, and cost of each subagent run, where `≥` marks a lower bound and `—` a value the harness does not report. Select a bar to open its turn or subagent.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-performance-light.webp" dark="/screenshots/frontend/desktop/task-performance-dark.webp" alt="Performance view with three turns and five subagent runs, two still running, on one time axis, above a table of each run's time, tokens, and cost" :width="1280" :height="800" mobile-light="/screenshots/frontend/mobile/task-performance-light.webp" mobile-dark="/screenshots/frontend/mobile/task-performance-dark.webp" :mobile-width="390" :mobile-height="844" />
  <figcaption>Compare what each subagent took and what it cost.</figcaption>
</figure>

A **Turn durations** strip leads to each turn's view, and the duration at the end of each transcript turn opens it directly. The turn view shows:

- A timeline of model, tool, subagent, subagent tool, and background spans, plus an **Awaiting you** lane while the agent waits for your answer to its question. Activate a span to reveal and open its transcript item.
- Tokens for each model call, with context size against the context window.
- Time spent in each tool.
- CPU and memory lanes from the retained resource samples.
- Exact tables for the spans, calls, and turn details.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-turn-light.webp" dark="/screenshots/frontend/desktop/task-turn-dark.webp" alt="Turn view with a timeline of model, tool, subagent, and background spans above CPU and memory lanes and tokens per API call" :width="1280" :height="800" mobile-light="/screenshots/frontend/mobile/task-turn-light.webp" mobile-dark="/screenshots/frontend/mobile/task-turn-dark.webp" :mobile-width="390" :mobile-height="844" />
  <figcaption>See where a turn spent its time and how its context grew.</figcaption>
</figure>

Turn time excludes the time the agent only waits for your answers. Work that continues beside an open question, such as a background subagent, still counts. While a running turn only waits for an answer, its time stops and its label reads "awaiting you". A running turn grows live. Use the previous and next buttons, or `←` and `→`, to step between turns. A past context's duration opens its context view with why it ended, its context size at the end of each turn, and its turn totals. When the harness reports no cost, caic estimates it from built-in token prices, and the turn details name the cost source.

The account menu's **Monitoring** page groups three sections. **Usage** shows cross-task daily trends with range and subject filters. **System** shows whole-machine CPU, memory, network, and filesystem history and any sampling error, and refreshes as new host measurements arrive. **Metrics** lists server operation measurements with counts, percentiles, and observed ranges. Whole-machine health also appears in the header as always-visible CPU and memory icons. Green means below 80%, orange means 80% or more, red means 90% or more, and gray means a sampling error or disconnected updates. The icons open **Monitoring > System**.

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-stats-light.webp" dark="/screenshots/frontend/desktop/task-stats-dark.webp" alt="Task statistics showing token usage, reported cost, and tool timing" :width="1280" :height="800" />
  <figcaption>Compare token composition and time spent in tools.</figcaption>
</figure>

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/task-resources-light.webp" dark="/screenshots/frontend/desktop/task-resources-dark.webp" alt="Task resource history with CPU, memory, network throughput, and writable disk usage charts" :width="1280" :height="800" mobile-light="/screenshots/frontend/mobile/task-resources-light.webp" mobile-dark="/screenshots/frontend/mobile/task-resources-dark.webp" :mobile-width="390" :mobile-height="844" />
  <figcaption>Inspect sampled container resources. Network charts show receive and send rates.</figcaption>
</figure>

<figure class="docs-figure">
  <ThemedScreenshot light="/screenshots/frontend/desktop/usage-light.webp" dark="/screenshots/frontend/desktop/usage-dark.webp" alt="Cross-task usage dashboard with daily token and cost trends" :width="1280" :height="800" />
  <figcaption>Compare usage across tasks and days.</figcaption>
</figure>

When host CPU or memory is under pressure, the task list colors the tasks that contribute most to it. The busiest task takes the host's level. The next task is colored orange when it uses at least 5% of the host's capacity, and each later task also needs at least half the usage of the task before it.

### Measurement cadence

Host measurements refresh every five seconds while a task works and every thirty seconds when all tasks are idle. A working container streams its resource measurements continuously, and an idle container refreshes every thirty seconds. A task with running background work keeps the active cadence while it waits or asks for input.

The **Disk** chart shows the task container's writable layer. It refreshes every five minutes while the task is active and every fifteen minutes while it is idle, and caic measures a container right away when its task starts or stops. Before the first measurement, the chart reads **Waiting for first measurement**. When no measurement is possible, it reads **Unavailable**. caic measures the layer directly on the host when it can; otherwise it uses the writable-layer size that Docker or Podman reports. With more than one runtime, each runtime's readings appear as it finishes measuring. A stopped task keeps its last measurement, also across a server restart, and a revived task shows it until a new run supplies a fresh reading.

### CPU throttling under memory pressure

When host memory stays at 80% or more for five seconds, or caic gets no valid host memory reading for 30 seconds, caic lowers the CPU quota of every running task whose quota is above one CPU. The reduced quota is half the normal quota, rounded down to whole CPUs, and at most two CPUs. A task with a 6-CPU quota runs with 2 CPUs, and a task with a 3-CPU quota runs with 1. caic restores the normal quotas after host memory stays below 75% for 15 seconds.

A throttle badge on the task card's resource indicator and on the task header's Performance icon shows a reduced task. The CPU chart in the Performance view shades the periods when throttling took effect.

Provider cards show available quota information. Support and freshness vary by provider; an unknown balance does not mean unlimited capacity.

## Work from your phone

The web app adapts to mobile browsers. Open a task to read results, send a message, or review changes. Connect the separate [Go Mode app](./android) for native capabilities.

<figure class="docs-figure docs-figure--phone">
  <ThemedScreenshot light="/screenshots/frontend/mobile/task-detail-light.webp" dark="/screenshots/frontend/mobile/task-detail-dark.webp" alt="Mobile caic task conversation and follow-up controls" :width="390" :height="844" />
  <figcaption>The same task conversation in a mobile browser.</figcaption>
</figure>

## Keyboard navigation

Press `?` or `F1` to open the shortcut reference. Arrow keys navigate task cards, `Page Up` and `Page Down` switch tasks, and `Tab` moves between task controls and the composer. Press `F4` to toggle [voice mode](./voice).

When work stops unexpectedly or reaches a quota limit, use [Recovery and handoffs](./recovery).
