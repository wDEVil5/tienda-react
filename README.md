<div align="center">

# 🛒 SumarketExpress

**E-commerce full-stack de un minimarket** — tienda en React sobre una API propia
construida con Express, PostgreSQL y Prisma. Proyecto personal de aprendizaje.

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)

![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Brandfetch](https://img.shields.io/badge/Brandfetch-171717?style=for-the-badge&logo=brandfetch&logoColor=white)
![Brevo](https://img.shields.io/badge/Brevo-0B996E?style=for-the-badge&logo=brevo&logoColor=white)
![Mercado Pago](https://img.shields.io/badge/Mercado_Pago-00B1EA?style=for-the-badge&logo=mercadopago&logoColor=white)
![Google Auth](https://img.shields.io/badge/Google_Auth-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

[**🌐 Ver demo en vivo**](https://sumarketexpress.sumarket.workers.dev/)

</div>

> La demo consume la **API propia desplegada** (Render + Supabase). Si el plan
> gratuito de la API está dormido y la primera petición expira, el catálogo cae
> automáticamente a [Fake Store](https://fakestoreapi.com/) como respaldo; recargar lo soluciona.

![Vista previa de la tienda](./src/assets/vistaprevia.png)
![Vista del panel de administración](./src/assets/vistaAdmin.png)

## ✨ Stack

**Frontend** — React 19, React Router, Vite. Hooks, Context API y `useReducer`;
CSS Modules + design tokens para un sistema visual responsive (tipografía Inter, azul
`#3158c9` sobre tinta `#172942`) y un set de iconos SVG propio (`Icono`). Vitest + Testing Library.

**Backend** — Node.js + Express 5 (API REST), PostgreSQL 16 con Prisma 7 y
migraciones versionadas, Zod para validar todo contrato de entrada. Argon2id y
sesiones con token hasheado en cookie `httpOnly`; login con Google (verificación
del ID token en el servidor). Cloudinary + Sharp para imágenes y Brandfetch para logos de marcas, correo transaccional
(Brevo) y Mercado Pago Checkout Pro con webhook verificado. `node:test` + Supertest.

## 🧩 Funcionalidades

### 🛍️ Tienda pública
- Inicio editorial: **hero con carrusel de banners** administrable (estilo "producto con
  texto" sobre círculo, con burbuja de descuento, o imagen completa), franja de beneficios,
  marcas, destacados, **lo más vendido** (ranking real de ventas) y ofertas — sin catálogo embutido.
- Navegación tipo supermercado: **mega-menú** de categorías con subcategorías y
  **buscador** con **autocompletado en vivo**, historial de búsquedas y resultados
  **tolerantes a la separación** (escribir "camposur" encuentra la marca "Campo Sur").
- **Páginas de listado** por categoría/subcategoría/búsqueda/ofertas con breadcrumb,
  orden, paginación, **píldoras contextuales** que bajan al siguiente nivel de la
  taxonomía y **sidebar de filtros** (marcas, rango de precio y atributos, calculados
  por facetas del servidor).
- Ficha de producto minimalista: galería con **miniaturas flotantes** a un costado,
  **panel de compra sticky**, descripción y datos del producto, **reseñas y calificaciones**,
  y filas con scroll de **productos similares** y "te podrían interesar".
- **Barra de progreso** de carga ligada a la actividad de red real, y navegación que
  **precarga la ficha** antes de mostrarla (sin páginas a medio cargar).
- **Reseñas con compra verificada**: solo califica quien compró el producto; el promedio y
  las estrellas se ven también en las tarjetas del catálogo.
- **Favoritos** (lista de deseos por cuenta): corazón en tarjetas y ficha, con página propia
  en formato compacto (agregar al carrito o quitar desde la fila).
- **Modal de acceso**: el login/registro se abre sobre la misma página (sin navegar), con un
  mensaje según la acción y reanudándola al iniciar sesión.
- Carrito persistente (`localStorage`) con deshacer, barra de **envío gratis** y drawer accesible.
- **Checkout** en dos pasos (retiro o despacho), cotización en vivo y pago iniciado desde el
  servidor; si falta stock, muestra qué productos y permite **ajustar las cantidades en línea**.
- Cuentas de cliente: registro/login (correo o Google), recuperación de contraseña por
  enlace de un solo uso (también para el staff), **área de cuenta** con resumen,
  direcciones, favoritos, datos y seguridad, historial y detalle de pedidos.
- **Páginas informativas** (Cómo comprar, Preguntas frecuentes, Sobre nosotros, términos y
  privacidad) editables desde el panel en Markdown, y una página 404 propia.
- **Boletín** con suscripción desde el footer y baja con un clic; el footer muestra las
  redes de la tienda que se configuran en el panel (Identidad).
- Responsive, con foco visible y navegación por teclado.

### 🔐 Panel de administración
Interfaz clara y minimalista, con barra lateral y pensada para escritorio y tablet.
Resumen (KPIs, gráficos SVG sin librerías), Pedidos (comanda + CSV), Productos
(con **taxonomía de 3 niveles asignable** por producto y atributos por categoría),
Inventario (con bitácora de movimientos), Clientes, Categorías (**taxonomía de 3
niveles + atributos configurables**), Marcas, Envíos, Identidad, Contenido (Markdown),
Banners, **Reseñas** (moderación), Equipo y Cuenta propia. Control por rol (`ADMIN` / `OPERADOR`).

### ⚙️ API propia (garantías del servidor)
- Los **montos, descuentos, envío y stock los recalcula el servidor**: el cliente
  solo manda productos, cantidades y modalidad de entrega.
- **Reserva atómica de stock** y máquina de estados por modalidad de entrega, con
  snapshots históricos por pedido.
- Disponibilidad honesta (`disponible` = stock − reservado) y suscripción "Avísame".
- **Facetas** de catálogo (marcas, precio, atributos) para el sidebar del listado.
- **Búsqueda tolerante a la separación** (marcas/categorías por coincidencia sin
  separadores) y **fallback de tercer nivel**: si una subcategoría hija aún no tiene
  productos, el listado y las facetas caen a su subcategoría padre.
- **Reseñas con compra verificada** (cruce con pedidos pagados del cliente) y **agregado
  denormalizado** (promedio + conteo) por producto; **favoritos** por cuenta.
- Webhook de Mercado Pago **idempotente** y con **firma verificada** (`x-signature`
  HMAC-SHA256) que avanza stock/pedido tras la aprobación; al volver del checkout el
  servidor **reconcilia** el pago contra Mercado Pago (por si el webhook se atrasa). La
  confirmación por correo sale al **aprobarse el pago** (no al crear el pedido), y un
  **barrido interno** expira los pedidos impagos liberando su reserva.
- Correo transaccional con plantillas HTML (confirmación, cambio de estado,
  recuperación, boletín, reposición de stock).

### 🔒 Seguridad
- **Autenticación:** contraseñas con Argon2id; sesiones con token hasheado en cookie
  `httpOnly` (`Secure` + `SameSite` en producción); login con Google verificando la
  **audiencia** del ID token en el servidor.
- **Autorización:** la identidad sale **siempre de la sesión** (nunca del cuerpo de la
  petición); el acceso a datos se acota por dueño (sin IDOR) y el panel va por rol
  (`ADMIN`/`OPERADOR`).
- **Entrada validada** con Zod en modo estricto (bloquea *mass assignment*) y **rate
  limit** por IP —con cuotas separadas— en login, registro y login con Google.
- **Cabeceras de seguridad** con Helmet (HSTS, `nosniff`, `Referrer-Policy: no-referrer`),
  **CORS** restringido a un origen y **PII minimizada** en endpoints sin sesión (p. ej. el
  correo va enmascarado en el estado de pago).
- **Base de datos** con RLS *deny-all* en Supabase: solo el backend accede como dueño.
- Revisión **whitebox** siguiendo el **OWASP API Security Top 10** (2026-08), con los
  hallazgos accionables corregidos.

## 🏗️ Arquitectura

Frontend y `backend/` son aplicaciones separadas en el mismo repo. La API es un
monolito modular:

```text
routes → services → repositories → Prisma → PostgreSQL
```

La UI se comunica por HTTP y **normaliza las respuestas**, así el respaldo Fake Store
puede retirarse sin acoplar la interfaz a su estructura.

## 🚀 Despliegue en producción

Desplegado de forma gratuita (portafolio); el frontend se publica en cada push a `main`
y la API aplica sus migraciones durante el build.

| Capa | Servicio |
|---|---|
| Frontend | Cloudflare Pages |
| API | Render |
| Base de datos | Supabase (PostgreSQL, con RLS activo) |
| Imágenes | Cloudinary |
| Logos de marcas | Brandfetch |
| Correo | Brevo |
| Pagos | Mercado Pago (pruebas) |
| Login social | Google Identity Services |

> **Limitación conocida (Safari):** front (`workers.dev`) y API (`onrender.com`) son
> sitios distintos, así que la cookie de sesión es *cross-site* (`SameSite=None; Secure`).
> Chrome la acepta; Safari la bloquea por defecto. Se resuelve con un dominio propio
> que unifique el origen. En local no ocurre.

## 💻 Ejecutar localmente

```bash
# 1. Frontend
git clone https://github.com/wDEVil5/tienda-react.git
cd tienda-react
npm install
npm run dev          # http://localhost:5173

# 2. API + base de datos (otra terminal, con PostgreSQL 16 iniciado)
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev          # http://localhost:3000
```

### 🐳 Con Docker (sin instalar PostgreSQL)

Requiere Docker Desktop corriendo. La base va en un contenedor; la app corre en el host
(hot-reload nativo):

```bash
cp .env.example .env           # raíz: credenciales de la base + VITE_API_URL
docker compose up -d db        # PostgreSQL 16 en el 5433 (para no chocar con uno nativo)
cd backend                     # DATABASE_URL → ...@localhost:5433/sumarket_express
npx prisma migrate deploy && npm run db:seed && npm run admin:create
npm run dev
```

También hay imágenes para el **stack completo** (`docker compose up -d --build` levanta base
+ API en contenedores, con **hot-reload** vía `docker-compose.override.yml`) y una imagen del
**frontend** (Vite → nginx). Detalle y solución de problemas en `backend/BACKEND.md` (§Docker).

Puntos de entrada de la API: catálogo, facetas y similares (`/api/productos`,
`/api/productos/facetas`, `/api/productos/:slug/similares`), categorías y marcas, pedidos
(`/api/pedidos/cotizar`, `/api/pedidos`), pagos (`/api/pagos`), reseñas (`/api/resenas`),
y cuentas de cliente (`/api/cuenta`, con favoritos en `/api/cuenta/favoritos`). Ver
`backend/` para el detalle.

## 🧪 Calidad

```bash
npm test && npm run lint && npm run build   # frontend
cd backend && npm test                      # backend
```

## 🗺️ Próximos pasos

1. **CI/CD con seguridad automatizada:** SAST y análisis de dependencias (SCA) en el
   pipeline, continuando la revisión OWASP API hecha a mano.
2. Dominio propio para unificar front y API bajo el mismo origen (resuelve las
   cookies cross-site en Safari).
3. Evitar el arranque en frío de la API en Render (ping periódico a `/api/health` o plan
   de pago).
4. Comercio: cupones de descuento, datos de factura de empresa, más medios de pago
   (Stripe y transferencia) y carrito asociado a la cuenta.
5. App móvil con React Native / Expo (fase posterior del roadmap).

El alcance y las decisiones de producto se mantienen en un PRD (Product Requirements Document).

---

Desarrollado por [Wilnes](https://github.com/wDEVil5).
