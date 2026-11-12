import PAGE from "./page.js";

// Relais minimal vers l'API Wimi (évite les soucis de CORS). Rien n'est stocké ni journalisé.
const ALLOWED = new Set(["auth.user.Login", "main.account.GetCategories", "main.project.Create", "document.directory.CreateDirectoryTree"]);
const fail = (msg) =>
  new Response(JSON.stringify({ body: { error: { id: 400, str: msg } } }), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });

async function proxy(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return fail("JSON invalide");
  }
  const target = payload && payload.header && payload.header.target;
  if (!ALLOWED.has(target)) return fail("Action non autorisée");
  const res = await fetch("https://api.wimi.pro", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return new Response(await res.text(), { headers: { "content-type": "application/json; charset=utf-8" } });
}

const UPLOAD_ALLOWED = new Set(["document.file.Upload", "task.tlist.ImportFromCSV"]);

// Relais des envois de fichiers : JSON dans l'en-tête X-Wimi-WApi, contenu du fichier dans le corps.
async function upload(request) {
  const raw = request.headers.get("x-wimi-wapi");
  let target;
  try {
    target = JSON.parse(decodeURIComponent(raw)).header.target;
  } catch {
    return fail("En-tête invalide");
  }
  if (!UPLOAD_ALLOWED.has(target)) return fail("Action non autorisée");
  const res = await fetch("https://api.files.wimi.pro", {
    method: "POST",
    headers: { "content-type": "application/octet-stream", "x-wimi-wapi": raw },
    body: request.body,
  });
  return new Response(await res.text(), { headers: { "content-type": "application/json; charset=utf-8" } });
}

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (request.method === "GET" && pathname === "/")
      return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8" } });
    if (request.method === "POST" && pathname === "/api/wimi") return proxy(request);
    if (request.method === "POST" && pathname === "/api/upload") return upload(request);
    return new Response("Not found", { status: 404 });
  },
};
