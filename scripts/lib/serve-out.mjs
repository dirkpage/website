// A tiny static file server for a built site (out/), behaving like GitHub
// Pages: /x/ serves x/index.html, and anything missing gets 404.html with
// status 404. Used by the site check scripts.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

export async function startServer(dir) {
  const root = resolve(dir);

  async function find(urlPath) {
    const file = resolve(join(root, decodeURIComponent(urlPath)));
    if (file !== root && !file.startsWith(root + sep)) return null;
    if (urlPath.endsWith("/")) return (await isFile(join(file, "index.html"))) ? join(file, "index.html") : null;
    return (await isFile(file)) ? file : null;
  }

  const server = createServer(async (req, res) => {
    const urlPath = new URL(req.url ?? "/", "http://localhost").pathname;
    const file = await find(urlPath);
    const path = file ?? join(root, "404.html");
    res.writeHead(file ? 200 : 404, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(await readFile(path));
  });

  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((done) => server.close(done)),
  };
}
