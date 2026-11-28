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
