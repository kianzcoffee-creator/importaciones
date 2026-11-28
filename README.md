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

> `data.js` no se sube al repositorio (está en `.gitignore`) porque contiene cotizaciones y datos
> de proveedores y el repo es público. Genéralo en local con el script.
