// Tiny local HTTP server for the automation tests (no network, no mocks of fetch internals).
import http from "node:http";

export async function startServer(routes) {
  const server = http.createServer((req, res) => {
    const route = routes[req.url.split("#")[0]] ?? routes[req.url.split("?")[0]];
    const hit = typeof route === "function" ? route(req) : route;
    if (!hit) { res.writeHead(404, { "content-type": "text/html" }); res.end("<html><title>nope</title></html>"); return; }
    const { status = 200, type = "text/html", body = "" } = typeof hit === "string" ? { body: hit } : hit;
    res.writeHead(status, { "content-type": type });
    res.end(req.method === "HEAD" ? undefined : body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { port, origin: `http://localhost:${port}`, other: `http://127.0.0.1:${port}`, close: () => new Promise((resolve) => { server.closeAllConnections?.(); server.close(resolve); }) };
}

export const page = (title, links = [], pad = 2200) =>
  `<!doctype html><html><head><title>${title}</title></head><body>${links.map((l) => `<a href="${l}">x</a>`).join("")}<p>${"content ".repeat(Math.ceil(pad / 8))}</p></body></html>`;

export const sitemapXml = (origin, paths) =>
  `<?xml version="1.0"?><urlset>${paths.map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`;
