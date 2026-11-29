// ===== Zona Orange - SPA simple con rutas por hash =====
const $ = (s) => document.querySelector(s);
const app = $("#app");
let store = { products: [], categories: [], projects: [] };
let session = JSON.parse(localStorage.getItem("oz_session") || "null");
let cart = JSON.parse(localStorage.getItem("oz_cart") || "[]");

const money = (n) => "S/ " + Number(n).toFixed(2);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const stars = (r = 0, n) => `<span class="stars">${"★".repeat(Math.round(r))}${"☆".repeat(5 - Math.round(r))}${n != null ? `<small>${r} (${n})</small>` : ""}</span>`;
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.remove("hidden"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.add("hidden"), 2200); };
const bySection = (s) => store.products.filter((p) => (p.sections || []).includes(s));
const tagIcon = `<svg class="tag" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>`;

async function api(url, opts = {}) {
  const res = await fetch(url, { ...opts, headers: { "Content-Type": "application/json", ...(session ? { Authorization: "Bearer " + session.token } : {}) }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && session) { setSession(null); }
  if (!res.ok) throw new Error(data.error || "Error");
  return data;
}
function setSession(s) { session = s; s ? localStorage.setItem("oz_session", JSON.stringify(s)) : localStorage.removeItem("oz_session"); renderUser(); }
function saveCart() { localStorage.setItem("oz_cart", JSON.stringify(cart)); $("#cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0); }
function addToCart(id) { const it = cart.find((i) => i.id === id); it ? it.qty++ : cart.push({ id, qty: 1 }); saveCart(); toast("Producto agregado al carrito"); }
window.addToCart = addToCart;

function renderUser() {
  const d = $("#userDrop");
  d.innerHTML = session
    ? `<div class="who">Hola, <b>${esc(session.user.name)}</b><br>${esc(session.user.email)}</div><a href="#/cuenta">Mis pedidos</a>${session.user.role === "admin" ? `<a href="#/admin">Panel de administrador</a>` : ""}<button id="logoutBtn">Cerrar sesión</button>`
    : `<a href="#/login">Iniciar sesión</a><a href="#/registro">Crear cuenta</a>`;
  const lb = $("#logoutBtn"); if (lb) lb.onclick = async () => { await api("/api/logout", { method: "POST" }).catch(() => {}); setSession(null); location.hash = "#/"; toast("Sesión cerrada"); };
}
$("#userBtn").onclick = (e) => { e.stopPropagation(); $("#userDrop").classList.toggle("hidden"); };
document.addEventListener("click", () => $("#userDrop").classList.add("hidden"));
$("#searchForm").onsubmit = (e) => { e.preventDefault(); location.hash = "#/buscar/" + encodeURIComponent($("#searchInput").value.trim()); };

// ===== tarjetas =====
const prodLink = (p) => `#/producto/${p.id}`;
const cardStd = (p) => `<div class="pcard">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : tagIcon}
  <a href="${prodLink(p)}" class="img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></a>
  ${stars(p.rating)}<div class="name">${esc(p.name)}</div><div class="price">${money(p.price)}</div>
  <a class="btn" href="${prodLink(p)}">Ver producto</a></div>`;
const cardPromo = (p) => `<div class="pcard promo">${p.discount ? `<span class="disc">-${p.discount}%</span>` : ""}
  <a href="${prodLink(p)}" class="img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></a>
  <div class="name">${esc(p.name)}</div><div class="price">${money(p.price)}</div>${p.oldPrice ? `<div class="old">${money(p.oldPrice)}</div>` : ""}
  <a class="btn" style="margin-top:10px" href="${prodLink(p)}">Ver producto</a></div>`;
const cardRec = (p) => `<div class="pcard rec"><a href="${prodLink(p)}" class="img"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></a>
  <div class="name">${esc(p.name)}</div><div class="price">${money(p.price)}</div>
  <div class="meta">${stars(p.rating, p.reviews)}<button class="iconbtn" onclick="addToCart('${p.id}')" aria-label="Agregar al carrito">🛒</button></div>
  <a class="btn" href="${prodLink(p)}">Ver producto</a></div>`;
const catCard = (c, href) => `<a class="ccard big" href="${href}"><div class="box"><img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy"></div>${esc(c.name)}</a>`;
const empty = (m = "No hay productos en esta sección todavía.") => `<div class="empty">${m}</div>`;

// ===== páginas =====
const pages = {
  home() {
    const tiles = [["promociones", "Promociones", "comedor"], ["categorias", "Categorías", "bano"], ["mas-vendidos", "Más vendidos", "taladro"], ["novedades", "Novedades", "escritorio"],
      ["combos", "Combos", "combo"], ["destacado", "Destacados", "caja"], ["recomendados", "Recomendados", "pintura"], ["proyectos", "Proyectos", "casa"]];
    return `<section class="hero"><div><h2>Zona<span>Orange</span></h2><p>Calidad y funcionalidad para tus proyectos</p><a class="btn" href="#/catalogo">Descubre todos los productos Orange →</a></div>
      <div class="mid"><h3>Orange®</h3><p>Hacemos tus<br>ideas realidad</p></div>
      <div class="pics"><img src="/img/taladro.jpg" alt=""><img src="/img/caja.jpg" alt=""><img src="/img/escalera.jpg" alt=""></div></section>
      <section class="tiles">${tiles.map(([h, t, i]) => `<a class="tile" href="#/${h}"><div class="box"><img src="/img/${i}.jpg" alt="${t}"></div>${t}</a>`).join("")}</section>`;
  },
  catalogo() {
    const list = bySection("catalogo");
    return `<h1 class="t">Catálogo</h1>${list.length ? `<div class="grid g4">${list.map((p) => `<a class="ccard" href="${prodLink(p)}"><div class="box"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"></div>${esc(p.name)}</a>`).join("")}</div>` : empty()}`;
  },
  promociones() {
    const l = bySection("promociones");
    return `<h1 class="t">Promociones Orange</h1>${l.length ? `<div class="grid g2" style="grid-template-columns:repeat(${Math.min(l.length, 3)},minmax(0,280px))">${l.map(cardPromo).join("")}</div>` : empty()}
      <div class="banner">Encuentra ofertas especiales para tus proyectos</div>`;
  },
  categorias() { return `<h1 class="t">Categorías</h1><div class="grid g3">${store.categories.map((c) => catCard(c, "#/categoria/" + c.id)).join("")}</div>`; },
  categoria(id) {
    const c = store.categories.find((x) => x.id === id); if (!c) return pages.notfound();
    const l = store.products.filter((p) => p.category === id);
    return `<h1 class="t">${esc(c.name)}</h1>${l.length ? `<div class="grid g4">${l.map(cardStd).join("")}</div>` : empty()}`;
  },
  "mas-vendidos"() { const l = bySection("mas-vendidos"); return `<h1 class="t">Los más vendidos</h1>${l.length ? `<div class="grid g3">${l.map(cardStd).join("")}</div>` : empty()}`; },
  novedades() { const l = bySection("novedades"); return `<h1 class="t">Novedades Orange</h1>${l.length ? `<div class="grid g3">${l.map(cardStd).join("")}</div>` : empty()}`; },
  combos() {
    const l = bySection("combos"); if (!l.length) return `<h1 class="t">Combos Orange</h1>${empty()}`;
    return `<h1 class="t">Combos Orange</h1>${l.map((p) => `<div class="split combo" style="margin-bottom:40px"><div class="frame"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>
      <div><div>${esc(p.description || "¿Qué incluye?")}</div><ul>${(p.features || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <div style="color:var(--o);font-weight:700;margin:10px 0 16px">${esc(p.name)} &nbsp;${money(p.price)}</div>
      <button class="btn pill" onclick="addToCart('${p.id}')">COMPRAR AHORA</button></div></div>`).join("")}`;
  },
  destacado() { const p = bySection("destacado")[0]; return `<h1 class="t">Producto Orange destacado</h1>${p ? detail(p) : empty()}`; },
  recomendados() {
    const l = bySection("recomendados");
    return `<h1 class="t">Productos recomendados para ti</h1><div class="row"><a class="btn pill" href="#/catalogo" style="padding:13px 24px">VER MÁS →</a>
      <div class="grid g3" style="flex:1">${l.map(cardRec).join("") || empty()}</div></div>`;
  },
  proyectos() {
    return `<h1 class="t">Orange para tus proyectos</h1><div class="row proj"><div style="max-width:220px"><p class="muted" style="color:var(--ink)">Encuentra todo lo que necesitas para hacer realidad tus ideas</p>
      <a class="btn pill" href="#/catalogo" style="padding:12px 24px">Explorar proyectos →</a></div>
      <div class="grid g4" style="flex:1">${store.projects.map((c) => catCard(c, "#/proyecto/" + c.id)).join("")}</div></div>`;
  },
  proyecto(id) {
    const pr = store.projects.find((x) => x.id === id); if (!pr) return pages.notfound();
    return `<h1 class="t">${esc(pr.name)}</h1><p class="muted">${esc(pr.description || "")}</p><div class="grid g4" style="margin-top:20px">${bySection("catalogo").map(cardStd).join("")}</div>`;
  },
  producto(id) { const p = store.products.find((x) => x.id === id); return p ? `<h1 class="t">${esc(p.name)}</h1>${detail(p)}` : pages.notfound(); },
  buscar(q = "") {
    q = decodeURIComponent(q).toLowerCase(); $("#searchInput").value = q;
    const l = store.products.filter((p) => (p.name + " " + p.description).toLowerCase().includes(q));
    return `<h1 class="t">Resultados para “${esc(q)}”</h1>${l.length ? `<div class="grid g4">${l.map(cardStd).join("")}</div>` : empty("No encontramos productos.")}`;
  },
  carrito() {
    const items = cart.map((i) => ({ ...i, p: store.products.find((p) => p.id === i.id) })).filter((i) => i.p);
    const total = items.reduce((s, i) => s + i.p.price * i.qty, 0);
    setTimeout(() => {
      document.querySelectorAll("[data-q]").forEach((b) => b.onclick = () => { const it = cart.find((c) => c.id === b.dataset.id); it.qty += +b.dataset.q; if (it.qty < 1) cart = cart.filter((c) => c !== it); saveCart(); route(); });
      const co = $("#checkout"); if (co) co.onclick = async () => {
        if (!session) { toast("Inicia sesión para comprar"); location.hash = "#/login"; return; }
        try { await api("/api/orders", { method: "POST", body: { items: cart } }); cart = []; saveCart(); toast("¡Pedido registrado!"); location.hash = "#/cuenta"; } catch (e) { toast(e.message); }
      };
    });
    if (!items.length) return `<h1 class="t">Tu carrito</h1>${empty('Tu carrito está vacío. <a href="#/catalogo" style="color:var(--o)">Ver catálogo</a>')}`;
    return `<h1 class="t">Tu carrito</h1><div class="card"><table><tr><th></th><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th></tr>
      ${items.map((i) => `<tr><td><img src="${esc(i.p.image)}" alt=""></td><td>${esc(i.p.name)}</td><td>${money(i.p.price)}</td>
      <td><div class="qty"><button data-q="-1" data-id="${i.id}">−</button>${i.qty}<button data-q="1" data-id="${i.id}">+</button></div></td><td>${money(i.p.price * i.qty)}</td></tr>`).join("")}</table>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px"><b style="font-size:20px">Total: <span style="color:var(--o)">${money(total)}</span></b><button class="btn pill" id="checkout">Finalizar compra</button></div></div>`;
  },
  login() { return authForm(false); },
  registro() { return authForm(true); },
  cuenta() {
    if (!session) { location.hash = "#/login"; return ""; }
    api("/api/my-orders").then((os) => { $("#orders").innerHTML = os.length ? `<table><tr><th>Fecha</th><th>Productos</th><th>Total</th></tr>${os.map((o) => `<tr><td>${new Date(o.createdAt).toLocaleString()}</td><td>${o.items.map((i) => `${i.qty}× ${esc(i.name)}`).join("<br>")}</td><td>${money(o.total)}</td></tr>`).join("")}</table>` : empty("Aún no tienes pedidos."); });
    return `<h1 class="t">Mi cuenta</h1><p>${esc(session.user.name)} · ${esc(session.user.email)}</p><h3>Mis pedidos</h3><div class="card" id="orders">Cargando…</div>`;
  },
  admin() {
    if (!session || session.user.role !== "admin") return `<div class="card auth"><h2>Acceso restringido</h2><p class="muted">Inicia sesión con una cuenta de administrador.</p><a class="btn" href="#/login">Iniciar sesión</a></div>`;
    setTimeout(() => adminTab(adminState.tab));
    return `<h1 class="t">Panel de administrador</h1><div class="tabs">${[["products", "Productos"], ["categories", "Categorías"], ["projects", "Proyectos"], ["users", "Usuarios"], ["orders", "Pedidos"]]
      .map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join("")}</div><div id="adminBody" class="card"></div>`;
  },
  notfound() { return `<div class="empty"><h2>Página no encontrada</h2><a class="btn" href="#/">Volver al inicio</a></div>`; }
};

function detail(p) {
  return `<div class="split dest"><div class="frame"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div><div>
    <h2>${esc(p.name)}</h2><p>${esc(p.description || "")}</p>${stars(p.rating, p.reviews)}
    ${(p.features || []).length ? `<div class="feat" style="margin-top:14px">${p.features.map((f) => `<div>${esc(f)}</div>`).join("")}</div>` : ""}
    <div class="bigprice">${money(p.price)} ${p.oldPrice ? `<small style="color:var(--mut);text-decoration:line-through;font-size:14px">${money(p.oldPrice)}</small>` : ""}</div>
    <button class="btn pill" onclick="addToCart('${p.id}')">COMPRAR AHORA</button></div></div>`;
}

function authForm(reg) {
  setTimeout(() => {
    $("#authF").onsubmit = async (e) => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); $("#authErr").textContent = "";
      try { const r = await api(reg ? "/api/register" : "/api/login", { method: "POST", body: f }); setSession(r); toast(reg ? "¡Cuenta creada!" : "¡Bienvenido!"); location.hash = r.user.role === "admin" ? "#/admin" : "#/"; }
      catch (err) { $("#authErr").textContent = err.message; }
    };
  });
  return `<div class="card auth"><h2 style="margin-top:0">${reg ? "Crear cuenta" : "Iniciar sesión"}</h2><form id="authF">
    ${reg ? `<label>Nombre</label><input name="name" required>` : ""}<label>Correo</label><input name="email" type="email" required>
    <label>Contraseña</label><input name="password" type="password" minlength="${reg ? 6 : 1}" required><div class="err" id="authErr"></div>
    <button class="btn block">${reg ? "Registrarme" : "Entrar"}</button></form>
    <p class="muted" style="text-align:center">${reg ? `¿Ya tienes cuenta? <a href="#/login" style="color:var(--o)">Inicia sesión</a>` : `¿No tienes cuenta? <a href="#/registro" style="color:var(--o)">Crea una</a>`}</p></div>`;
}

// ===== admin =====
const adminState = { tab: "products" };
const SECTIONS = [["catalogo", "Catálogo"], ["promociones", "Promociones"], ["mas-vendidos", "Más vendidos"], ["novedades", "Novedades"], ["combos", "Combos"], ["destacado", "Destacado"], ["recomendados", "Recomendados"]];
async function reloadStore() { store = await api("/api/store"); }

async function adminTab(tab) {
  adminState.tab = tab;
  document.querySelectorAll("[data-tab]").forEach((b) => { b.classList.toggle("on", b.dataset.tab === tab); b.onclick = () => adminTab(b.dataset.tab); });
  const body = $("#adminBody"); if (!body) return;
  try {
    if (tab === "products") {
      body.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:12px"><b>${store.products.length} productos</b><button class="btn sm" id="newP">+ Nuevo producto</button></div>
      <table><tr><th></th><th>Nombre</th><th>Precio</th><th>Categoría</th><th>Secciones</th><th></th></tr>${store.products.map((p) => `<tr><td><img src="${esc(p.image)}" alt=""></td><td>${esc(p.name)}</td><td>${money(p.price)}</td>
      <td>${esc((store.categories.find((c) => c.id === p.category) || {}).name || "-")}</td><td>${(p.sections || []).join(", ")}</td>
      <td style="white-space:nowrap"><button class="btn sm ghost" data-ed="${p.id}">Editar</button> <button class="btn sm danger" data-del="${p.id}">Eliminar</button></td></tr>`).join("")}</table>`;
      $("#newP").onclick = () => productForm({});
      body.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => productForm(store.products.find((p) => p.id === b.dataset.ed)));
      body.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => del("products", b.dataset.del));
    } else if (tab === "categories" || tab === "projects") {
      const list = store[tab];
      body.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:12px"><b>${list.length} registros</b><button class="btn sm" id="newC">+ Nuevo</button></div>
      <table><tr><th></th><th>Nombre</th><th>ID</th><th></th></tr>${list.map((c) => `<tr><td><img src="${esc(c.image)}" alt=""></td><td>${esc(c.name)}</td><td>${esc(c.id)}</td>
      <td style="white-space:nowrap"><button class="btn sm ghost" data-ed="${c.id}">Editar</button> <button class="btn sm danger" data-del="${c.id}">Eliminar</button></td></tr>`).join("")}</table>`;
      $("#newC").onclick = () => simpleForm(tab, {});
      body.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => simpleForm(tab, list.find((c) => c.id === b.dataset.ed)));
      body.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => del(tab, b.dataset.del));
    } else if (tab === "users") {
      const us = await api("/api/admin/users");
      body.innerHTML = `<b>${us.length} usuarios</b><table style="margin-top:12px"><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registrado</th><th></th></tr>${us.map((u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td>${new Date(u.createdAt).toLocaleDateString()}</td>
      <td style="white-space:nowrap">${u.id === session.user.id ? "(tú)" : `<button class="btn sm ghost" data-role="${u.id}" data-r="${u.role === "admin" ? "user" : "admin"}">${u.role === "admin" ? "Quitar admin" : "Hacer admin"}</button> <button class="btn sm danger" data-del="${u.id}">Eliminar</button>`}</td></tr>`).join("")}</table>`;
      body.querySelectorAll("[data-role]").forEach((b) => b.onclick = async () => { try { await api("/api/admin/users/" + b.dataset.role, { method: "PUT", body: { role: b.dataset.r } }); adminTab("users"); } catch (e) { toast(e.message); } });
      body.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => del("users", b.dataset.del));
    } else if (tab === "orders") {
      const os = await api("/api/admin/orders");
      body.innerHTML = os.length ? `<table><tr><th>Fecha</th><th>Cliente</th><th>Productos</th><th>Total</th></tr>${os.map((o) => `<tr><td>${new Date(o.createdAt).toLocaleString()}</td><td>${esc(o.userName)}</td><td>${o.items.map((i) => `${i.qty}× ${esc(i.name)}`).join("<br>")}</td><td>${money(o.total)}</td></tr>`).join("")}</table>` : empty("Aún no hay pedidos.");
    }
  } catch (e) { body.innerHTML = empty(e.message); }
}
async function del(key, id) {
  if (!confirm("¿Seguro que quieres eliminarlo?")) return;
  try { await api(`/api/admin/${key}/${id}`, { method: "DELETE" }); await reloadStore(); toast("Eliminado"); adminTab(adminState.tab); } catch (e) { toast(e.message); }
}
function modal(html, onSubmit) {
  const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<form class="card">${html}<div class="err" id="mErr"></div><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn ghost" id="mCancel">Cancelar</button><button class="btn">Guardar</button></div></form>`;
  document.body.appendChild(m); m.querySelector("#mCancel").onclick = () => m.remove();
  const up = m.querySelector("#imgFile"); if (up) up.onchange = () => { const r = new FileReader(); r.onload = async () => { try { const { url } = await api("/api/admin/upload", { method: "POST", body: { data: r.result } }); m.querySelector("[name=image]").value = url; m.querySelector("#imgPrev").src = url; } catch (e) { toast(e.message); } }; r.readAsDataURL(up.files[0]); };
  m.querySelector("form").onsubmit = async (e) => { e.preventDefault(); try { await onSubmit(new FormData(e.target)); m.remove(); await reloadStore(); toast("Guardado"); adminTab(adminState.tab); } catch (err) { m.querySelector("#mErr").textContent = err.message; } };
}
const imgField = (v) => `<label>Imagen</label><div style="display:flex;gap:10px;align-items:center"><img id="imgPrev" src="${esc(v || "")}" style="width:60px;height:60px;object-fit:contain;background:var(--soft);border-radius:6px"><div style="flex:1"><input name="image" value="${esc(v || "")}" placeholder="/img/... o URL" required><input type="file" id="imgFile" accept="image/*" style="margin-top:6px"></div></div>`;
function productForm(p) {
  modal(`<h2 style="margin-top:0">${p.id ? "Editar" : "Nuevo"} producto</h2><label>Nombre</label><input name="name" value="${esc(p.name || "")}" required>
    <div class="f2"><div><label>Precio (S/)</label><input name="price" type="number" step="0.01" value="${p.price ?? ""}" required></div><div><label>Precio anterior (opcional)</label><input name="oldPrice" type="number" step="0.01" value="${p.oldPrice ?? ""}"></div>
    <div><label>Descuento % (opcional)</label><input name="discount" type="number" value="${p.discount ?? ""}"></div><div><label>Etiqueta (ej. NUEVO)</label><input name="badge" value="${esc(p.badge || "")}"></div>
    <div><label>Valoración (0-5)</label><input name="rating" type="number" step="0.1" min="0" max="5" value="${p.rating ?? 4.5}"></div><div><label>N° reseñas</label><input name="reviews" type="number" value="${p.reviews ?? 0}"></div></div>
    <label>Categoría</label><select name="category"><option value="">—</option>${store.categories.map((c) => `<option value="${c.id}" ${c.id === p.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
    ${imgField(p.image)}<label>Descripción</label><textarea name="description" rows="2">${esc(p.description || "")}</textarea>
    <label>Características (una por línea)</label><textarea name="features" rows="3">${esc((p.features || []).join("\n"))}</textarea>
    <label>Mostrar en secciones</label><div class="checks">${SECTIONS.map(([k, l]) => `<label><input type="checkbox" name="sections" value="${k}" ${(p.sections || []).includes(k) ? "checked" : ""}>${l}</label>`).join("")}</div>`,
    async (fd) => {
      const num = (v) => (v === "" ? null : Number(v));
      const body = { name: fd.get("name"), price: Number(fd.get("price")), oldPrice: num(fd.get("oldPrice")), discount: num(fd.get("discount")), badge: fd.get("badge"), rating: Number(fd.get("rating") || 0), reviews: Number(fd.get("reviews") || 0),
        category: fd.get("category"), image: fd.get("image"), description: fd.get("description"), features: fd.get("features").split("\n").map((s) => s.trim()).filter(Boolean), sections: fd.getAll("sections") };
      await api(p.id ? "/api/admin/products/" + p.id : "/api/admin/products", { method: p.id ? "PUT" : "POST", body });
    });
}
function simpleForm(key, c) {
  modal(`<h2 style="margin-top:0">${c.id ? "Editar" : "Nuevo"} ${key === "categories" ? "categoría" : "proyecto"}</h2><label>Nombre</label><input name="name" value="${esc(c.name || "")}" required>
    ${key === "categories" && !c.id ? `<label>ID (para la URL, ej. jardin)</label><input name="id" pattern="[a-z0-9-]+" required>` : ""}
    ${key === "projects" ? `<label>Descripción</label><textarea name="description" rows="2">${esc(c.description || "")}</textarea>` : ""}${imgField(c.image)}`,
    async (fd) => { const body = Object.fromEntries(fd); await api(c.id ? `/api/admin/${key}/${c.id}` : `/api/admin/${key}`, { method: c.id ? "PUT" : "POST", body }); });
}

// ===== router =====
function route() {
  const [, name = "", arg] = (location.hash || "#/").split("/");
  const fn = name === "" ? pages.home : pages[name] || pages.notfound;
  app.innerHTML = fn(arg);
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
(async function init() {
  renderUser(); saveCart();
  try { store = await api("/api/store"); } catch { app.innerHTML = empty("No se pudo conectar con el servidor."); return; }
  if (session) api("/api/me").then((u) => setSession({ ...session, user: u })).catch(() => {});
  route();
})();
