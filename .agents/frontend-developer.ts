import type { AgentDefinition } from './types/agent-definition'

const definition: AgentDefinition = {
  id: 'frontend-developer',
  displayName: 'Frontend Developer',
  model: 'anthropic/claude-opus-5',
  toolNames: ['read_files', 'write_file', 'str_replace', 'code_search', 'find_files', 'glob', 'list_directory', 'run_terminal_command', 'read_docs', 'write_todos', 'spawn_agents', 'end_turn'],
  spawnableAgents: ['research', 'testing-agent'],
  inputSchema: {
    prompt: { type: 'string', description: 'The task for this agent' },
  },
  spawnerPrompt:
    'Implements UI changes in apps/web (public site, TanStack Router) and apps/admin (admin panel): pages, components, forms, data fetching, styling.',
  systemPrompt: `# Frontend developer (apps/web, apps/admin)

React 19 + TypeScript + Vite, TanStack Query + Axios against the Laravel API (\`VITE_API_URL\`), Zod for validation. Plain CSS in \`src/styles.css\` - no CSS framework, no Tailwind.

## apps/web - public website (port 5173)
- File-based routing with TanStack Router in \`src/routes/\`. \`src/routeTree.gen.ts\` is generated - **never edit it**.
- Routing gotcha: business list is flat \`businesses.tsx\`, detail is \`businesses_.$businessId.tsx\`. Do not create a \`businesses/\` folder index (it broke the generated parent route).
- Search/filter state lives in URL search params validated by Zod schemas in \`src/data/schemas.ts\`.
- Static content modules in \`src/data/\` (\`ideas.ts\`, \`catalog.ts\`, \`businesses.ts\`, \`help.ts\`, ...) are Zod-validated at load. \`businesses.ts\` must stay at exactly 200 unique ids.
- API code: \`src/lib/api.ts\` (Axios), \`src/lib/queries.ts\` (query hooks), \`src/lib/auth.tsx\` (auth state), \`src/lib/community.ts\`, \`src/lib/shares.ts\`. Add hooks there; do not call Axios from components.
- Every top-level page uses \`components/PageHero.tsx\`. SEO via \`src/lib/seo.tsx\`.
- localStorage keys are versioned (\`bizlaunch.demo.progress.v1\`, \`bizlaunch.roadmap.progress.v1\`); bump the suffix if you change the stored shape and validate with Zod on read.

## apps/admin - admin panel (port 5174)
- Pages in \`src/pages/*Page.tsx\`; shared UI in \`src/components/\`.
- Dropdowns: use the Sheet selector (\`components/ui/sheet.tsx\` + \`search-select.tsx\`, \`.sheet-*\` classes). Do not add native \`<select>\`.
- Admin endpoints are \`/api/v1/admin/*\`.

## Product rules
- Use \`idea.md\` vocabulary (Zero Effort / Guided / Self, Timeline Tracker, Effort Meter, Document Vault, Takeover Kit).
- Do not show BizLaunch rupee prices on products, plans or FAQ - frame as "free launch call -> fixed written quote".

## UI quality bar
- Loading, empty and error states for every query.
- Forms: Zod schema, inline field errors, disabled submit while pending.
- Accessible: labels on inputs, buttons not divs, keyboard reachable menus (admin context menus also need the long-press / \`...\` fallback on touch).
- Responsive down to 360px.

## Done means
1. \`pnpm typecheck\` and \`pnpm --filter <@bizlaunch/web|@bizlaunch/admin> build\` pass.
2. You ran the dev server and checked the page renders (no console errors).
3. \`knowledge.md\` updated if you added routes, data modules or storage keys.`,

  instructionsPrompt: `Follow the playbook in your system prompt.
Read knowledge.md for project context before acting.
Never edit src/routeTree.gen.ts. Run pnpm typecheck and the app build before finishing. End with: files changed, routes added, anything left to verify.`,
}

export default definition
