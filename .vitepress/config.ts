// caic and md documentation navigation, search, canonical URLs, and static publishing.
import { createHash } from "node:crypto";
import { glob, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";

const origin = "https://docs.caic.xyz";
export default defineConfig({
  title: "caic docs",
  description: "Run, review, and recover parallel coding tasks with caic and md.",
  cleanUrls: true,
  sitemap: { hostname: origin },
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["link", { rel: "llms-index", type: "text/plain", href: "/llms.txt" }],
    ["meta", { property: "og:type", content: "website" }],
    // The caic.xyz repository renders this image. X falls back to it without a twitter:image tag.
    ["meta", { property: "og:image", content: "https://caic.xyz/social/og.png" }],
    ["meta", { property: "og:image:type", content: "image/png" }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    [
      "meta",
      { property: "og:image:alt", content: "Your agents. Your machine. The caic task list with four coding tasks" },
    ],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],
  transformHead({ pageData, description }) {
    const path = pageData.relativePath.replace(/(?:index)?\.md$/, "");
    return [
      ["link", { rel: "canonical", href: `${origin}/${path}` }],
      ["meta", { property: "og:url", content: `${origin}/${path}` }],
      ["meta", { property: "og:title", content: `${pageData.title || "caic and md"} | caic docs` }],
      ["meta", { property: "og:description", content: description }],
    ];
  },
  // VitePress puts inline scripts in every page, and one changes with the content: allow each by its hash.
  // TODO: Replace this hook with `metaChunk: true` once VitePress no longer marks that option experimental. It moves the
  // script that changes to a file; write the hashes of the remaining ones in public/_headers, and check in a browser
  // that no page violates the policy. Do the same in docs.gomode.dev and docs.mddb.app.
  async buildEnd({ outDir }) {
    const hashes = new Set<string>();
    for await (const page of glob(join(outDir, "**/*.html"))) {
      const html = await readFile(page, "utf8");
      for (const [, script] of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>(.+?)<\/script>/gs)) {
        hashes.add(`'sha256-${createHash("sha256").update(script).digest("base64")}'`);
      }
    }
    const headers = join(outDir, "_headers");
    const policy = await readFile(headers, "utf8");
    await writeFile(headers, policy.replace("{inline-script-hashes}", [...hashes].sort().join(" ")));
  },
  themeConfig: {
    logo: "/favicon.svg",
    siteTitle: "caic docs",
    nav: [
      { text: "caic", link: "/caic/" },
      { text: "md", link: "/md/" },
      { text: "Go Mode ↗", link: "https://docs.gomode.dev/" },
      { text: "Website ↗", link: "https://caic.xyz/" },
    ],
    sidebar: {
      "/caic/": [
        {
          text: "Start here",
          items: [
            { text: "Overview", link: "/caic/" },
            { text: "Installation", link: "/caic/installation" },
            { text: "Task workflow", link: "/caic/tasks" },
            { text: "Recovery and handoffs", link: "/caic/recovery" },
          ],
        },
        {
          text: "Connect and configure",
          items: [
            { text: "Configuration", link: "/caic/configuration" },
            { text: "GitHub", link: "/caic/github" },
            { text: "GitLab", link: "/caic/gitlab" },
            { text: "Voice", link: "/caic/voice" },
            { text: "MCP access", link: "/caic/mcp" },
            { text: "HTTP API", link: "/caic/api" },
            { text: "Go Mode on Android", link: "/caic/android" },
          ],
        },
        {
          text: "Understand the system",
          items: [
            { text: "Security", link: "/caic/security" },
            { text: "Architecture", link: "/caic/architecture" },
            { text: "Design", link: "/caic/design" },
          ],
        },
      ],
      "/md/": [
        {
          text: "Start here",
          items: [
            { text: "Overview", link: "/md/" },
            { text: "Installation", link: "/md/installation" },
            { text: "Commands", link: "/md/commands" },
          ],
        },
        {
          text: "Your containers",
          items: [
            { text: "Configuration", link: "/md/configuration" },
            { text: "Harnesses", link: "/md/harnesses" },
            { text: "Preinstalled tools", link: "/md/preinstalled-tools" },
            { text: "Tailscale", link: "/md/tailscale" },
            { text: "Security", link: "/md/security" },
          ],
        },
        {
          text: "Understand the system",
          items: [
            { text: "Architecture", link: "/md/architecture" },
            { text: "Design", link: "/md/design" },
          ],
        },
      ],
    },
    outline: [2, 3],
    socialLinks: [{ icon: "github", link: "https://github.com/caic-xyz" }],
    search: { provider: "local" },
    editLink: { pattern: "https://github.com/caic-xyz/docs.caic.xyz/edit/main/:path", text: "Improve this page" },
    footer: { message: "Your agents. Your machine.", copyright: "caic · AGPL-3.0, md · Apache 2.0" },
  },
  srcExclude: ["**/AGENTS.md", "**/AGENTS_INDEX.md", "**/CLAUDE.md", "**/README.md"],
  vite: {
    logLevel: "warn",
    plugins: [llmstxt({ title: "caic docs", description: "User documentation for caic and md." })],
  },
});
