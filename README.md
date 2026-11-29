# Zona Orange (Promart)

Web de la marca propia Orange con tienda, registro de usuarios, carrito y panel de administrador.
Todos los datos se guardan en `data/data.json`.

## Cómo ejecutarlo (Visual Studio Code)
1. Instala Node.js 18 o superior (https://nodejs.org).
2. Abre esta carpeta en VS Code y en la terminal ejecuta:
   ```
   npm install
   npm start
   ```
3. Abre http://localhost:3000

## Administrador
- Correo: `admin@orange.pe`
- Contraseña: `admin123`

Entra con ese usuario y pulsa el ícono de usuario → "Panel de administrador" (o ve a http://localhost:3000/#/admin).
Desde ahí puedes crear, editar y eliminar productos, categorías y proyectos, subir imágenes, ver usuarios
(y darles o quitarles rol admin) y ver los pedidos.

## Estructura
- `server.js` — servidor Express + API que lee/escribe `data/data.json`
- `public/` — la web (HTML, CSS, JS) y las imágenes
- Para reiniciar los datos, borra `data/data.json`: se vuelve a crear con los datos de ejemplo al iniciar.
