// An in-memory web for tests: serves fixture folders under made-up origins, with or
// without CORS headers, so no test touches the network.
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

/**
 * A fake fetch over a map of URL -> {status, body, cors}.
 */
export class FakeWeb {
  constructor() {
    this.files = new Map();
    this.requests = [];
    this.browser = false;
    this.origin = "https://agentlint.test";
  }

  /**
   * Serve every file in a folder under a base URL.
   *
   * :param base: Such as "https://good.test/agents".
   * :param folder: A local folder.
   * :param cors: Whether to send Access-Control-Allow-Origin: *.
   */
  async mount(base, folder, cors = true) {
    const walk = async (dir) => {
      for (const name of await readdir(dir)) {
        const full = path.join(dir, name);
        if ((await stat(full)).isDirectory()) {
          await walk(full);
        } else {
          const rel = path.relative(folder, full).split(path.sep).join("/");
          this.put(`${base}/${rel}`, await readFile(full, "utf8"), { cors });
        }
      }
    };
    await walk(folder);
  }

  put(url, body, { status = 200, cors = true } = {}) {
    this.files.set(url, { status, body, cors });
  }

  /**
   * The fetch function. In browser mode a cross-origin file without CORS throws
   * TypeError, as a browser does.
   */
  fetch = async (url, init = {}) => {
    this.requests.push({ url: String(url), init });
    const file = this.files.get(String(url));
    const crossOrigin = new URL(String(url)).origin !== this.origin;
    if (this.browser && crossOrigin && (!file || !file.cors)) {
      throw new TypeError("Failed to fetch");
    }
    if (!file) {
      return new Response("not found", { status: 404 });
    }
    const headers = file.cors ? { "Access-Control-Allow-Origin": "*" } : {};
    return new Response(file.body, { status: file.status, headers });
  };
}
