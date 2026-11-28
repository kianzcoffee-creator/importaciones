// Anuncios publicados en el mercado.
// Para publicar un anuncio que te llegó por WhatsApp o email: pega su bloque JSON
// dentro de esta lista (separado por comas) y sube el cambio a GitHub.
// Los anuncios con "ejemplo": true se muestran con la etiqueta EJEMPLO; bórralos
// cuando tengas anuncios reales.
window.MERCADO_LISTINGS = [
  {
    "id": "ej-001", "ejemplo": true, "tipo": "oferta",
    "titulo": "Refresco instantáneo en polvo, sobres 25 g",
    "categoria": "bebidas", "contenedor": "40' HC", "unidades": 2200, "unidad": "cajas",
    "detalleUnidad": "Caja de 120 sobres", "precioContenedor": 28600, "moneda": "USD",
    "estado": "en-transito", "origen": "Qingdao, China", "destino": "Mariel, Cuba",
    "llegada": "2027-01-20", "incoterm": "CIF Mariel", "fraccionable": true, "parteMinima": "1/4",
    "vendedor": { "nombre": "Vendedor de ejemplo A", "ciudad": "La Habana", "verificado": true, "whatsapp": "", "email": "" },
    "descripcion": "Sabores naranja, limón y piña. Fecha de caducidad 2028. Se vende el contenedor completo o por cuartos.",
    "publicado": "2026-11-20"
  },
  {
    "id": "ej-002", "ejemplo": true, "tipo": "oferta",
    "titulo": "Aceite vegetal de soya, botella 900 ml",
    "categoria": "alimentos", "contenedor": "20'", "unidades": 1650, "unidad": "cajas",
    "detalleUnidad": "Caja de 12 botellas", "precioContenedor": 31350, "moneda": "USD",
    "estado": "en-puerto", "origen": "Santos, Brasil", "destino": "Mariel, Cuba",
    "llegada": "2026-11-25", "incoterm": "DAP Mariel", "fraccionable": false, "parteMinima": "",
    "vendedor": { "nombre": "Vendedor de ejemplo B", "ciudad": "Artemisa", "verificado": true, "whatsapp": "", "email": "" },
    "descripcion": "Contenedor ya en puerto, listo para nacionalizar. Documentación completa.",
    "publicado": "2026-11-18"
  },
  {
    "id": "ej-003", "ejemplo": true, "tipo": "oferta",
    "titulo": "Pollo congelado, muslo y contramuslo",
    "categoria": "carnicos", "contenedor": "40' Reefer", "unidades": 2700, "unidad": "cajas",
    "detalleUnidad": "Caja de 10 kg", "precioContenedor": 48600, "moneda": "USD",
    "estado": "en-origen", "origen": "Savannah, EE. UU.", "destino": "Mariel, Cuba",
    "llegada": "2027-01-05", "incoterm": "CFR Mariel", "fraccionable": true, "parteMinima": "1/2",
    "vendedor": { "nombre": "Vendedor de ejemplo C", "ciudad": "Matanzas", "verificado": false, "whatsapp": "", "email": "" },
    "descripcion": "Contenedor refrigerado a −18 °C. Embarque previsto en diciembre.",
    "publicado": "2026-11-22"
  },
  {
    "id": "ej-004", "ejemplo": true, "tipo": "oferta",
    "titulo": "Paneles solares bifaciales 550 W",
    "categoria": "energia", "contenedor": "40' HC", "unidades": 620, "unidad": "paneles",
    "detalleUnidad": "Panel de 550 W", "precioContenedor": 46500, "moneda": "USD",
    "estado": "en-almacen", "origen": "Ningbo, China", "destino": "Mariel, Cuba",
    "llegada": "2026-10-30", "incoterm": "Entregado en almacén", "fraccionable": true, "parteMinima": "50 paneles",
    "vendedor": { "nombre": "Vendedor de ejemplo D", "ciudad": "La Habana", "verificado": true, "whatsapp": "", "email": "" },
    "descripcion": "Ya nacionalizados, en almacén en La Habana. Se venden por lotes desde 50 paneles.",
    "publicado": "2026-11-10"
  },
  {
    "id": "ej-005", "ejemplo": true, "tipo": "oferta",
    "titulo": "Jabón de baño 100 g, surtido",
    "categoria": "aseo", "contenedor": "20'", "unidades": 1400, "unidad": "cajas",
    "detalleUnidad": "Caja de 72 jabones", "precioContenedor": 17150, "moneda": "USD",
    "estado": "en-transito", "origen": "Estambul, Turquía", "destino": "Mariel, Cuba",
    "llegada": "2026-12-28", "incoterm": "CIF Mariel", "fraccionable": false, "parteMinima": "",
    "vendedor": { "nombre": "Vendedor de ejemplo E", "ciudad": "Santa Clara", "verificado": false, "whatsapp": "", "email": "" },
    "descripcion": "Cuatro aromas. Marca propia, etiqueta en español.",
    "publicado": "2026-11-26"
  },
  {
    "id": "ej-006", "ejemplo": true, "tipo": "demanda",
    "titulo": "Busco: cerveza en lata 355 ml",
    "categoria": "bebidas", "contenedor": "40'", "unidades": 3000, "unidad": "cajas",
    "detalleUnidad": "Caja de 24 latas", "precioContenedor": 0, "moneda": "USD",
    "estado": "en-origen", "origen": "Cualquier origen", "destino": "Mariel, Cuba",
    "llegada": "2027-02-15", "incoterm": "CIF Mariel", "fraccionable": false, "parteMinima": "",
    "vendedor": { "nombre": "Comprador de ejemplo F", "ciudad": "Holguín", "verificado": true, "whatsapp": "", "email": "" },
    "descripcion": "Mipyme compra contenedor completo. Precio a negociar según marca y caducidad.",
    "publicado": "2026-11-24"
  }
];
