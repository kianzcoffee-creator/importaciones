# Importaciones

Web para comparar qué alimentos conviene importar y vender **por contenedor completo** (CIF Mariel):
coste FOB en origen, flete, seguro, gastos en destino, precio mayorista de venta, beneficio, margen,
ROI anualizado, ciclo de caja, procedencia y riesgo.

> ⚠️ De momento **todos los datos son simulados**. Están en el array `PRODUCTOS` de `index.html`
> y se sustituirán por los precios de mercado reales.

## Uso

Es una sola página estática. Ábrela en el navegador:

```bash
open index.html   # o: python3 -m http.server y visita http://localhost:8000
```

## Cómo se calcula

- Mercancía = FOB (USD/t) × toneladas
- Seguro = 0,4 % × (mercancía + flete)
- Coste total = mercancía + flete + seguro + gastos en destino
- Venta = kg × precio mayorista
- Beneficio = venta − coste total
- ROI anualizado = beneficio / coste total × 365 / (días de tránsito + días de venta)
