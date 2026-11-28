// Registers AgentLint's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Every action wraps an App.page method that the page's own form also uses.
import { App } from "./app.js";
import { RULES } from "./lint/rules.mjs";

/**
 * AgentLint's site actions.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getReportAction());
    actions.register(SiteActions.checkSiteAction());
    actions.register(SiteActions.explainCheckAction());
    actions.register(SiteActions.searchSpecAction());
    actions.register(SiteActions.listDirectoryAction());
  }

  static getReportAction() {
    return {
      name: "get_report",
      description: "Read the page: the URL in the check field, whether a check is running, and the latest report (verdict, score, every check that did not pass with its fix, and the ids that passed).",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  static checkSiteAction() {
    return {
      name: "check_site",
      // A check sends requests to another site, which cannot be taken back, so the
      // visitor approves the destination first.
      description: "Check an agent network URL or site URL against the MVP spec. It reads that site's public files from the visitor's browser, so the browser asks the visitor to approve the site first. Shows the report on the page and returns it, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["url"],
        properties: {
          url: {
            type: "string",
            minLength: 1,
            maxLength: 2000,
            description: "The exact URL the visitor gave, or a networkUrl from website_list_directory.",
          },
        },
      },
      execute: (args) => App.page.checkSite(args.url),
    };
  }

  static explainCheckAction() {
    return {
      name: "explain_check",
      description: "Explain one AgentLint check: what it requires, why, how to fix it, the spec text it comes from and its result in the latest report.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: Object.keys(RULES), description: "A check id from the report, such as MAN-02." },
        },
      },
      execute: (args) => App.page.explainCheck(args.id),
    };
  }

  static searchSpecAction() {
    return {
      name: "search_spec",
      description: "Search the Worldwide Agentic Web MVP spec (Profile 0.2) by keywords. Returns the best matching sections' text.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 2, maxLength: 200, description: "Keywords, such as \"BYOK credential\" or \"links.json\"." },
          limit: { type: "integer", minimum: 1, maximum: 4, description: "How many sections. Leave out for 2." },
        },
      },
      execute: (args) => App.page.searchSpec(args.query, args.limit || 2),
    };
  }

  static listDirectoryAction() {
    return {
      name: "list_directory",
      description: "List known open agentic websites in AgentLint's directory, with each one's network URL.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.listDirectory(),
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
