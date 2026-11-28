// The checks AgentLint runs, with the spec section each one comes from and how to fix a
// failure. Levels follow RFC 2119 words in the MVP spec (Profile 0.2, 6 November 2026):
// "must" failures block Stage One conformance, "should" failures are warnings, and "may"
// items are informational.

/**
 * One entry per check id. `spec` names the section of
 * docs/worldwide_agentic_web_mvp_spec.md that the check enforces.
 */
export const RULES = {
  "URL-01": {
    level: "must",
    title: "Network URL names one network over HTTPS",
    spec: "3.2 Protocol for Loading a Peer Agent Site (Reference)",
    fix: "Publish the network at https://<host>/<folder>/<network_name>, where <folder> holds agent-manifest.json. Plain http is only acceptable on localhost or 127.0.0.1.",
  },
  "MAN-01": {
    level: "must",
    title: "agent-manifest.json is published at the site base",
    spec: "3.3 Minimum Public Files",
    fix: "Serve agent-manifest.json from the folder that the network URL names, with a public GET and HTTP 200.",
  },
  "MAN-02": {
    level: "must",
    title: "Other origins can read agent-manifest.json (CORS)",
    spec: "3.4 Browser Origin Requirements",
    fix: "Send `Access-Control-Allow-Origin: *` on agent-manifest.json. On Netlify or Cloudflare Pages use a _headers file; on GitHub Pages the header is already sent; on Apache use `Header set Access-Control-Allow-Origin \"*\"` for the file.",
  },
  "MAN-03": {
    level: "must",
    title: "agent-manifest.json is valid JSON",
    spec: "3.3 Minimum Public Files",
    fix: "Make the manifest a single JSON object. Validate it with `node -e \"JSON.parse(require('fs').readFileSync('agent-manifest.json','utf8'))\"`.",
  },
  "MAN-04": {
    level: "must",
    title: "Each manifest network has name, front_man and hocon",
    spec: "3.3 Minimum Public Files",
    fix: "Give every entry in `networks` a `name`, the `front_man` agent name and a `hocon` path to the resolved network definition.",
  },
  "MAN-05": {
    level: "must",
    title: "The requested network name matches a manifest entry exactly",
    spec: "3.2 Protocol for Loading a Peer Agent Site (Published network resolution)",
    fix: "The last path segment of the network URL must equal a `networks[].name` in the manifest, character for character. Runtimes must not fall back to another network.",
  },
  "MAN-06": {
    level: "must",
    title: "The manifest publishes LLM router metadata",
    spec: "3.3 Minimum Public Files; 4 Tenet Three: Pluggable Inference",
    fix: "Add `llm_router` with a `base_url` (the default router) and, if you offer BYOK, a `byok_router`. Never put a key in it.",
  },
  "MAN-07": {
    level: "must",
    title: "The manifest publishes a peer policy",
    spec: "1 Scope (peer-policy metadata); 3.3 Minimum Public Files",
    fix: "Add `peer_policy` (for example `{\"mode\": \"closed\"}`) and an `allowed_peers` list of origins your network may contact.",
  },
  "MAN-08": {
    level: "should",
    title: "Peer policy is closed with explicit allowed peers",
    spec: "5 Cross Cutting Security and Privacy Requirements",
    fix: "Use `peer_policy.mode: \"closed\"` and list each partner and MCP origin in `allowed_peers`, so a model cannot steer the runtime to arbitrary sites.",
  },
  "NET-01": {
    level: "must",
    title: "The network definition is published",
    spec: "3.2 Protocol (Definition fetch); 3.3 Minimum Public Files",
    fix: "Serve the file named by `hocon` with HTTP 200. Relative paths resolve against the folder holding agent-manifest.json.",
  },
  "NET-02": {
    level: "must",
    title: "Other origins can read the network definition (CORS)",
    spec: "3.3 Minimum Public Files; 3.4 Browser Origin Requirements",
    fix: "Send `Access-Control-Allow-Origin: *` on the network definition file, exactly as on the manifest.",
  },
  "NET-03": {
    level: "must",
    title: "The network definition parses as resolved, data-only HOCON/JSON",
    spec: "2 Tenet One; 2.2 Portable Data Profile",
    fix: "Publish the fully resolved JSON form (for example <network>.network.json). Remove `include` directives and `${...}` substitutions before publishing.",
  },
  "NET-04": {
    level: "must",
    title: "The network passes the reference runtime's validator",
    spec: "3.1 Minimum Runtime Behavior (Parse and validate)",
    fix: "Fix every reported error: duplicate or missing agent references, an invalid front agent, or unsupported executable definitions. A runtime refuses the whole network otherwise.",
  },
  "NET-05": {
    level: "must",
    title: "The manifest front_man is the network's front agent",
    spec: "1.2 Terms (Front agent); 3.3 Minimum Public Files",
    fix: "Set `front_man` in the manifest to the agent that no other agent calls (the network's entry point).",
  },
  "NET-06": {
    level: "must",
    title: "Every agent has a function description and a tools list",
    spec: "2.1 Minimum Network Content (Internal Agent definitions)",
    fix: "Give each agent `function.description` and `tools` (an empty list is fine). LLM agents also need `instructions`.",
  },
  "NET-07": {
    level: "should",
    title: "Callable agents expose JSON Schema inputs",
    spec: "2.1 Minimum Network Content (Invocation schemas)",
    fix: "Give each agent `function.parameters` as a JSON Schema object, for example `{\"type\":\"object\",\"properties\":{\"request\":{\"type\":\"string\"}},\"required\":[\"request\"]}`.",
  },
  "NET-08": {
    level: "must",
    title: "No server-only executable tools",
    spec: "2.2 Portable Data Profile",
    fix: "Replace `class`/`toolbox` coded tools with an MCP URL, a registered site action, or a declared coded-tool bundle.",
  },
  "NET-09": {
    level: "must",
    title: "External peers and MCP servers are allowed by the peer policy",
    spec: "2.1 (External capabilities); 5 (Fail closed)",
    fix: "Add the origin of every external network URL and MCP server the agents reference to `allowed_peers`, or remove the reference. Otherwise the runtime refuses the call.",
  },
  "NET-10": {
    level: "should",
    title: "At least two agents (front agent plus a specialist)",
    spec: "6 MVP Interoperability Checks",
    fix: "The interoperability checks start from a two-agent network. Add a specialist the front agent delegates to when it has separate knowledge or a separate workflow.",
  },
  "NET-11": {
    level: "should",
    title: "Agents are grounded (no demo mode, no invented results)",
    spec: "2.2 Portable Data Profile; 3.1 (Use grounded capabilities)",
    fix: "Remove `demo_mode` and any instruction to make up realistic answers. Ground answers in site actions or MCP tools.",
  },
  "NET-12": {
    level: "should",
    title: "The front agent knows what to do when another site runs it",
    spec: "3.2 Protocol (Local execution)",
    fix: "When another site loads your network, your website_* tools are absent. Add a rule telling the front agent to describe what the site offers and point to its page instead of reporting a missing integration.",
  },
  "NET-13": {
    level: "should",
    title: "The network names a model hint",
    spec: "2.1 Minimum Network Content (Model settings)",
    fix: "Set `llm_config.model_name` so callers without a model preference have a tested default.",
  },
  "NET-14": {
    level: "may",
    title: "Private context (sly_data) fields are explicitly allowed",
    spec: "2.1 (Private context rules); 5 (Private context by exception)",
    fix: "If agents rely on sly_data, list each forwarded field under `allow` rules. With none listed, nothing passes between networks, which is the safe default.",
  },
  "LNK-01": {
    level: "should",
    title: "links.json is published and readable by other origins",
    spec: "3.3 Minimum Public Files (links.json)",
    fix: "Publish links.json next to the manifest, for example `{\"version\": 1, \"networks\": {\"<network>\": {}}}`, with `Access-Control-Allow-Origin: *`.",
  },
  "LNK-02": {
    level: "should",
    title: "links.json bindings point to valid peer-network URLs",
    spec: "3.3 Minimum Public Files (Example peer-network link map)",
    fix: "Each binding must be an http(s) URL ending in the peer network's name, using https except on localhost.",
  },
  "SEC-01": {
    level: "must",
    title: "No credentials in published artifacts",
    spec: "4 (Credential handling); 1.1 (published HOCON is public)",
    fix: "Remove the key from the manifest, network and links files, rotate it at the provider, and let visitors bring their own key (BYOK) or use a server-side router.",
  },
  "BRG-01": {
    level: "should",
    title: "The action bridge page loads for callers",
    spec: "7 Extensions (Cross-site browser actions)",
    fix: "If the manifest declares `actions.bridge`, publish that page. Callers load it in a hidden frame before running the network.",
  },
  "DSC-01": {
    level: "may",
    title: "Optional .well-known discovery metadata",
    spec: "3.3 (Optional discovery metadata)",
    fix: "Optionally publish `.well-known/nsdeploy.json` so crawlers and registries can find your networks.",
  },
};

/**
 * The order in which checks are shown, grouped by the file they look at.
 */
export const RULE_ORDER = Object.keys(RULES);
