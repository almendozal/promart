const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data", "data.json");
const UPLOADS = path.join(__dirname, "public", "img", "uploads");
fs.mkdirSync(UPLOADS, { recursive: true });

// ---------- helpers JSON ----------
const hash = (pw, salt = crypto.randomBytes(16).toString("hex")) =>
  salt + ":" + crypto.scryptSync(pw, salt, 64).toString("hex");
const verify = (pw, stored) => {
  const [salt, h] = stored.split(":");
  const test = crypto.scryptSync(pw, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(h, "hex"), Buffer.from(test, "hex"));
};
const id = () => crypto.randomBytes(6).toString("hex");

function seed() {
  const p = (o) => ({ id: id(), oldPrice: null, discount: null, rating: 4.5, reviews: 0, badge: "", description: "", features: [], sections: [], category: "", ...o });
  return {
    users: [{ id: id(), name: "Administrador", email: "admin@orange.pe", password: hash("admin123"), role: "admin", createdAt: new Date().toISOString() }],
    categories: [
      { id: "bano", name: "Baño", image: "/img/bano.jpg" },
      { id: "dormitorio", name: "Dormitorio", image: "/img/dormitorio.jpg" },
      { id: "herramientas", name: "Herramientas y maquinarias", image: "/img/combo.jpg" },
      { id: "electricidad", name: "Gasfitería y electricidad", image: "/img/gasfiteria.jpg" },
      { id: "pinturas", name: "Acabados y pinturas", image: "/img/pintura.jpg" },
      { id: "construccion", name: "Construcción", image: "/img/construccion.jpg" },
      { id: "cocina", name: "Cocina", image: "/img/cocina.jpg" },
      { id: "jardin", name: "Jardín y terraza", image: "/img/parrilla.jpg" }
    ],
    projects: [
      { id: id(), name: "Reparaciones del hogar", image: "/img/casa.jpg", description: "Todo para arreglar y mejorar tu casa." },
      { id: id(), name: "Construcción", image: "/img/construccion.jpg", description: "Materiales y herramientas para construir." },
      { id: id(), name: "Organización de espacios", image: "/img/estante.jpg", description: "Estantes y cajas para ordenar." },
      { id: id(), name: "Instalaciones y mantenimiento", image: "/img/pintura.jpg", description: "Pinturas, gasfitería y electricidad." }
    ],
    products: [
      p({ name: "Taladro Inalámbrico Orange 20V", price: 399, oldPrice: 499, image: "/img/taladro.jpg", rating: 4.7, reviews: 126, category: "herramientas", sections: ["catalogo", "mas-vendidos", "destacado", "recomendados"], description: "Potencia y precisión en tus proyectos", features: ["20 V de potencia", "Mandril de 3/8\"", "Batería de larga duración", "Diseño compacto y ligero", "Ideal para hogar y trabajo"] }),
      p({ name: "Escalera metálica 5 niveles", price: 129, image: "/img/escalera.jpg", rating: 4.7, reviews: 642, category: "construccion", sections: ["catalogo", "recomendados"], description: "Escalera resistente y plegable." }),
      p({ name: "Caja de herramientas Orange", price: 89, image: "/img/caja.jpg", rating: 4.6, reviews: 88, category: "herramientas", badge: "NUEVO", sections: ["catalogo", "novedades"], description: "Caja resistente con organizador interno." }),
      p({ name: "Silla de oficina", price: 249, image: "/img/silla.jpg", rating: 4.2, reviews: 54, category: "dormitorio", badge: "NUEVO", sections: ["catalogo", "novedades"], description: "Silla ergonómica con malla transpirable." }),
      p({ name: "Mesa de escritorio", price: 329, image: "/img/escritorio.jpg", rating: 4.4, reviews: 31, category: "dormitorio", badge: "NUEVO", sections: ["novedades"], description: "Escritorio de madera con cajones." }),
      p({ name: "Cocina Orange", price: 1299, image: "/img/cocina.jpg", rating: 4.5, reviews: 20, category: "cocina", sections: ["catalogo"], description: "Módulo de cocina completo." }),
      p({ name: "Ropero Orange", price: 799, image: "/img/ropero.jpg", rating: 4.3, reviews: 41, category: "dormitorio", sections: ["catalogo"], description: "Ropero de madera con dos puertas." }),
      p({ name: "Estante organizador", price: 199, image: "/img/estante.jpg", rating: 4.5, reviews: 77, category: "construccion", sections: ["catalogo"], description: "Estante metálico de 4 niveles." }),
      p({ name: "Olla Orange 24 cm", price: 159, image: "/img/olla.jpg", rating: 4.6, reviews: 210, category: "cocina", sections: ["mas-vendidos"], description: "Olla de hierro fundido esmaltado." }),
      p({ name: "Pintura látex Blanco 4L", price: 69, image: "/img/pintura.jpg", rating: 4.8, reviews: 856, category: "pinturas", sections: ["recomendados", "mas-vendidos"], description: "Pintura lavable de alto rendimiento." }),
      p({ name: "Juego de comedor 4 sillas", price: 529, oldPrice: 699, discount: 25, image: "/img/comedor.jpg", rating: 4.4, reviews: 39, category: "cocina", sections: ["promociones"], description: "Mesa de madera con 4 sillas." }),
      p({ name: "Parrilla de acero 55 cm", price: 439, oldPrice: 629, discount: 30, image: "/img/parrilla.jpg", rating: 4.5, reviews: 63, category: "jardin", sections: ["promociones"], description: "Parrilla con ruedas y repisa lateral." }),
      p({ name: "Combo Orange", price: 499, oldPrice: 650, image: "/img/combo.jpg", rating: 4.8, reviews: 45, category: "herramientas", sections: ["combos"], description: "¿Qué incluye?", features: ["Taladro + accesorios", "Caja de herramientas", "Herramientas manuales", "Productos complementarios", "Precio especial del combo"] })
    ],
    orders: []
  };
}
function load() {
  if (!fs.existsSync(DATA)) save(seed());
  return JSON.parse(fs.readFileSync(DATA, "utf8"));
}
function save(db) { fs.writeFileSync(DATA, JSON.stringify(db, null, 2)); }
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt });

// ---------- sesiones (en memoria) ----------
const sessions = new Map();
function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const uid = sessions.get(token);
  const user = uid && load().users.find((u) => u.id === uid);
  if (!user) return res.status(401).json({ error: "Debes iniciar sesión" });
  req.user = user; next();
}
const admin = (req, res, next) => req.user.role === "admin" ? next() : res.status(403).json({ error: "Solo administradores" });

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// ---------- públicas ----------
app.get("/api/store", (req, res) => {
  const { products, categories, projects } = load();
  res.json({ products, categories, projects });
});

app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: "Completa todos los campos" });
  if (password.length < 6) return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
  const db = load();
  const mail = String(email).trim().toLowerCase();
  if (db.users.some((u) => u.email === mail)) return res.status(400).json({ error: "Ese correo ya está registrado" });
  const user = { id: id(), name: String(name).trim(), email: mail, password: hash(password), role: "user", createdAt: new Date().toISOString() };
  db.users.push(user); save(db);
  const token = crypto.randomBytes(24).toString("hex"); sessions.set(token, user.id);
  res.json({ token, user: publicUser(user) });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = load().users.find((u) => u.email === String(email || "").trim().toLowerCase());
  if (!user || !verify(String(password || ""), user.password)) return res.status(400).json({ error: "Correo o contraseña incorrectos" });
  const token = crypto.randomBytes(24).toString("hex"); sessions.set(token, user.id);
  res.json({ token, user: publicUser(user) });
});
app.post("/api/logout", (req, res) => { sessions.delete((req.headers.authorization || "").replace("Bearer ", "")); res.json({ ok: true }); });
app.get("/api/me", auth, (req, res) => res.json(publicUser(req.user)));

app.post("/api/orders", auth, (req, res) => {
  const db = load();
  const items = (req.body.items || []).map((it) => {
    const p = db.products.find((x) => x.id === it.id);
    return p && { id: p.id, name: p.name, price: p.price, qty: Math.max(1, parseInt(it.qty) || 1) };
  }).filter(Boolean);
  if (!items.length) return res.status(400).json({ error: "El carrito está vacío" });
  const order = { id: id(), userId: req.user.id, userName: req.user.name, items, total: items.reduce((s, i) => s + i.price * i.qty, 0), createdAt: new Date().toISOString() };
  db.orders.push(order); save(db); res.json(order);
});
app.get("/api/my-orders", auth, (req, res) => res.json(load().orders.filter((o) => o.userId === req.user.id).reverse()));

// ---------- admin ----------
const crud = (key) => {
  app.post(`/api/admin/${key}`, auth, admin, (req, res) => {
    const db = load(); const item = { ...req.body, id: req.body.id || id() };
    db[key].push(item); save(db); res.json(item);
  });
  app.put(`/api/admin/${key}/:id`, auth, admin, (req, res) => {
    const db = load(); const i = db[key].findIndex((x) => x.id === req.params.id);
    if (i < 0) return res.status(404).json({ error: "No encontrado" });
    db[key][i] = { ...db[key][i], ...req.body, id: req.params.id }; save(db); res.json(db[key][i]);
  });
  app.delete(`/api/admin/${key}/:id`, auth, admin, (req, res) => {
    const db = load(); db[key] = db[key].filter((x) => x.id !== req.params.id); save(db); res.json({ ok: true });
  });
};
["products", "categories", "projects"].forEach(crud);

app.get("/api/admin/users", auth, admin, (req, res) => res.json(load().users.map(publicUser)));
app.put("/api/admin/users/:id", auth, admin, (req, res) => {
  const db = load(); const u = db.users.find((x) => x.id === req.params.id);
  if (!u) return res.status(404).json({ error: "No encontrado" });
  if (u.id === req.user.id) return res.status(400).json({ error: "No puedes cambiar tu propio rol" });
  u.role = req.body.role === "admin" ? "admin" : "user"; save(db); res.json(publicUser(u));
});
app.delete("/api/admin/users/:id", auth, admin, (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: "No puedes eliminarte a ti mismo" });
  const db = load(); db.users = db.users.filter((x) => x.id !== req.params.id); save(db); res.json({ ok: true });
});
app.get("/api/admin/orders", auth, admin, (req, res) => res.json(load().orders.slice().reverse()));

app.post("/api/admin/upload", auth, admin, (req, res) => {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.+)$/.exec(req.body.data || "");
  if (!m) return res.status(400).json({ error: "Imagen no válida" });
  const name = id() + "." + m[1].replace("jpeg", "jpg");
  fs.writeFileSync(path.join(UPLOADS, name), Buffer.from(m[2], "base64"));
  res.json({ url: "/img/uploads/" + name });
});

load();
app.listen(PORT, () => console.log(`Zona Orange en http://localhost:${PORT}`));
