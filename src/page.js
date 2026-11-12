export default String.raw`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Création d'espaces de travail Wimi</title>
<style>
  :root { --bg:#eef3fb; --card:#fff; --ink:#14213d; --muted:#5b6b86; --line:#d3dcec; --blue:#1f6feb; --blue-d:#1757bd; --ok:#0f7a4a; --okbg:#e6f6ee; --ko:#b42318; --kobg:#fdecea; }
  @media (prefers-color-scheme: dark) { :root { --bg:#0e1626; --card:#16213a; --ink:#e8eefb; --muted:#9db0d1; --line:#2a3a5c; --blue:#4c8dff; --blue-d:#6aa0ff; --ok:#5fd6a0; --okbg:#10352a; --ko:#ff9d94; --kobg:#3a1d1b; } }
  * { box-sizing:border-box; }
  body { margin:0; padding:24px 16px; background:var(--bg); color:var(--ink); font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; }
  main { max-width:760px; margin:0 auto; }
  section { background:var(--card); border:1px solid var(--line); border-radius:12px; padding:24px; margin-bottom:20px; }
  section.top { border-top:6px solid var(--blue); }
  h1 { margin:0 0 6px; font-size:1.5rem; } h2 { margin:0 0 14px; font-size:1.15rem; }
  p.intro, .hint { color:var(--muted); margin:0 0 16px; font-size:.92rem; }
  .row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  @media (max-width:560px) { .row { grid-template-columns:1fr; } section { padding:18px; } }
  label { display:block; margin-bottom:14px; font-weight:600; font-size:.92rem; }
  input, select { display:block; width:100%; margin-top:6px; padding:10px 12px; font:inherit; color:var(--ink); background:var(--card); border:1px solid var(--line); border-radius:8px; }
  input:focus, select:focus, button:focus-visible { outline:3px solid var(--blue); outline-offset:1px; }
  button { padding:11px 18px; font:inherit; font-weight:600; color:#fff; background:var(--blue); border:0; border-radius:8px; cursor:pointer; }
  button:hover { background:var(--blue-d); } button:disabled { opacity:.6; cursor:wait; }
  button.sec { color:var(--ink); background:transparent; border:1px solid var(--line); }
  .tabs { display:flex; gap:8px; margin-bottom:16px; }
  .tabs button { color:var(--ink); background:transparent; border:1px solid var(--line); }
  .tabs button.on { color:#fff; background:var(--blue); border-color:var(--blue); }
  .msg { display:none; margin-top:14px; padding:11px 14px; border-radius:8px; font-weight:500; }
  .msg.ok { display:block; color:var(--ok); background:var(--okbg); } .msg.ko { display:block; color:var(--ko); background:var(--kobg); }
  table { width:100%; border-collapse:collapse; font-size:.9rem; margin:12px 0; }
  th, td { text-align:left; padding:7px 8px; border-bottom:1px solid var(--line); vertical-align:top; }
  .wrap { overflow-x:auto; } .hidden { display:none; }
  td.ok { color:var(--ok); } td.ko { color:var(--ko); }
</style>
</head>
<body>
<main>
  <section class="top">
    <h1>Création d'espaces de travail Wimi</h1>
    <p class="intro">Créez des espaces de travail un par un ou par import CSV. Vos identifiants servent uniquement à la connexion : ils ne sont ni stockés ni enregistrés.</p>
    <div id="login">
      <div class="row">
        <label>Nom du compte Wimi<input id="acc" autocomplete="off" placeholder="ex. monentreprise"></label>
        <label>Account ID<input id="accId" inputmode="numeric" autocomplete="off"></label>
      </div>
      <div class="row">
        <label>User ID<input id="userId" inputmode="numeric" autocomplete="off"></label>
        <label>App Token<input id="app" autocomplete="off"></label>
      </div>
      <div class="row">
        <label>Login (e-mail)<input id="lg" type="email" autocomplete="off"></label>
        <label>Mot de passe<input id="pw" type="password" autocomplete="off"></label>
      </div>
      <p class="hint">Conseil : utilisez un utilisateur dédié disposant des droits de création d'espaces. Si la double authentification est active sur le compte, la connexion par API n'est pas possible.</p>
      <button id="btnLogin">Se connecter</button>
      <div id="msgLogin" class="msg" role="status"></div>
    </div>
    <div id="connected" class="hidden">
      <p id="connInfo" class="hint"></p>
      <button class="sec" id="btnOut">Changer de compte</button>
    </div>
  </section>

  <section id="work" class="hidden">
    <div class="tabs"><button id="tabOne" class="on">Un espace</button><button id="tabCsv">Import CSV</button></div>

    <div id="paneOne">
      <label>Catégorie<select id="cat"></select></label>
      <label id="newCatWrap" class="hidden">Nom de la nouvelle catégorie<input id="newCat"></label>
      <label>Nom de l'espace de travail<input id="name"></label>
      <label>Fichier de tâches (CSV, facultatif)<input id="fTasks" type="file" accept=".csv"></label>
      <label>Documents (facultatif, plusieurs possibles, déposés au premier niveau)<input id="fDocs" type="file" multiple></label>
      <label>Dossier à importer avec son contenu (facultatif)<input id="fFolder" type="file" webkitdirectory></label>
      <p id="fFolders" class="hint"></p>
      <button id="btnOne">Créer l'espace</button>
      <div id="msgOne" class="msg" role="status"></div>
    </div>

    <div id="paneCsv" class="hidden">
      <p class="hint">Fichier CSV avec deux colonnes : <b>categorie</b> et <b>espace_de_travail</b> (séparateur « ; » ou « , »). Une catégorie inconnue est créée avec le premier espace qui l'utilise.<br>Colonnes facultatives : <b>taches_csv</b> (fichier de tâches), <b>documents</b> (fichiers déposés au premier niveau) et <b>dossiers</b> (dossiers importés avec leur contenu). Séparez plusieurs éléments par « | ». Indiquez des chemins Windows ou relatifs : l'outil les retrouve dans le <b>dossier racine</b> sélectionné ci-dessous.</p>
      <label>Dossier racine des ressources (obligatoire si le CSV référence des fichiers)<input id="root" type="file" webkitdirectory></label>
      <input id="file" type="file" accept=".csv,text/csv">
      <div id="preview" class="hidden">
        <div class="wrap"><table><thead><tr><th>Catégorie</th><th>Espace de travail</th><th>Statut</th><th>Contenu à importer</th></tr></thead><tbody id="pvBody"></tbody></table></div>
        <button id="btnRun">Créer les espaces</button>
        <p id="progress" class="hint"></p>
      </div>
      <div id="msgCsv" class="msg" role="status"></div>
      <div id="resWrap" class="hidden">
        <h2>Résultats</h2>
        <div class="wrap"><table><thead><tr><th>Catégorie</th><th>Espace de travail</th><th>Résultat</th></tr></thead><tbody id="resBody"></tbody></table></div>
        <button class="sec" id="btnErr">Exporter les erreurs (CSV)</button>
      </div>
    </div>
  </section>
</main>
<script>
var S = { acc:"", accId:0, userId:0, app:"", token:"", cats:[], map:{}, plan:[], errors:[] };
function $(id) { return document.getElementById(id); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
function msg(id, cls, text) { var e = $(id); e.className = "msg " + cls; e.textContent = text; }
function clr(id) { $(id).className = "msg"; }
function cell(tr, text, cls) { var td = document.createElement("td"); td.textContent = text; if (cls) td.className = cls; tr.appendChild(td); }
function errText(er) { return (er.str || "Erreur") + (er.debug_msg ? " - " + er.debug_msg : "") + (er.detail_str ? " (" + er.detail_str + ")" : ""); }

async function call(header, data) {
  header.api_version = "1.2"; header.app_token = S.app; header.msg_key = String(Date.now());
  if (S.token && !header.auth) header.token = S.token;
  for (var i = 0; i < 3; i++) {
    var r = await fetch("/api/wimi", { method:"POST", headers:{ "content-type":"application/json" }, body:JSON.stringify({ header:header, body:{ data:data } }) });
    var j; try { j = await r.json(); } catch (e) { throw new Error("Réponse illisible (HTTP " + r.status + ")"); }
    var er = j && j.body && j.body.error;
    if (er && er.id === 429 && i < 2) { await sleep(2500); continue; }
    if (er) throw new Error(errText(er));
    return j;
  }
}
function ident() { return { account_id:S.accId, user_id:S.userId }; }
function catId(c) { return c.category_id != null ? c.category_id : c.id; }
function catName(c) { return c.name != null ? c.name : (c.label != null ? c.label : c.category_name); }

async function loadCats() {
  var j = await call({ target:"main.account.GetCategories", identification:ident() }, {});
  var d = (j.body && j.body.data) || {};
  var list = d.categories || [];
  S.cats = list; S.map = {};
  list.forEach(function (c) {
    var n = catName(c), id = catId(c);
    if (n == null || id == null) throw new Error("Format de catégorie inattendu, champs reçus : " + Object.keys(c).join(", "));
    S.map[norm(n)] = id;
  });
  var sel = $("cat"); sel.innerHTML = "";
  function opt(v, t) { var o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); }
  opt("", "Sans catégorie");
  list.forEach(function (c) { opt(String(catId(c)), String(catName(c))); });
  opt("__new__", "Nouvelle catégorie...");
}

$("btnLogin").onclick = async function () {
  var btn = this; clr("msgLogin");
  S.acc = $("acc").value.trim(); S.accId = Number($("accId").value); S.userId = Number($("userId").value); S.app = $("app").value.trim(); S.token = "";
  var lg = $("lg").value.trim(), pw = $("pw").value;
  if (!S.acc || !S.accId || !S.userId || !S.app || !lg || !pw) { msg("msgLogin", "ko", "Tous les champs sont obligatoires."); return; }
  btn.disabled = true;
  try {
    var j = await call({ target:"auth.user.Login", identification:{ account_name:S.acc }, auth:{ login:lg, password:pw } }, { projects_auth:false });
    var d = (j.body && j.body.data) || {};
    if (d.need_double_authentification) throw new Error("La double authentification est active : connexion par API impossible.");
    S.token = j.header && j.header.token;
    if (!S.token) throw new Error("Connexion réussie mais aucun token reçu.");
    $("pw").value = "";
    await loadCats();
    $("login").className = "hidden"; $("connected").className = "";
    $("connInfo").textContent = "Connecté au compte " + S.acc + " - " + S.cats.length + " catégorie(s) existante(s).";
    $("work").className = "";
  } catch (e) { S.token = ""; msg("msgLogin", "ko", "Connexion impossible : " + e.message); }
  btn.disabled = false;
};
$("btnOut").onclick = function () { location.reload(); };

function tab(one) {
  $("paneOne").className = one ? "" : "hidden"; $("paneCsv").className = one ? "hidden" : "";
  $("tabOne").className = one ? "on" : ""; $("tabCsv").className = one ? "" : "on";
}
$("tabOne").onclick = function () { tab(true); }; $("tabCsv").onclick = function () { tab(false); };
$("cat").onchange = function () { $("newCatWrap").className = this.value === "__new__" ? "" : "hidden"; };

async function createSpace(name, id, newCat) {
  var data = { project_name:name };
  if (id) data.category_id = Number(id); else if (newCat) data.new_category_name = newCat;
  return call({ target:"main.project.Create", identification:ident() }, data);
}

function rawurl(s) { return encodeURIComponent(s).replace(/[!'()*]/g, function (c) { return "%" + c.charCodeAt(0).toString(16).toUpperCase(); }); }
async function uploadCall(header, data, file) {
  header.api_version = "1.2"; header.app_token = S.app; header.token = S.token; header.msg_key = String(Date.now());
  for (var i = 0; i < 3; i++) {
    var r = await fetch("/api/upload", { method:"POST", headers:{ "content-type":"application/octet-stream", "x-wimi-wapi":rawurl(JSON.stringify({ header:header, body:{ data:data } })) }, body:file });
    var j; try { j = await r.json(); } catch (e) { throw new Error("Réponse illisible (HTTP " + r.status + ")"); }
    var er = j && j.body && j.body.error;
    if (er && er.id === 429 && i < 2) { await sleep(2500); continue; }
    if (er) throw new Error(errText(er));
    return j;
  }
}
function getPid(j) {
  var p = j && j.body && j.body.data && j.body.data.project;
  var id = p && (p.id != null ? p.id : p.project_id);
  if (id == null) throw new Error("Identifiant de l'espace introuvable, champs reçus : " + (p ? Object.keys(p).join(", ") : "aucun"));
  return id;
}
function dirname(p) { var i = p.lastIndexOf("/"); return i < 0 ? "" : p.slice(0, i); }
// false : on envoie à CreateDirectoryTree les chemins relatifs des fichiers ; true : ceux des dossiers
var TREE_SENDS_DIRS = false;

async function runAssets(pid, a) {
  var out = { parts:[], problems:[] }, base = { account_id:S.accId, user_id:S.userId, project_id:pid };
  if (a.tasks) {
    try {
      var j = await uploadCall({ target:"task.tlist.ImportFromCSV", identification:base }, { name:a.tasks.name, size:a.tasks.size }, a.tasks);
      var d = (j.body && j.body.data) || {};
      out.parts.push((d.tasks ? d.tasks.length : 0) + " tâche(s)");
      if (d.success === false || (d.errors && d.errors.length)) out.problems.push("Import des tâches : " + JSON.stringify(d.errors || d).slice(0, 300));
    } catch (e) { out.problems.push("Import des tâches : " + e.message); }
    await sleep(700);
  }
  var n = 0;
  for (var i = 0; i < a.docs.length; i++) {
    try { await uploadCall({ target:"document.file.Upload", identification:base }, { name:a.docs[i].name, size:a.docs[i].size, conflict_rename:true }, a.docs[i]); n++; }
    catch (e) { out.problems.push("Document " + a.docs[i].name + " : " + e.message); }
    await sleep(700);
  }
  if (a.docs.length) out.parts.push(n + "/" + a.docs.length + " document(s)");
  for (var f = 0; f < a.folders.length; f++) {
    var fo = a.folders[f], m = 0;
    try {
      var paths = fo.entries.map(function (e) { return e.rel; });
      if (TREE_SENDS_DIRS) { var u = {}; paths.forEach(function (p) { u[dirname(p)] = 1; }); paths = Object.keys(u).filter(Boolean); }
      var t = await call({ target:"document.directory.CreateDirectoryTree", identification:{ account_id:S.accId, user_id:S.userId, project_id:pid, relative_path_list:paths } }, {});
      var list = (t.body && t.body.data && t.body.data.files_extended_data) || [], map = {};
      list.forEach(function (it) {
        var pth = it.path != null ? it.path : (it.relative_path != null ? it.relative_path : it.name);
        var di = it.dir_id != null ? it.dir_id : it.id;
        if (pth == null || di == null) throw new Error("Format inattendu, champs reçus : " + Object.keys(it).join(", "));
        map[String(pth).replace(/\\/g, "/").replace(/\/+$/, "")] = di;
      });
      for (var k = 0; k < fo.entries.length; k++) {
        var en = fo.entries[k], did = map[en.rel] != null ? map[en.rel] : map[dirname(en.rel)];
        try {
          if (did == null) throw new Error("dossier de destination introuvable");
          await uploadCall({ target:"document.file.Upload", identification:{ account_id:S.accId, user_id:S.userId, project_id:pid, dir_id:did } }, { name:en.file.name, size:en.file.size, conflict_rename:true }, en.file);
          m++;
        } catch (e2) { out.problems.push("Fichier " + en.rel + " : " + e2.message); }
        await sleep(700);
      }
    } catch (e) { out.problems.push("Dossier " + fo.name + " : " + e.message); }
    out.parts.push("dossier " + fo.name + " (" + m + "/" + fo.entries.length + " fichiers)");
  }
  return out;
}

S.f = { tasks:null, docs:[], folders:[] };
function showFolders() {
  $("fFolders").textContent = S.f.folders.length ? "Dossiers ajoutés : " + S.f.folders.map(function (f) { return f.name + " (" + f.entries.length + " fichiers)"; }).join(", ") + ". Sélectionnez un autre dossier pour en ajouter." : "";
}
$("fTasks").onchange = function () { S.f.tasks = this.files[0] || null; };
$("fDocs").onchange = function () { S.f.docs = Array.prototype.slice.call(this.files); };
$("fFolder").onchange = function () {
  var fl = Array.prototype.slice.call(this.files); if (!fl.length) return;
  S.f.folders.push({ name:fl[0].webkitRelativePath.split("/")[0], entries:fl.map(function (f) { return { rel:f.webkitRelativePath, file:f }; }) });
  this.value = ""; showFolders();
};

$("btnOne").onclick = async function () {
  var btn = this; clr("msgOne");
  var name = $("name").value.trim(), sel = $("cat").value, nc = $("newCat").value.trim();
  if (!name) { msg("msgOne", "ko", "Le nom de l'espace est obligatoire."); return; }
  if (sel === "__new__" && !nc) { msg("msgOne", "ko", "Indiquez le nom de la nouvelle catégorie."); return; }
  btn.disabled = true;
  try {
    var j = await createSpace(name, sel === "__new__" ? 0 : sel, sel === "__new__" ? nc : "");
    if (sel === "__new__") await loadCats();
    var text = "Espace « " + name + " » créé.", probs = [];
    if (S.f.tasks || S.f.docs.length || S.f.folders.length) {
      try {
        var o = await runAssets(getPid(j), S.f);
        if (o.parts.length) text += " " + o.parts.join(", ") + ".";
        probs = o.problems;
      } catch (e2) { probs = [e2.message]; }
    }
    msg("msgOne", probs.length ? "ko" : "ok", text + (probs.length ? " Problèmes : " + probs.join(" ; ") : ""));
    $("name").value = ""; $("fTasks").value = ""; $("fDocs").value = ""; S.f = { tasks:null, docs:[], folders:[] }; showFolders();
  } catch (e) { msg("msgOne", "ko", "Échec de la création : " + e.message); }
  btn.disabled = false;
};

function parseCSV(text) {
  text = text.replace(/^\uFEFF/, "");
  var first = text.split(/\r?\n/)[0] || "";
  var d = (first.split(";").length > first.split(",").length) ? ";" : ",";
  var rows = [], row = [], cur = "", q = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === d) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += ch;
  }
  row.push(cur); rows.push(row);
  return rows.filter(function (r) { return r.some(function (c) { return c.trim() !== ""; }); });
}
function col(headers, names) {
  for (var i = 0; i < headers.length; i++) { var h = norm(headers[i]).replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""); if (names.indexOf(h) >= 0) return i; }
  return -1;
}

S.rows = null; S.idx = null; S.root = null;
function pnorm(s) { return String(s || "").trim().replace(/^"|"$/g, "").replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase(); }
function baseName(p) { return p.slice(p.lastIndexOf("/") + 1); }
function splitList(s) { return String(s || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean); }
function findFile(cell) {
  var p = pnorm(cell), best = null, byBase = [];
  S.root.files.forEach(function (e) {
    if (p === e.key || p.slice(-(e.key.length + 1)) === "/" + e.key) { if (!best || e.key.length > best.key.length) best = e; }
    if (baseName(e.key) === baseName(p)) byBase.push(e);
  });
  return best || (byBase.length === 1 ? byBase[0] : null);
}
function findFolder(cell) {
  var p = pnorm(cell), dirs = {}, best = null, byBase = [], sub;
  S.root.files.forEach(function (e) { var parts = e.rel.split("/"); for (var i = 1; i < parts.length; i++) { var d = parts.slice(0, i).join("/"); dirs[d.toLowerCase()] = d; } });
  Object.keys(dirs).forEach(function (k) {
    if (p === k || p.slice(-(k.length + 1)) === "/" + k) { if (best === null || k.length > best.length) best = k; }
    if (baseName(k) === baseName(p)) byBase.push(k);
  });
  var key = best !== null ? best : (byBase.length === 1 ? byBase[0] : null);
  if (key !== null) sub = dirs[key];
  else if (baseName(p) === S.root.name.toLowerCase()) sub = "";
  else return null;
  var name = sub ? baseName(sub) : S.root.name, prefix = sub ? sub.toLowerCase() + "/" : "";
  return { name:name, entries:S.root.files.filter(function (e) { return !prefix || e.key.indexOf(prefix) === 0; })
    .map(function (e) { return { rel:name + "/" + (sub ? e.rel.slice(sub.length + 1) : e.rel), file:e.file }; }) };
}

$("root").onchange = function () {
  var fl = Array.prototype.slice.call(this.files);
  S.root = fl.length ? { name:fl[0].webkitRelativePath.split("/")[0], files:fl.map(function (f) {
    var r = f.webkitRelativePath.split("/").slice(1).join("/"); return { rel:r, key:r.toLowerCase(), file:f }; }) } : null;
  buildPlan();
};

function buildPlan() {
  if (!S.rows) return;
  var I = S.idx, body = $("pvBody"), seen = {};
  body.innerHTML = "";
  S.plan = S.rows.slice(1).map(function (r) {
    var g = function (i) { return i >= 0 ? (r[i] || "").trim() : ""; };
    var p = { cat:g(I.c), name:g(I.e), a:{ tasks:null, docs:[], folders:[] }, missing:[], content:[] };
    var t = g(I.t), ds = splitList(g(I.d)), fs = splitList(g(I.f));
    if (t || ds.length || fs.length) {
      if (!S.root) p.missing.push("sélectionnez le dossier racine");
      else {
        if (t) { var e = findFile(t); if (e) { p.a.tasks = e.file; p.content.push("tâches"); } else p.missing.push("tâches : " + t); }
        ds.forEach(function (x) { var e2 = findFile(x); if (e2) p.a.docs.push(e2.file); else p.missing.push("document : " + x); });
        if (ds.length) p.content.push(p.a.docs.length + "/" + ds.length + " doc(s)");
        fs.forEach(function (x) { var f2 = findFolder(x); if (f2) p.a.folders.push(f2); else p.missing.push("dossier : " + x); });
        if (fs.length) p.content.push(p.a.folders.length + "/" + fs.length + " dossier(s)");
      }
    }
    var k = norm(p.cat), st;
    if (!p.name) st = "Ignorée : nom d'espace vide";
    else if (!k) st = "Sans catégorie";
    else if (S.map[k]) st = "Catégorie existante";
    else if (seen[k]) st = "Nouvelle catégorie (créée par une ligne précédente)";
    else { st = "Nouvelle catégorie"; seen[k] = 1; }
    var tr = document.createElement("tr"); cell(tr, p.cat); cell(tr, p.name); cell(tr, st);
    cell(tr, p.content.join(", ") + (p.missing.length ? " ⚠ introuvable : " + p.missing.join(" ; ") : ""), p.missing.length ? "ko" : "");
    body.appendChild(tr);
    return p;
  });
  var n = S.plan.filter(function (p) { return p.name; }).length;
  $("btnRun").textContent = "Créer " + n + " espace(s)"; $("progress").textContent = ""; $("preview").className = "";
}

$("file").onchange = function () {
  clr("msgCsv"); $("preview").className = "hidden"; $("resWrap").className = "hidden"; S.rows = null;
  var f = this.files[0]; if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    var rows = parseCSV(String(rd.result));
    if (rows.length < 2) { msg("msgCsv", "ko", "Fichier vide ou sans ligne de données."); return; }
    var h = rows[0];
    var I = { c:col(h, ["categorie", "category"]), e:col(h, ["espace_de_travail", "espace_travail", "espace", "workspace"]),
      t:col(h, ["taches_csv", "taches", "tasks_csv"]), d:col(h, ["documents", "document", "docs"]), f:col(h, ["dossiers", "dossier", "folders"]) };
    if (I.c < 0 || I.e < 0) { msg("msgCsv", "ko", "Colonnes introuvables : le fichier doit contenir « categorie » et « espace_de_travail »."); return; }
    S.rows = rows; S.idx = I; buildPlan();
  };
  rd.readAsText(f, "utf-8");
};

$("btnRun").onclick = async function () {
  var btn = this; btn.disabled = true; clr("msgCsv");
  var body = $("resBody"); body.innerHTML = ""; $("resWrap").className = ""; S.errors = [];
  var todo = S.plan.filter(function (p) { return p.name; }), blocked = {}, ok = 0;
  for (var i = 0; i < todo.length; i++) {
    var p = todo[i], k = norm(p.cat), tr = document.createElement("tr"), probs = p.missing.map(function (m) { return "Introuvable - " + m; });
    $("progress").textContent = "Traitement " + (i + 1) + " / " + todo.length + "...";
    var res = "Créé", cls = "ok", j = null;
    try {
      if (k && blocked[k]) throw new Error("Catégorie créée mais identifiant introuvable : ligne non traitée.");
      if (k && !S.map[k]) {
        j = await createSpace(p.name, 0, p.cat); await loadCats();
        if (!S.map[k]) { blocked[k] = true; res = "Créé (catégorie créée mais identifiant introuvable pour les lignes suivantes)"; }
      } else j = await createSpace(p.name, k ? S.map[k] : 0, "");
      ok++;
      if (p.a.tasks || p.a.docs.length || p.a.folders.length) {
        try {
          var o = await runAssets(getPid(j), p.a);
          if (o.parts.length) res += " - " + o.parts.join(", ");
          probs = probs.concat(o.problems);
        } catch (e3) { probs.push(e3.message); }
      }
      if (probs.length) { cls = "ko"; res += " - Problèmes : " + probs.join(" ; "); probs.forEach(function (pb) { S.errors.push({ cat:p.cat, name:p.name, err:pb }); }); }
    } catch (e) { res = "Erreur : " + e.message; cls = "ko"; S.errors.push({ cat:p.cat, name:p.name, err:e.message }); }
    cell(tr, p.cat); cell(tr, p.name); cell(tr, res, cls); body.appendChild(tr);
    await sleep(700);
  }
  $("progress").textContent = "";
  msg("msgCsv", S.errors.length ? "ko" : "ok", ok + " espace(s) créé(s), " + S.errors.length + " erreur(s).");
  $("btnErr").className = S.errors.length ? "sec" : "hidden";
  btn.disabled = false;
};

$("btnErr").onclick = function () {
  function q(s) { return '"' + String(s).replace(/"/g, '""') + '"'; }
  var lines = ["categorie;espace_de_travail;erreur"].concat(S.errors.map(function (e) { return [q(e.cat), q(e.name), q(e.err)].join(";"); }));
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + lines.join("\r\n")], { type:"text/csv;charset=utf-8" }));
  a.download = "erreurs.csv"; a.click();
};
</script>
</body>
</html>`;
