import { PROJECTS, SECTIONS } from '../data/portfolioData.js';

/**
 * Safely registers a compact set of WebMCP tools when supported by the host
 * (document.modelContext or navigator.modelContext), without throwing on
 * unsupported browsers or non-origin-trial environments.
 */
export function registerPortfolioWebMcpTools({
  onNavigate,
  onOpenProject,
  onSetTheme,
  onSetReducedMotion,
}) {
  const modelContext =
    (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext) ||
    null;

  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    return () => {};
  }

  const sectionIds = SECTIONS.map((s) => s.id);
  const projectIds = PROJECTS.map((p) => p.id);

  const tools = [
    {
      name: 'navigate_section',
      description: 'Scroll smoothly to a section of Matin Imam portfolio.',
      inputSchema: {
        type: 'object',
        properties: {
          sectionId: {
            type: 'string',
            enum: sectionIds,
            description: 'Target section ID (hero, experience, projects, skills, contact).',
          },
        },
        required: ['sectionId'],
      },
      execute: ({ sectionId }) => {
        if (!sectionIds.includes(sectionId)) {
          return { ok: false, error: 'Unknown sectionId' };
        }
        onNavigate?.(sectionId);
        return { ok: true, navigatedTo: sectionId };
      },
    },
    {
      name: 'list_projects',
      description: 'List Matin Imam featured projects with stack and primary URL.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: () => ({
        projects: PROJECTS.map((p) => ({
          id: p.id,
          title: p.title,
          year: p.year,
          subtitle: p.subtitle,
          stack: p.stack,
          url: p.liveUrl || p.codeUrl,
        })),
      }),
    },
    {
      name: 'open_case_study',
      description: 'Open the detailed case-study drawer for a featured project.',
      inputSchema: {
        type: 'object',
        properties: {
          projectId: {
            type: 'string',
            enum: projectIds,
            description: 'Project identifier.',
          },
        },
        required: ['projectId'],
      },
      execute: ({ projectId }) => {
        const found = PROJECTS.find((p) => p.id === projectId);
        if (!found) {
          return { ok: false, error: 'Unknown projectId' };
        }
        onOpenProject?.(found);
        return {
          ok: true,
          project: {
            id: found.id,
            title: found.title,
            caseStudy: found.caseStudy,
          },
        };
      },
    },
    {
      name: 'set_theme',
      description: 'Switch the portfolio theme between light and dark modes.',
      inputSchema: {
        type: 'object',
        properties: {
          mode: {
            type: 'string',
            enum: ['light', 'dark', 'toggle'],
          },
        },
        required: ['mode'],
      },
      execute: ({ mode }) => {
        onSetTheme?.(mode);
        return { ok: true, requestedMode: mode };
      },
    },
    {
      name: 'set_lite_mode',
      description: 'Enable or disable 3D Lite Mode for reduced motion and lower GPU usage.',
      inputSchema: {
        type: 'object',
        properties: {
          mode: {
            type: 'string',
            enum: ['on', 'off', 'toggle'],
          },
        },
        required: ['mode'],
      },
      execute: ({ mode }) => {
        onSetReducedMotion?.(mode);
        return { ok: true, requestedMode: mode };
      },
    },
  ];

  const registeredNames = [];
  for (const tool of tools) {
    try {
      modelContext.registerTool(tool);
      registeredNames.push(tool.name);
    } catch {
      // Silently ignore unsupported signature or origin-trial restrictions
    }
  }

  return () => {
    if (typeof modelContext.unregisterTool !== 'function') return;
    for (const name of registeredNames) {
      try {
        modelContext.unregisterTool(name);
      } catch {
        // Ignore cleanup errors
      }
    }
  };
}
