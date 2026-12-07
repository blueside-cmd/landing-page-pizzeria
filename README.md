# Retro Pizza — Landing page

Landing page estática, responsive y sin frameworks para **Retro Pizza**, una pizzería artesanal ficticia de Bogotá. Incluye las 11 secciones solicitadas, un formulario de pedido que genera un mensaje de WhatsApp y está lista para desplegarse en Railway con Docker y Caddy.

> **Aviso:** el nombre, la historia, los precios, los testimonios, el teléfono, la dirección, el horario y las redes sociales son datos de ejemplo. Reemplázalos antes de publicar.

---

## 1. Estructura del proyecto

```
landing-page/
├── public/
│   ├── index.html          # Página completa (11 secciones + SEO/JSON-LD)
│   ├── css/
│   │   └── styles.css      # Sistema de diseño y responsive
│   ├── js/
│   │   └── script.js       # Menú, animaciones, pedido y WhatsApp
│   ├── fonts/              # Shrikhand y Outfit (WOFF2 local)
│   ├── img/                # Imágenes WebP, logo, favicon y OG
│   ├── robots.txt
│   └── sitemap.xml
├── Dockerfile
├── Caddyfile
├── README.md
├── .dockerignore
└── .gitignore
```

Tecnologías: **HTML5, CSS3 y JavaScript vanilla**. No hay build, dependencias, base de datos ni claves de API.

---

## 2. Ejecutar en local

### Opción A: servidor estático

Desde la raíz del proyecto:

```bash
python -m http.server 8080 --directory public
```

Abre <http://localhost:8080>.

También sirve cualquier servidor estático (Live Server, `npx serve`, etc.). No abras `index.html` con `file://`, porque las rutas relativas y el DOM funcionan mejor por HTTP.

### Opción B: Docker

```bash
docker build -t retro-pizza .
docker run --rm -p 8080:8080 retro-pizza
```

Abre <http://localhost:8080>. La configuración escucha en `PORT` y usa `8080` por defecto.

---

## 3. Despliegue en Railway

1. Sube el proyecto a un repositorio de GitHub.
2. En Railway: **New Project → Deploy from GitHub repo**.
3. Railway detecta el `Dockerfile`. No necesitas variables adicionales: la plataforma inyecta `PORT`.
4. En **Settings → Networking**, pulsa **Generate Domain**.
5. Comprueba `https://tu-dominio/healthz`; debe responder `ok`.

Notas:

- Caddy sirve el contenido de `/srv` y desactiva `auto_https` porque Railway termina TLS en su borde. No actives HTTPS dentro del contenedor.
- `/healthz` está disponible para el healthcheck de Railway.
- Las imágenes y tipografías se sirven con caché de 30 días; CSS/JS se revalidan cada hora y el HTML siempre se revalida.
- Las rutas inexistentes devuelven 404. La navegación interna usa anclas (`#seccion`), así que no depende de rutas del servidor.

---

## 4. Personalización obligatoria antes de publicar

### 4.1 Número de WhatsApp

En `public/js/script.js`, cambia:

```js
const WHATSAPP_NUMBER = '573001234567';
```

Formato: **código de país + número, sin `+`, espacios ni guiones** (ej. `573101234567`).

También actualiza los enlaces directos de WhatsApp en `public/index.html`:

- Barra de contacto y footer: `href="https://wa.me/573001234567"`.

### 4.2 Teléfono, dirección, horario y redes

Busca en `public/index.html` y reemplaza:

| Dato | Valor actual (ejemplo) |
| --- | --- |
| Teléfono | `+57 300 123 4567` / `tel:+573001234567` |
| Dirección | `Cra. 45 #12-34, Barrio Ejemplo, Bogotá` |
| Horario | Lun–Jue 12:00–22:00 · Vie–Sáb 12:00–23:00 · Dom 12:00–21:00 |
| Instagram / Facebook / TikTok | `https://www.instagram.com/`, etc. |
| Dominio canónico y OG | `https://retropizza.example/` |

Actualiza también los datos estructurados JSON-LD al inicio de `index.html`, `robots.txt` y `sitemap.xml`.

### 4.3 Precios y promoción

Los precios aparecen en tres lugares que deben quedar sincronizados:

1. Texto visible de las tarjetas y del selector (`index.html`).
2. Mapa `PRODUCTS` (`array` de objetos) en `script.js`.
3. Opciones del `<select id="producto">` en `index.html`.

Reglas actuales de ejemplo:

- Domicilio: **$5.000**.
- Domicilio gratis desde **$60.000** o con el **Combo Dúo Retro**.
- Cantidad máxima: **20**.
- Combo: 2 pizzas medianas + bebida 1,5 L por **$46.900** (antes $54.000).

Para cambiar estas reglas, edita `DELIVERY_FEE`, `FREE_DELIVERY_FROM` y `MAX_QTY` en `script.js`, y los textos correspondientes en el HTML.

### 4.4 Testimonios y reseñas

Los tres testimonios y la calificación `4,8/5` son ficticios y están marcados como tales en la interfaz. Sustitúyelos por opiniones reales con autorización o elimina la sección.

---

## 5. Imágenes: qué reemplazar

Todas las imágenes finales están en `public/img` y se sirven en **WebP** (el logo y el favicon son PNG/SVG). Las fotografías son **provisionales de stock**; lo ideal es reemplazarlas por fotografía propia del local y de los productos, manteniendo nombres, proporciones y pesos bajos.

| Archivo | Uso | Sugerencia de reemplazo |
| --- | --- | --- |
| `hero.webp` / `hero-640.webp` | Héroe (4:5) | Foto horizontal/vertical propia de una pizza recién horneada; exportar en dos anchos (640 y 960 px). |
| `margarita.webp` | Tarjeta Margarita (4:3) | Foto cenital de la pizza real. |
| `pepperoni.webp` | Tarjeta Pepperoni (4:3) | Foto cenital de la pizza real. |
| `hawaiana.webp` | Tarjeta Hawaiana (4:3) | Foto cenital de la pizza real. |
| `cuatro-quesos.webp` | Tarjeta Cuatro Quesos (4:3) | Foto cenital de la pizza real. |
| `carnes.webp` | Tarjeta Carnes (4:3) | Foto cenital de la pizza real. |
| `vegetariana.webp` | Tarjeta Vegetariana (4:3) | Foto cenital de la pizza real. |
| `nosotros.webp` | Sección Nosotros (4:5) | Foto del equipo amasando o del local. |
| `servicio-01.webp` | Galería, interior (4:5) | Foto vertical del salón. |
| `galeria-horno.webp` | Galería, horno (3:2) | Foto del horno con pizza entrando. |
| `galeria-masa.webp` | Galería, masa (4:3) | Foto de bolas de masa fermentando. |
| `galeria-amigos.webp` | Galería, mesa (3:4) | Foto de clientes compartiendo (con consentimiento). |
| `logo.png` | Logo del header (780×200) | Logo definitivo en PNG con fondo transparente o SVG. |
| `og-image.webp` | Vista previa social (1200×630) | Composición con logo, eslogan y foto real. |
| `favicon.svg` | Icono del navegador | Isotipo de la marca. |

Recomendaciones:

- Exporta en WebP con calidad 80–85 y ancho máximo de 1200 px.
- Conserva los atributos `width` y `height` para evitar saltos de layout.
- Actualiza los textos `alt` si cambia el contenido de la foto.
- Si cambias las proporciones, ajusta los `aspect-ratio` en `styles.css`.
- La carpeta `public/img/raw/` contiene fuentes sin optimizar y **no debe publicarse**; ya está en `.gitignore`.

### Créditos de las imágenes provisionales

Las fotografías se obtuvieron de **Unsplash** (Unsplash License) y **Wikimedia Commons**. Las de Wikimedia requieren atribución; se listan a continuación. Las imágenes de Unsplash no exigen atribución, pero se recomienda conservar el crédito si se reutilizan. Todas las fotografías de Wikimedia fueron recortadas, redimensionadas y convertidas a WebP; esas adaptaciones se distribuyen bajo la misma licencia de la obra original.

| Imagen final | Fuente | Autor | Licencia |
| --- | --- | --- | --- |
| `hawaiana.webp` | [Hawaiian pizza image.jpg](https://commons.wikimedia.org/wiki/File:Hawaiian_pizza_image.jpg) | Elsie Hui | CC BY 2.0 |
| `cuatro-quesos.webp` | [Four Cheese - Pizza 500 2023-11-10.jpg](https://commons.wikimedia.org/wiki/File:Four_Cheese_-_Pizza_500_2023-11-10.jpg) | Andy Li | CC0 |
| `nosotros.webp` | [Woman topping with tomato sauce a homemade pizza dough](https://commons.wikimedia.org/wiki/File:Woman_topping_with_tomato_sauce_a_homemade_pizza_dough._(51630382202).jpg) | Nenad Stojkovic | CC BY 2.0 |
| `servicio-01.webp` | [Brozinni Pizzeria - October 2023 - Sarah Stierch 03.jpg](https://commons.wikimedia.org/wiki/File:Brozinni_Pizzeria_-_October_2023_-_Sarah_Stierch_03.jpg) | Missvain | CC0 |
| `galeria-horno.webp` | [Pizza baking in Wood-fired oven.jpg](https://commons.wikimedia.org/wiki/File:Pizza_baking_in_Wood-fired_oven.jpg) | Jared Tarbell | CC BY 2.0 |
| `galeria-masa.webp` | [生地玉.JPG](https://commons.wikimedia.org/wiki/File:%E7%94%9F%E5%9C%B0%E7%8E%89.JPG) | 赤犬 | CC BY-SA 3.0 |

Imágenes de **Unsplash** usadas como base para `hero.webp`, `margarita.webp`, `pepperoni.webp`, `carnes.webp`, `vegetariana.webp` y `galeria-amigos.webp`. Licencia: <https://unsplash.com/license>.

`logo.png`, `og-image.webp` y `favicon.svg` son composiciones propias creadas para esta demo con tipografías libres (Shrikhand y Outfit, SIL Open Font License).

---

## 6. Funcionalidad del formulario

- Campos obligatorios: nombre, teléfono, producto/promoción, cantidad y modalidad.
- La dirección solo es obligatoria si se elige **Domicilio**; se oculta y se limpia el error al elegir **Recoger en el local**.
- Validaciones: nombre de 3–60 caracteres; celular colombiano de 10 dígitos que empiece por 3; cantidad entera entre 1 y 20; dirección de 8–120 caracteres.
- Resumen en vivo con subtotal, costo de domicilio y total estimado.
- Al enviar, se abre `wa.me` con el pedido codificado. Si el navegador bloquea la pestaña, se muestra un enlace alternativo.
- No se envía nada a un servidor ni se almacenan datos: todo ocurre en el navegador.
- Botones **Pedir** de las tarjetas y de la promoción: seleccionan el producto, actualizan el resumen, hacen scroll al formulario y enfocan el nombre.

Para probar sin un número real, usa el número de ejemplo y verifica que WhatsApp muestre el mensaje. **No se realizan pedidos reales.**

---

## 7. Accesibilidad y SEO

- HTML semántico, un solo `h1`, jerarquía de encabezados y landmarks (`header`, `nav`, `main`, `footer`).
- Enlace «Saltar al contenido», foco visible, navegación por teclado y cierre del menú móvil con `Escape`.
- Etiquetas visibles en todos los campos, `aria-describedby` para ayudas y errores, y región `aria-live` para el estado del pedido.
- Contraste revisado sobre la paleta; se respeta `prefers-reduced-motion`.
- Imágenes con `alt` descriptivo (decorativas con `alt=""`), `width`/`height`, `loading="lazy"` salvo el héroe.
- Metadatos Open Graph/Twitter, canonical, `robots.txt`, `sitemap.xml` y JSON-LD de tipo `Restaurant`.
- Tipografías locales con `font-display: swap` y precarga.

Pendiente al publicar: reemplazar el dominio `retropizza.example` en canonical, OG, JSON-LD, `robots.txt` y `sitemap.xml`.

---

## 8. Checklist de verificación

- [ ] Los enlaces del menú y del footer llevan a cada sección.
- [ ] El menú móvil abre/cierra con botón, clic fuera y `Escape`.
- [ ] Las tarjetas del menú y el combo seleccionan el producto correcto.
- [ ] Domicilio muestra la dirección; «Recoger» la oculta y no la exige.
- [ ] El total cambia con cantidad, producto y modalidad.
- [ ] El envío con errores marca campos y enfoca el primero.
- [ ] El envío válido abre WhatsApp con el mensaje completo.
- [ ] Sin errores en la consola del navegador.
- [ ] Revisión visual en 1440 px, 768 px y 390 px.
- [ ] Datos de contacto, dominio, precios e imágenes reemplazados.

---

## 9. Notas técnicas

- No hay cookies, analítica, autenticación, base de datos, pagos ni APIs externas.
- El único enlace saliente relevante es WhatsApp (`wa.me`) y Google Maps.
- Los precios se formatean con `Intl.NumberFormat('es-CO')`.
- Si se cambia el número de WhatsApp, recuerda actualizar tanto la constante de `script.js` como los enlaces `wa.me` del HTML.
- El proyecto no incluye `package.json` a propósito: es estático y no requiere build.
