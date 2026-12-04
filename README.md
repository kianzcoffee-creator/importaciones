# Importaciones

Web para comparar qué productos conviene importar a Cuba **por contenedor completo** (Mariel):
coste de fábrica, flete, arancel y gastos de puerto, precio de venta en Cuba (P4 importador
nacionalizado o P5 mayorista), inversión, ganancia, margen y ROI por contenedor. Incluye las
cotizaciones recibidas, las ofertas vistas en grupos de mipymes y las rutas de envío.

## Datos

Los datos salen de la carpeta de Google Drive **Cuba import/export**:

- `product-research.xlsx` → hojas Products, Posts, Shipping y Rates
- `top-10-private-label.xlsx` → hojas Cotizaciones y ROI, Historial Top 10, Cambios y Reserva (ex Top 10)

`data.js` se genera con:

```bash
python3 scripts/build_data.py product-research.xlsx top-10-private-label.xlsx
```

El script solo copia los datos de entrada y quita emails y teléfonos. Los cálculos se hacen en
`index.html` con las mismas fórmulas que las hojas:

- Coste puesto = (fábrica + flete ÷ unidades) × (1 + arancel y tasa de cambio) + gastos fijos de aduana y puerto ÷ unidades
- Inversión = coste puesto × unidades
- Ganancia = (precio de venta − coste puesto) × unidades
- ROI = ganancia ÷ inversión

## Uso

Abre `index.html` en el navegador (con `data.js` al lado).

## Acceso con contraseña (GitHub Pages)

La web pública muestra primero una pantalla de contraseña. Los datos van **cifrados** en
`data.enc.json` (AES-256-GCM, clave derivada de la contraseña con PBKDF2-SHA256, 600.000
iteraciones) y solo se descifran en el navegador al escribir la contraseña. `data.js` (sin cifrar)
no se sube nunca: está en `.gitignore`.

Para actualizar los datos o cambiar la contraseña:

```bash
python3 scripts/build_data.py product-research.xlsx top-10-private-label.xlsx
IMPORT_PASSWORD='tu-contraseña' node scripts/encrypt_data.mjs
git add data.enc.json && git commit -m "Actualizar datos" && git push
```

## Mercado de Contenedores (`mercado/`)

Segunda web: un mercado donde tú y otras personas anuncian contenedores a la venta (completos o
por partes) o publican lo que buscan comprar. Dirección: `https://kianzcoffee-creator.github.io/importaciones/mercado/`

Tiene contraseña, igual que la comparativa: los anuncios y tus datos de contacto van **cifrados**
en `mercado/data.enc.json` (AES-256-GCM, PBKDF2-SHA256) y solo se descifran en el navegador al
escribir la contraseña. La contraseña no está en el código ni en el repo.

Todo se gestiona con `scripts/mercado.mjs` (la contraseña va en `MERCADO_PASSWORD`):

```bash
MERCADO_PASSWORD='…' node scripts/mercado.mjs list                         # ver anuncios
MERCADO_PASSWORD='…' node scripts/mercado.mjs config whatsappAdmin 5355551234  # tu WhatsApp (solo dígitos)
MERCADO_PASSWORD='…' node scripts/mercado.mjs config emailAdmin tu@email.com
MERCADO_PASSWORD='…' node scripts/mercado.mjs add anuncio.json             # publicar un anuncio recibido
MERCADO_PASSWORD='…' node scripts/mercado.mjs remove ej-001                # quitar un anuncio
NEW_PASSWORD='…' MERCADO_PASSWORD='…' node scripts/mercado.mjs rekey       # cambiar la contraseña
git add mercado/data.enc.json && git commit -m "Actualizar anuncios" && git push
```

**Cómo entra un anuncio nuevo:** el vendedor rellena "Publicar anuncio"; la web le prepara un
mensaje con los datos del anuncio (en JSON) para tu WhatsApp o email. Tú lo revisas, lo guardas
como `anuncio.json`, lo añades con `add` y subes el cambio. Hasta entonces el vendedor lo ve como
"Pendiente" solo en su navegador. Los anuncios con `"ejemplo": true` son de muestra.

### Compra en grupo y "Dona un contenedor"

El mercado tiene tres pestañas: **Mercado**, **Compra en grupo** y **Dona un contenedor**.

- **Compra en grupo:** un contenedor se divide en partes iguales a precio fijo. Todo o nada: el
  pedido solo se hace si se llenan todas las partes antes de la fecha límite; la parte se reserva
  con un depósito (`depositoGrupo`, 30%) que se devuelve entero si el grupo no se completa.
- **Dona un contenedor:** el donante elige productos (los anuncios con `costoUnidad` y sin
  `"donable": false`), ve el costo puesto en Cuba más nuestra gestión (`feeDonacion`, 10%) y
  describe el reparto (provincias, destinatarios, a través de quién, prueba que quiere). También hay
  contenedores comunitarios con meta en USD donde cualquiera aporta.

Todas las solicitudes llegan a tu WhatsApp o email como mensaje con sus datos. Cuando confirmes un
pago, actualiza el avance:

```bash
MERCADO_PASSWORD='…' node scripts/mercado.mjs campaign g-santa partesTomadas 3
MERCADO_PASSWORD='…' node scripts/mercado.mjs campaign g-santa participantes 2
MERCADO_PASSWORD='…' node scripts/mercado.mjs campaign d-arroz recaudado 1250
MERCADO_PASSWORD='…' node scripts/mercado.mjs campaign d-arroz donantes 14
MERCADO_PASSWORD='…' node scripts/mercado.mjs config feeDonacion 0.08
```

### Diseño, fotos y seguimiento de barcos

- Pestañas: **Contenedores** (portada con el barco de contenedores, categorías Comida y bebidas · Solar · Transporte y buscador),
  **Comparte un contenedor** (cómo funciona y grupos abiertos) y **Dona a Cuba** (cómo funciona, contenedores comunitarios y qué donar).
- Al tocar un producto se abre su ficha: foto, precio, datos y tres opciones: **cómpralo entero**,
  **cómpralo por partes** (compra en grupo con su avance, o proponer compartirlo) y **dónalo a Cuba**
  (al costo + gestión, con el plan de reparto). Debajo va siempre la **barra de envío**: sin barco, el plazo estimado; con barco, la ruta y la cuenta atrás.
- Fotos: `mercado/img/<id>.jpg` (900×900), listadas en `fotos` de cada anuncio. Sin foto se dibuja un saco, lata o caja.
- Seguimiento: por cada barco se ve la ruta, el avance según fechas, los días que faltan, la ETA, los
  números (barco, IMO, naviera, contenedor, BL) y, con IMO o MMSI, el mapa en vivo de VesselFinder.
- **Administración** (`#/admin`, enlace en el pie): formulario para añadir o editar barcos y marcar qué
  productos llevan, con vista previa. "Guardar y publicar" cifra los datos en el navegador y los sube a
  GitHub con un token *fine-grained* con **Contents: Read and write** solo en este repositorio.
  También: `node scripts/mercado.mjs shipment-add barco.json`.

### Dona a Cuba

- La página explica a quién se ayuda (familias de los barrios más pobres) y cómo: compramos a fábrica,
  enviamos, entregamos casa por casa y subimos fotos y vídeos de cada entrega.
- Solo se puede donar lo que está en `donaciones` (en los datos cifrados): arroz, frijoles, aceite, carne,
  espaguetis, paneles solares, baterías e inversores. Los que no tienen costo muestran "Precio a confirmar".
- Fotos y vídeos de entregas: súbelos a `mercado/img/entregas/` y añádelos con
  `MERCADO_PASSWORD='…' node scripts/mercado.mjs delivery-add entrega.json`.

### Compartir un contenedor (reglas)

- Cada contenedor se divide en **4 cuartos**: como mucho **4 compradores**.
- Cada comprador se queda **¼, ½ o ¾** (nunca el contenedor entero: así siempre hay al menos 2).
- El contenedor **sale en cuanto 2 compradores se comprometen** y entre todos cubren el contenedor.
- Para actualizar el avance: `campaign g-santa partesTomadas 2` (cuartos ocupados) y `campaign g-santa participantes 1`.

### Precios, "nos encargamos", WhatsApp y testimonios

- Los precios se muestran **sin nacionalizar** (entrega en Mariel). Cada producto tiene un botón verde para pedir el precio nacionalizado por WhatsApp.
- Donar cuesta lo mismo que el precio de venta del contenedor.
- "¿No quieres tocar el contenedor? Nosotros nos encargamos": el cliente pone el precio del contenedor y recibe su dinero + 12% en 4 meses (condiciones en contrato).
- Botón flotante de WhatsApp abajo a la derecha. Funciona en cuanto se configura el número:
  `MERCADO_PASSWORD='…' node scripts/mercado.mjs config whatsappAdmin 5355551234` (solo dígitos, con prefijo de país).
- Testimonios: solo reales, de familias que recibieron una entrega: `testimonial-add t.json`.

### Cuentas de clientes (Mi cuenta)

- Cada cliente tiene usuario y contraseña. Su cuenta es un archivo cifrado con **su** contraseña en
  `mercado/clientes/<id>.enc.json` (el id sale del usuario). Dentro van sus operaciones (con la cuenta
  completa del contenedor: compra, aduana, importadora, venta, impuestos de la mipyme y reparto) y sus documentos.
- El cliente entra desde la pantalla de acceso ("¿Eres cliente?") o desde la pestaña **Mi cuenta**. No necesita la contraseña general.
- La barra del barco sale sola: si se añade un barco en Administración para ese producto, aparece en su cuenta.
- No hay servidor: las cuentas las creamos nosotros (las solicitudes llegan por WhatsApp/email).

```bash
CLIENT_PASSWORD='…' MERCADO_PASSWORD='…' node scripts/mercado.mjs client-set parapar cliente.json
CLIENT_PASSWORD='…' MERCADO_PASSWORD='…' node scripts/mercado.mjs client-file-add parapar contrato.pdf "Contrato firmado"
CLIENT_PASSWORD='…' MERCADO_PASSWORD='…' node scripts/mercado.mjs client-show parapar
```
Los documentos se guardan cifrados en `mercado/clientes/f/`; solo el cliente (con su contraseña) puede abrirlos.

### Precios del mercado

- Cada producto muestra nuestro precio y, al lado, el precio de referencia del mercado cubano (mayorista), con el porcentaje por debajo del mercado.
- La regla de precios y los costos no se publican en este repositorio: solo van dentro de los datos cifrados.
