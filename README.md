# Importaciones

Web para comparar qué productos conviene importar a Cuba **por contenedor completo** (Mariel):
coste de fábrica, flete, arancel y gastos de puerto, precio de venta en Cuba (P4 importador
nacionalizado o P5 mayorista), inversión, ganancia, margen y ROI por contenedor. Incluye las
cotizaciones recibidas, las ofertas vistas en grupos de mipymes y las rutas de envío.

## Datos

Los datos salen de la carpeta de Google Drive **Cuba import/export**:

- `product-research.xlsx` → hojas Products, Posts, Shipping y Rates
- `top-10-private-label.xlsx` → hoja Cotizaciones y ROI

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

Segunda web, pública y sin contraseña: un mercado donde tú y otras personas anuncian
contenedores a la venta (completos o por partes) o publican lo que buscan comprar.
Se publica en `https://kianzcoffee-creator.github.io/importaciones/mercado/` cuando el cambio llega a `main`.

- `mercado/index.html`: la web (español/inglés, buscador, filtros por categoría, contenedor y estado, ficha con contacto por WhatsApp o email).
- `mercado/listings.js`: los anuncios publicados. Los marcados `"ejemplo": true` son de muestra; bórralos cuando haya anuncios reales.
- `mercado/config.js`: tu WhatsApp y/o email de administrador.

**Cómo entra un anuncio nuevo:** el vendedor rellena "Publicar anuncio"; la web le prepara un
mensaje con los datos del anuncio (en JSON) y lo envía a tu WhatsApp o email de `config.js`.
Tú lo revisas, pegas ese bloque JSON en la lista de `mercado/listings.js` y subes el cambio: a
los pocos minutos aparece en la web. Hasta entonces el vendedor lo ve como "Pendiente" solo en su navegador.
Para quitar un anuncio, borra su bloque de `listings.js`.
