#!/usr/bin/env python3
"""Genera data.js a partir de los Excel de la carpeta de Drive "Cuba import/export".

Uso: python3 scripts/build_data.py product-research.xlsx top-10-private-label.xlsx

Solo copia los datos de entrada (precios, unidades, fletes, aranceles, notas).
Los cálculos (coste puesto, margen, ganancia) se hacen en index.html con las
mismas fórmulas que usan las hojas.
"""
import json, re, sys
import openpyxl

EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
PHONE = re.compile(r"\+\d[\d ()-]{7,}\d|\b\d{3} \d{3} \d{3,4}\b")

def clean(v):
    if v is None:
        return None
    if isinstance(v, str):
        v = v.strip()
        v = EMAIL.sub("[email omitido]", v)
        v = PHONE.sub("[teléfono omitido]", v)
        return v or None
    return v

def num(v):
    return float(v) if isinstance(v, (int, float)) else None

CUP_FORMULA = re.compile(r"^=ROUND\((\d+(?:\.\d+)?)/Rates!\$B\$2")

def cup(v):
    """Precio en CUP de una celda con fórmula =ROUND(<CUP>/Rates!$B$2,4)."""
    m = CUP_FORMULA.match(v) if isinstance(v, str) else None
    return float(m.group(1)) if m else None

def main(research_path, top_path):
    pr = openpyxl.load_workbook(research_path)
    top = openpyxl.load_workbook(top_path)

    rate = num(pr["Rates"]["B2"].value) or float(str(pr["Rates"]["B2"].value).replace(",", ""))
    rate_date = str(pr["Rates"]["A2"].value)

    productos = []
    for r in pr["Products"].iter_rows(min_row=3, values_only=True):
        if not r[0]:
            continue
        productos.append({
            "nombre": clean(r[0]), "listados": r[1],
            "p1": num(r[5]), "p2": num(r[6]), "p3": num(r[7]), "p4": num(r[8]), "p5": num(r[9]),
            "p4CUP": cup(r[8]), "p5CUP": cup(r[9]),
            "unidades": num(r[16]), "flete": num(r[17]) or 0, "arancelTasa": num(r[19]) or 0,
            "origen": clean(r[22]), "categoria": clean(r[23]), "tipo": clean(r[24]),
            "marcas": clean(r[25]), "fabrica": clean(r[26]), "demanda": clean(r[27]),
            "confianza": clean(r[28]), "notas": clean(r[29]), "hs": clean(str(r[30]) if r[30] else None),
            "arancelEstado": clean(r[31]), "gastosFijos": num(r[33]) or 0, "arancelAplicado": num(r[34]) or 0,
        })

    cotizaciones = []
    for r in top["Cotizaciones y ROI"].iter_rows(min_row=4, values_only=True):
        if not r[0] or not r[1] or not isinstance(r[7], (int, float)):
            continue
        venta = num(r[15])
        venta_mn = None if venta is not None else num(r[16])
        cotizaciones.append({
            "proveedor": clean(r[0]), "producto": clean(r[1]), "fecha": clean(str(r[3]) if r[3] else None),
            "pago": clean(r[4]), "unidad": clean(r[5]), "base": clean(r[6]), "unidades": num(r[7]),
            "toneladas": num(r[8]), "precio": num(r[9]), "arancelTasa": num(r[10]) or 0,
            "gastosFijos": num(r[11]) or 0, "mercado": clean(r[14]), "venta": venta, "ventaMN": venta_mn,
            "notas": clean(r[22]),
        })

    posts = []
    for r in pr["Posts"].iter_rows(min_row=2, values_only=True):
        if not r[2]:
            continue
        posts.append({"grupo": clean(r[0]), "fecha": clean(r[1]), "producto": clean(r[2]),
                      "precio": clean(str(r[3]) if r[3] is not None else None), "moneda": clean(r[4]),
                      "usd": num(r[5]), "paso": clean(r[6]), "notas": clean(r[7])})

    def rows_from(sheet, start):
        if sheet not in top.sheetnames:
            return []
        return [r for r in top[sheet].iter_rows(min_row=start, values_only=True) if any(c is not None for c in r)]

    historial = [{"fecha": clean(str(r[0])), "lista": clean(r[1]), "puesto": r[2], "producto": clean(r[3]),
                  "motivo": clean(r[4]), "tasa": num(r[5])}
                 for r in rows_from("Historial Top 10", 3) if r[0] and isinstance(r[2], (int, float))]
    cambios = [{"fecha": clean(str(r[0])), "tipo": clean(r[1]), "producto": clean(r[2]), "detalle": clean(r[3])}
               for r in rows_from("Cambios", 3) if r[0]]
    reserva_cols = ["producto", "lista", "mejorPuesto", "entro", "salio", "margen", "gananciaU", "fabrica",
                    "contacto", "porQueBueno", "porQueSalio", "estado", "senal", "revision"]
    reserva = [{k: clean(str(v)) if v is not None and not isinstance(v, (int, float)) else v
                for k, v in zip(reserva_cols, r)}
               for r in rows_from("Reserva (ex Top 10)", 4) if r[0] and not str(r[0]).startswith("(vac")]

    rutas = []
    for r in pr["Shipping"].iter_rows(min_row=2, values_only=True):
        if not r[0]:
            continue
        rutas.append({"origen": clean(r[0]), "ruta": clean(r[1]), "navieras": clean(r[2]),
                      "transito": clean(r[3]), "flete40": clean(r[4]), "uso": clean(r[5]),
                      "notas": clean(r[6])})

    data = {
        "fuente": {"archivos": ["product-research.xlsx", "top-10-private-label.xlsx"],
                   "carpeta": "Cuba import/export (Google Drive)",
                   "escaneo": pr["Products"]["A1"].value, "tasa": rate, "tasaFecha": rate_date},
        "productos": productos, "cotizaciones": cotizaciones, "posts": posts, "rutas": rutas,
        "historial": historial, "cambios": cambios, "reserva": reserva,
    }
    out = "// Generado por scripts/build_data.py — no editar a mano\nwindow.DATA = " + \
          json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
    with open("data.js", "w", encoding="utf-8") as f:
        f.write(out)
    print(f"data.js: {len(productos)} productos, {len(cotizaciones)} cotizaciones, {len(posts)} posts, "
          f"{len(rutas)} rutas, {len(historial)} puestos en historial, {len(cambios)} cambios, {len(reserva)} en reserva")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
