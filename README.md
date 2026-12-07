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

El proyecto está pensado para desplegarse como un contenedor Docker. No necesita build de Node, base de datos, variables de entorno propias ni secretos.

### 3.1 Pasos

1. Sube el proyecto a un repositorio de GitHub.
2. En Railway: **New Project → Deploy from GitHub repo** y selecciona el repositorio.
3. Railway detecta el `Dockerfile` y construye la imagen. No configures un *build command* ni un *start command*.
4. No añadas variables de entorno: Railway inyecta `PORT` y Caddy lo lee con `:{$PORT:8080}`. Si quieres forzar un puerto concreto, define `PORT` en **Variables**, pero no es necesario.
5. En **Settings → Networking**, pulsa **Generate Domain**.
6. Comprueba `https://tu-dominio/healthz`; debe responder `ok` con estado `200`.
7. Revisa los logs del despliegue: Caddy debe arrancar sin errores y las peticiones a `/`, `/css/styles.css`, `/js/script.js` e `/img/...` deben devolver `200`.

### 3.2 Notas de configuración

- Caddy sirve el contenido de `/srv` y desactiva `auto_https` porque Railway termina TLS en su borde. No actives HTTPS dentro del contenedor.
- `/healthz` está disponible para el healthcheck de Railway.
- Las imágenes y tipografías se sirven con caché de 30 días; CSS/JS se revalidan cada hora y el HTML siempre se revalida. Si reemplazas una imagen conservando el nombre, los clientes que ya la visitaron pueden ver la versión anterior durante ese periodo; usa un nombre nuevo o purga la caché.
- Las rutas inexistentes devuelven 404. La navegación interna usa anclas (`#seccion`), así que no depende de rutas del servidor ni de una configuración de SPA.
- La imagen base está fijada a `caddy:2.11-alpine` (serie 2.11, mantenida a diciembre de 2026). Revisa si hay una 2.x más reciente antes de publicar y reconstruye la imagen.
- El proyecto no incluye `railway.json`: Railway usa la detección automática del `Dockerfile`. Si necesitas fijar el healthcheck o la política de reinicio, puedes añadirlo más adelante.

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

Todas las imágenes finales están en `public/img` y se sirven en **WebP** (el logo y el favicon son PNG/SVG). La vista previa social es la excepción: usa JPEG para que WhatsApp, Facebook y LinkedIn la procesen de forma fiable. Las fotografías son **provisionales de stock**; lo ideal es reemplazarlas por fotografía propia del local y de los productos, manteniendo nombres, proporciones y pesos bajos.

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
| `og-image.jpg` | Vista previa social (1200×630) | Composición con logo, eslogan y foto real. Se usa JPEG para máxima compatibilidad; `og-image.webp` se conserva como fuente. |
| `favicon.svg` | Icono del navegador | Isotipo de la marca. |

Recomendaciones:

- Exporta las fotos en WebP con calidad 80–85 y ancho máximo de 1200 px; la imagen social debe ser JPEG.
- Conserva los atributos `width` y `height` para evitar saltos de layout.
- Actualiza los textos `alt` si cambia el contenido de la foto.
- Si cambias las proporciones, ajusta los `aspect-ratio` en `styles.css`.
- Si guardas fuentes sin optimizar, usa `public/img/raw/`; esa carpeta **no se publica** y ya está excluida en `.gitignore` y `.dockerignore`.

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

`logo.png`, `og-image.jpg` (generado desde `og-image.webp`) y `favicon.svg` son composiciones propias creadas para esta demo con tipografías libres (Shrikhand y Outfit, SIL Open Font License).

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
- Auditoría Lighthouse en Chromium (escritorio): **Accesibilidad 97, Prácticas recomendadas 100 y SEO 100**. El único aviso es el contraste de los números decorativos `.benefit-num` (1,24:1): son `aria-hidden="true"` y puramente ornamentales, así que se mantienen para no alterar el diseño. Lighthouse no ejecutó la categoría de rendimiento.
- Imágenes con `alt` descriptivo (decorativas con `alt=""`), `width`/`height`, `loading="lazy"` salvo el héroe.
- Metadatos Open Graph/Twitter, canonical, `robots.txt`, `sitemap.xml` y JSON-LD de tipo `Restaurant`.
- Tipografías locales con `font-display: swap` y precarga.

Pendiente al publicar: reemplazar el dominio `retropizza.example` en canonical, OG, JSON-LD, `robots.txt` y `sitemap.xml`.

---

## 8. Revisión responsive

Revisión realizada en diciembre de 2026 sobre **Chromium (Microsoft Edge 158 headless)** midiendo el DOM a distintos anchos. En móvil se usó un iframe con ancho CSS exacto: la opción `--window-size` de Edge headless no siempre fija el ancho de layout y produce capturas recortadas, así que no se usó como referencia.

### 8.1 Comprobaciones realizadas

| Ancho revisado | Menú | Navegación | Resultado |
| --- | --- | --- | --- |
| 1440, 1200, 1081, 1080, 1025 px | 3 columnas | Horizontal | Sin desbordamiento |
| 1024, 901 px | 2 columnas | Horizontal | Sin desbordamiento |
| 900, 821, 820, 768, 701, 700, 601 px | 2 columnas | Hamburguesa | Sin desbordamiento |
| 600, 401, 400, 390, 360, 320 px | 1 columna | Hamburguesa | Sin desbordamiento |

- **Media queries:** se comprobaron los límites de 1080, 1024, 900, 820, 700, 600 y 400 px, incluyendo los valores inmediatamente anterior y posterior a cada corte (por ejemplo 901/900 y 601/600).
- **Desbordamiento horizontal:** `scrollWidth` se mantuvo dentro del ancho visible en las 20 resoluciones probadas; no aparece scroll lateral en ningún tamaño.
- **Imágenes:** el héroe usa `srcset` de 640/960 px y `sizes`, conserva la proporción 4:5 y se muestra a 333 × 414 px en 390 px y 262 × 324 px en 320 px. Las fotos de las tarjetas mantienen 4:3 y todas cargan sin deformarse.
- **Tarjetas:** pasan de 3 a 2 y a 1 columna sin solaparse; el ancho útil va de 273 px (320 px) a 381 px (1440 px). Los textos largos y los botones permanecen dentro de la tarjeta.
- **Menú hamburguesa:** visible desde 900 px hacia abajo. Abre y cierra con el botón, con clic fuera y con `Escape`; actualiza `aria-expanded`, bloquea el scroll del fondo y no genera desbordamiento interno. Los enlaces miden 53 px de alto y el CTA 51 px.
- **Legibilidad:** el cuerpo y la navegación usan 16 px; las etiquetas del formulario, 13,4 px. Los textos de contenido no bajan de 11,2 px; el sello decorativo del héroe usa 9,2 px y está marcado como `aria-hidden`. Los títulos no se cortan ni se superponen.
- **Controles:** los botones de las tarjetas miden 44 px de alto; los campos del formulario, entre 50 y 55 px; las tarjetas de opción (domicilio/recoger), 64 px. Todos son cómodos para tocar y mantienen el foco visible.
- **Formulario:** en 320 px los campos y el resumen se apilan a una columna, la dirección condicional no rompe el layout y el botón de envío puede ocupar dos líneas sin desbordarse.
- **Consola y auditoría:** sin errores de JavaScript; Lighthouse final con **100** en accesibilidad, buenas prácticas y SEO.

### 8.2 Correcciones aplicadas

1. **Barra superior en móvil:** la regla `.topbar-middle { display: none }` del breakpoint de 700 px perdía frente a `.topbar-inner p`, por lo que el texto seguía visible y comprimía la barra. Se ajustó el selector a `.topbar .topbar-middle`, con la especificidad necesaria para ocultarlo. En 390 px la barra pasó de 60,5 px a 37 px de alto y dejó espacio al aviso del combo.
2. **Zoom automático en iOS:** los campos usaban `font-size: 0.94rem` (15,04 px). Safari en iOS amplía la página al enfocar un control de menos de 16 px, lo que rompe la sensación de app y obliga a alejar el zoom. Se subió a `1rem`; el cambio no altera la estética y los campos quedaron en 16 px.
3. **Salto del título del héroe:** se agruparon las líneas con `.hero-title-line` para que «El buen sabor» y «de moda.» mantengan la composición de tres líneas en móvil y no quede una palabra huérfana. En escritorio el texto sigue exactamente igual.

### 8.3 Comprobaciones no realizadas

- **Dispositivos físicos:** no se probó en un iPhone, iPad ni Android reales; las mediciones son de Chromium en escritorio.
- **Navegadores:** no se verificó en Safari (macOS/iOS), Firefox, Samsung Internet ni navegadores integrados de apps. Solo Chromium.
- **Interacciones táctiles reales:** no se probó el teclado en pantalla, el cambio de orientación, el gesto de zoom ni el desplazamiento con el dedo.
- **Zoom de texto al 200 %** y lectores de pantalla: no se auditaron en esta revisión.
- **Redes lentas y modo offline:** no se simularon condiciones de conexión.
- **Capturas móviles de Edge headless:** se descartaron porque el ancho de layout no coincide de forma fiable con `--window-size`; la comprobación móvil se hizo por medición del DOM en iframes de ancho exacto.

---

## 9. Revisión funcional del JavaScript

Revisión realizada en diciembre de 2026 sobre **Chromium (Microsoft Edge 158)** sirviendo el sitio en local. Se usaron datos ficticios y se reemplazó `window.open` por una función de prueba para capturar la URL de WhatsApp: **no se abrió WhatsApp ni se envió ningún mensaje real**.

### 9.1 Pruebas realizadas

| Área | Casos comprobados | Resultado |
| --- | --- | --- |
| Menú móvil (390 px) | Abrir/cerrar, `Escape` con retorno de foco, clic fuera, los 4 enlaces, CTA «Pedir ahora», logo y cambio a escritorio | Correcto |
| Navegación de escritorio | 4 enlaces con destino existente, salto a la sección y `aria-current` del scrollspy | Correcto |
| Botones de pedido | Los 7 botones (6 pizzas + combo): producto seleccionado, resumen, imagen, anuncio, resaltado y total | Correcto |
| Botón de promoción | «Pedir este combo» en `#promociones`: selecciona el combo, muestra $46.900 y domicilio gratis | Correcto |
| Validación | Envío vacío, nombre corto/largo, teléfono inválido, producto vacío, cantidad vacía/0/21/1,5, dirección corta/larga y modalidad sin elegir | Correcto |
| Dirección condicional | Domicilio visible y obligatorio; recoger la oculta, quita `required` y limpia el error; al volver reaparece con su valor | Correcto |
| Mensaje de WhatsApp | Domicilio con notas, recoger sin dirección, domicilio gratis desde $60.000 y combo; acentos, emoji y URL codificada | Correcto |
| Respaldo de WhatsApp | `window.open` devuelve `null` o lanza una excepción; se muestra el enlace alternativo con el pedido | Correcto |
| Consola | Errores y advertencias después de todas las interacciones | 0 |

Los importes comprobados fueron: Margarita $29.000, Pepperoni $33.000, Hawaiana $33.000, Cuatro Quesos $37.000, Carnes $40.000 y Vegetariana $32.000 con domicilio; combo $46.900. Un pedido de 3 margaritas ($72.000) y el combo mostraron domicilio «Gratis».

### 9.2 Correcciones aplicadas

1. **Teléfono inválido truncado** — en `public/js/script.js`, `normalizePhone()` terminaba con `.slice(0, 10)`. Un número de 11 dígitos, o de 12 sin el prefijo 57, pasaba la validación y el mensaje se generaba con los primeros 10 dígitos, cambiando el número sin avisar. Ahora solo se quita el prefijo 57 cuando hay exactamente 12 dígitos; en cualquier otro caso se conservan todos y la expresión regular los rechaza.
2. **El menú móvil no cerraba al pulsar el logo** — los manejadores de cierre solo se aplicaban a los enlaces de `#site-nav`. Al pulsar el logo (`.brand`), la página navegaba a `#inicio` pero el menú seguía abierto y el scroll del fondo bloqueado. Ahora todos los enlaces de `.site-header` cierran el menú; se mantienen los enlaces de navegación, el CTA y el logo.

### 9.3 Comprobaciones pendientes

- **Envío real por WhatsApp:** no se realizó a propósito. Antes de publicar hay que probar el flujo con el número definitivo y confirmar que WhatsApp abre el mensaje con el texto correcto.
- **Apertura real de la pestaña:** el bloqueo y la excepción de `window.open` se simularon; no se probaron con el bloqueador de ventanas emergentes de un navegador real.
- **Dispositivos y navegadores:** no se probó en Safari (iOS/macOS), Firefox, Samsung Internet ni en un teléfono físico; solo Chromium en escritorio.
- **Teclado y lector de pantalla:** no se verificó la navegación completa con Tab, el teclado en pantalla ni el anuncio de `aria-live` en un lector real.
- **Pruebas automatizadas:** las comprobaciones se hicieron con scripts puntuales en el navegador; el proyecto no incluye una suite E2E ni CI.

---

## 10. Revisión final para despliegue en Railway

Revisión estática y local realizada en diciembre de 2026. **No se desplegó el proyecto, no se creó ningún dominio y no se usaron credenciales.** El entorno no tenía Docker instalado, así que la imagen no se pudo construir. El `Caddyfile` sí se validó y se ejecutó con el binario oficial de Caddy 2.11.9 para Windows, y el sitio se sirvió con `python -m http.server` para comprobar rutas, recursos y enlaces.

### 10.1 Dockerfile y Caddyfile

| Elemento | Comprobación | Resultado |
| --- | --- | --- |
| Imagen base | `caddy:2.11-alpine`, imagen oficial de Caddy | Correcta |
| Copia | `Caddyfile` a `/etc/caddy/Caddyfile` y `public` a `/srv` | Correcta |
| Puerto | Caddy escucha en `:{$PORT:8080}`; Railway inyecta `PORT` y Caddy usa `8080` si no existe | Compatible |
| TLS | `auto_https off`; Railway termina TLS en su borde | Correcto |
| Salud | `respond /healthz "ok" 200` | Correcto |
| Estático | `root * /srv`, `file_server`, `encode zstd gzip` | Correcto |
| Cabeceras | `nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP` y sin `Server` | Correcto |
| Caché | Imágenes/fuentes 30 días; CSS/JS 1 hora con revalidación; HTML `no-cache` | Correcto |
| Contexto | `.dockerignore` excluye `.git`, `README.md`, `public/img/raw`, logs, `.env*`, editores, `node_modules` y compose locales | Corregido |
| Rutas | Sin reescrituras; las rutas inexistentes devuelven 404; la navegación usa anclas | Correcto |
| Validación | `caddy validate` con el binario oficial de Caddy 2.11.9 | Correcta |
| Prueba local | Caddy 2.11.9 sirviendo `public` en el puerto 8099 | Correcta |

- El contenedor no necesita variables de entorno propias. `PORT` es la única variable que Railway debe inyectar; no la fijes manualmente salvo que quieras forzar un puerto.
- Se arrancó el `Caddyfile` sin modificar con `PORT=8098` y `/healthz` respondió `200` con `ok`, lo que confirma la sustitución de `PORT`. La prueba de archivos estáticos se hizo con una copia que apuntaba al directorio local `public`.
- La imagen base está fijada a la serie 2.11. Conviene revisar si hay una 2.x más reciente antes de publicar y repetir el build.
- No hay `HEALTHCHECK` en el Dockerfile; Railway puede usar `/healthz` como ruta de healthcheck. Si se prefiere, se puede añadir un `HEALTHCHECK` con `wget` en una revisión futura.

### 10.2 Rutas, recursos y enlaces

- `index.html` está en la raíz de `public`; CSS, JS e imágenes usan rutas relativas (`css/...`, `js/...`, `img/...`) y las fuentes se resuelven desde CSS con `../fonts/...`. Funcionan igual en `/` y en cualquier subdirectorio, sin depender del dominio.
- Se comprobaron las **18 referencias locales** de `src`/`href` y la variante `hero-640.webp` de `srcset`; todos los archivos existen. Las dos fuentes se cargan desde `styles.css`.
- Se sirvió el sitio en local y se solicitó cada recurso: HTML, CSS, JS, las 2 fuentes y todas las imágenes devolvieron `200`; la consola no mostró errores ni advertencias.
- Los **22 enlaces internos** (`#...`) apuntan a IDs existentes. Los enlaces externos son WhatsApp, Google Maps y redes sociales; todos los que abren pestaña nueva llevan `rel="noopener noreferrer"`.
- Se validó el `Caddyfile` con `caddy validate` y se ejecutó con Caddy 2.11.9 usando una copia que solo cambiaba `root` al directorio local `public` y el puerto a `8099`; el resto de la configuración era idéntica. `/healthz` devolvió `200` con `ok`, `/` e `/index.html` devolvieron `200` con `Cache-Control: no-cache`, CSS/JS `200` con `max-age=3600, must-revalidate`, imágenes y fuentes `200` con `max-age=2592000`, y una ruta inexistente devolvió `404`. También se comprobaron las cabeceras de seguridad, la ausencia de `Server` y la compresión gzip.

### 10.3 Imágenes y SEO

- La carpeta `public/img` contiene **16 archivos raster** (incluidas las dos variantes del héroe y las dos versiones de la imagen social) más el favicon SVG. Los `width`/`height` de las imágenes de contenido coinciden con sus dimensiones reales; la miniatura del resumen declara 72×72 y se recorta con `object-fit: cover`, así que no se deforma. Las tarjetas y la galería usan `loading="lazy"` y `decoding="async"`.
- El héroe usa `srcset` de 640/960 px, `sizes`, `fetchpriority="high"` y un `preload` con `imagesrcset`/`imagesizes` para no descargar la variante equivocada en móvil.
- La carpeta de imágenes suma unos **1,6 MB**. El archivo mayor es `servicio-01.webp` (250 KB, 960×1200); el resto está entre 11 y 156 KB. No se recomprimieron las fotos para no alterar su aspecto; la carga inicial es menor gracias al lazy loading.
- `og-image.jpg` (1200×630, 136 KB) sustituye a `og-image.webp` en las metadatos sociales. Se eligió JPEG por compatibilidad con las vistas previas de WhatsApp, Facebook y LinkedIn; el WebP se conserva como fuente.
- SEO básico: título de 42 caracteres, descripción de 154, un solo `h1`, canonical, Open Graph/Twitter, `robots.txt`, `sitemap.xml` y JSON-LD `Restaurant` válido. El dominio sigue siendo el marcador `retropizza.example`.

### 10.4 Privacidad, credenciales y datos ficticios

- No hay claves de API, tokens, contraseñas, archivos `.env`, cuentas ni servicios externos de datos. El sitio es estático y no envía información a ningún servidor: el pedido solo se compone en el navegador y se abre en WhatsApp.
- No se encontraron metadatos EXIF en las imágenes ni información personal del desarrollador en los archivos publicados. La configuración local de Git contiene el nombre y correo del autor, pero no se copia a la imagen Docker ni se publica.
- **Datos ficticios:** nombre e historia de Retro Pizza, precios, promoción, los tres testimonios (marcados «Opinión ficticia»), la calificación 4,8/5, el teléfono `+57 300 123 4567` / `573001234567`, la dirección `Cra. 45 #12-34`, el horario, las redes sociales y el dominio `retropizza.example`. La interfaz y este README los identifican como ejemplos.
- El número de WhatsApp es un marcador. Aunque el sitio lo etiqueta como ficticio, `3001234567` tiene formato real y podría pertenecer a un tercero: reemplázalo antes de publicar.

### 10.5 Correcciones aplicadas

1. **Vista previa social en WebP** — `og:image` y `twitter:image` apuntaban a `og-image.webp`. Algunos rastreadores de WhatsApp, Facebook y LinkedIn no procesan WebP de forma fiable. Se generó `og-image.jpg` (1200×630, JPEG q85), se actualizaron las tres referencias (Open Graph, Twitter y JSON-LD) y se añadieron `og:image:type` y `twitter:image:alt`.
2. **Precarga del héroe** — el `preload` descargaba siempre `hero.webp` (960 px) aunque el `srcset` eligiera `hero-640.webp` en móvil. Se añadieron `imagesrcset`, `imagesizes` y `fetchpriority="high"` para que la precarga coincida con la imagen que usará el navegador.
3. **Contexto de Docker** — `.dockerignore` no excluía `.env`, `.env.*`, `.vscode`, `.idea`, `node_modules` ni `docker-compose*.yml`. Aunque el Dockerfile solo copia `Caddyfile` y `public`, se añadieron para evitar que archivos locales o secretos entren en el contexto de build.
4. **Imagen base desactualizada** — el `Dockerfile` usaba `caddy:2.9-alpine`, publicada en febrero de 2025. Se actualizó a `caddy:2.11-alpine`, la serie mantenida a diciembre de 2026 (última versión 2.11.9).

### 10.6 Comprobaciones pendientes

- **Build y ejecución reales de Docker:** no se ejecutaron `docker build` ni `docker run` porque Docker no está instalado en el entorno. Hay que construir la imagen y comprobar que Caddy arranca con `PORT` y sirve `/healthz` dentro del contenedor.
- **Caddy dentro de la imagen:** el `Caddyfile` se validó y ejecutó con el binario oficial 2.11.9 para Windows, pero no con la variante Alpine de la imagen. La sintaxis es la misma; falta repetir la prueba en el contenedor.
- **Railway:** no se creó el proyecto, no se generó un dominio y no se probó el healthcheck ni el enrutado de Railway. No se usaron credenciales.
- **Dominio real:** canonical, `og:url`, `og:image`, `twitter:image`, JSON-LD, `robots.txt` y `sitemap.xml` siguen usando `retropizza.example`. Deben actualizarse con el dominio definitivo; no se inventó una URL.
- **WhatsApp real:** no se abrió WhatsApp ni se envió ningún mensaje. Falta probar con el número definitivo y con el bloqueador de ventanas emergentes real.
- **Vistas previas sociales:** no se pasó la URL por los depuradores de Facebook, WhatsApp o LinkedIn porque no hay dominio público.
- **Caché y cabeceras en Railway:** se comprobaron contra Caddy 2.11.9 en local, pero no a través del borde de Railway; falta verificarlas con el dominio generado.
- **Navegadores y dispositivos:** siguen pendientes Safari/iOS, Firefox, Samsung Internet y las pruebas físicas, igual que en las secciones 8 y 9.

### 10.7 Checklist antes de publicar

- [ ] Reemplazar `retropizza.example` en `index.html` (canonical, OG, Twitter, JSON-LD), `robots.txt` y `sitemap.xml`.
- [ ] Reemplazar el número de WhatsApp en `script.js` y en todos los enlaces `wa.me` del HTML.
- [ ] Reemplazar teléfono, dirección, horario, redes y textos de ejemplo.
- [ ] Reemplazar los testimonios ficticios o eliminar la sección.
- [ ] Reemplazar las imágenes provisionales y regenerar `og-image.jpg` si cambia la composición.
- [ ] Decidir si el sitio se indexa: si es una demo, añadir `noindex` o `Disallow: /` hasta tener datos reales.
- [ ] Construir la imagen y probar dentro del contenedor `/healthz`, una ruta 404 y las cabeceras.
- [ ] Generar el dominio en Railway y repetir la comprobación de HTTPS, cabeceras y caché.
- [ ] Probar el pedido completo por WhatsApp con el número definitivo.

**Resultado:** el proyecto está preparado técnicamente para desplegarse en Railway. El `Caddyfile` está validado y probado con Caddy 2.11.9, las rutas y los recursos cargan, no hay secretos y el sitio es estático. La imagen Docker no se pudo construir porque el entorno no tiene Docker; antes de publicar hay que construirla, reemplazar el dominio, el WhatsApp y los datos ficticios, y probar el pedido real.

---

## 11. Checklist de verificación

- [ ] Los enlaces del menú y del footer llevan a cada sección.
- [ ] El menú móvil abre/cierra con botón, clic fuera y `Escape`.
- [ ] El menú móvil se cierra al pulsar el logo, los enlaces y el CTA.
- [ ] Las tarjetas del menú y el combo seleccionan el producto correcto.
- [ ] Un teléfono de 11 dígitos muestra error y no abre WhatsApp.
- [ ] Domicilio muestra la dirección; «Recoger» la oculta y no la exige.
- [ ] El total cambia con cantidad, producto y modalidad.
- [ ] El envío con errores marca campos y enfoca el primero.
- [ ] El envío válido abre WhatsApp con el mensaje completo.
- [ ] Sin errores en la consola del navegador.
- [ ] Revisión visual en 1440 px, 768 px y 390 px.
- [ ] Datos de contacto, dominio, precios e imágenes reemplazados.

---

## 12. Notas técnicas

- No hay cookies, analítica, autenticación, base de datos, pagos ni APIs externas.
- El único enlace saliente relevante es WhatsApp (`wa.me`) y Google Maps.
- Los precios se formatean con `Intl.NumberFormat('es-CO')`.
- Si se cambia el número de WhatsApp, recuerda actualizar tanto la constante de `script.js` como los enlaces `wa.me` del HTML.
- El proyecto no incluye `package.json` a propósito: es estático y no requiere build.
