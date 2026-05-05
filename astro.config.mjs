// @ts-check

import starlight from "@astrojs/starlight";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import starlightLlmsTxt from "starlight-llms-txt";
import starlightOpenAPI from "starlight-openapi";
import starlightVersions from "starlight-versions";
import starlightBlog from "starlight-blog";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
	site: "https://kave-io.github.io/docs",
	base: "/docs",
	integrations: [
		sitemap(),
		starlight({
			title: "Kave",
			defaultLocale: "root",
			locales: {
				root: { label: "English", lang: "en" },
				fa: { label: "فارسی", lang: "fa-IR", dir: "rtl" },
			},
			description: "Local-first control plane for AI agents.",
			head: [
				{
					tag: "link",
					attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" },
				},
				{
					tag: "link",
					attrs: {
						rel: "preconnect",
						href: "https://fonts.gstatic.com",
						crossorigin: "",
					},
				},
				{
					tag: "link",
					attrs: {
						rel: "stylesheet",
						href: "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Fira+Sans:wght@300;400;500;600;700&display=swap",
					},
				},
				{
					tag: "meta",
					attrs: { property: "og:image", content: "/og-default.png" },
				},
				{
					tag: "meta",
					attrs: { name: "twitter:card", content: "summary_large_image" },
				},
			],
			logo: {
				src: "./src/assets/kave-full.webp",
				alt: "Kave",
				replacesTitle: true,
			},
			favicon: "/favicon.ico",
			social: [
				{
					icon: "github",
					label: "GitHub",
					href: "https://github.com/kave-io/kave",
				},
				{
					icon: "discord",
					label: "Discord",
					href: "https://discord.gg/kave",
					// TODO confirm Discord URL
				},
				{
					icon: "x.com",
					label: "X",
					href: "https://x.com/kave_io",
					// TODO confirm X URL
				},
			],
			editLink: {
				baseUrl: "https://github.com/kave-io/kave/edit/main/docs/",
			},
			lastUpdated: true,
			customCss: ["./src/styles/custom.css", "./src/styles/global.css"],
			components: {
				Header: "./src/components/Header.astro",
				Hero: "./src/components/Hero.astro",
			},
			expressiveCode: {
				plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
			},
			sidebar: [
				{ label: "Get started", autogenerate: { directory: "get-started" } },
				{
					label: "Core concepts",
					collapsed: true,
					autogenerate: { directory: "concepts" },
				},
				{
					label: "Guides & tutorials",
					collapsed: true,
					autogenerate: { directory: "guides" },
				},
				{
					label: "CLI reference",
					collapsed: true,
					autogenerate: { directory: "cli" },
				},
				{
					label: "Configuration",
					collapsed: true,
					autogenerate: { directory: "config" },
				},
				{
					label: "HTTP API",
					collapsed: true,
					autogenerate: { directory: "api" },
				},
				{
					label: "SDKs",
					collapsed: true,
					autogenerate: { directory: "sdks" },
				},
				{
					label: "Connectors",
					collapsed: true,
					items: [
						{ label: "Overview", link: "/connectors/" },
						{
							label: "LLMs",
							collapsed: true,
							autogenerate: { directory: "connectors/llm" },
						},
						{
							label: "Frameworks",
							collapsed: true,
							autogenerate: { directory: "connectors/frameworks" },
						},
						{
							label: "Protocols",
							collapsed: true,
							autogenerate: { directory: "connectors/protocols" },
						},
						{
							label: "Tools",
							collapsed: true,
							autogenerate: { directory: "connectors/tools" },
						},
					],
				},
				{
					label: "Operations & self-hosting",
					collapsed: true,
					autogenerate: { directory: "operations" },
				},
				{
					label: "Changelog",
					link: "/changelog/",
				},
			],
			plugins: [
				// TODO: Configure starlightVersions when we have multiple versions
				// starlightVersions({
				//   versions: [
				//     {
				//       label: "v0",
				//       slug: "v0",
				//     },
				//   ],
				// }),
				starlightBlog({
					title: "Changelog",
					prefix: "changelog",
					authors: {
						ali: {
							name: "Ali Julaee Rad",
							email: "alijrad.dev@gmail.com",
						},
					},
				}),
				starlightOpenAPI([
					{
						base: "/api/reference/",
						label: "API Reference",
						// TODO replace with real spec
						schema: "./src/assets/openapi.yaml",
					},
				]),
				starlightLlmsTxt({
					projectName: "Kave",
					description:
						"Local-first control plane for AI agents — CLI, SDKs, API, and self-hosting docs.",
				}),
			],
		}),
	],

	vite: {
		plugins: [tailwindcss()],
	},
});
