import * as XLSX from "xlsx";

/* Aplanar objetos anidados */
const flatten = (obj, prefix = "", res = {}) => {

  for (let key in obj) {

    const value = obj[key];

    const newKey = prefix ? `${prefix}_${key}` : key;

    if (typeof value === "object" && value !== null && !Array.isArray(value)) {

      flatten(value, newKey, res);

    } else {

      res[newKey] = value;

    }

  }

  return res;
};

export const generarExcel = (data) => {

  if (!data || data.length === 0) return;

  /* Aplanar registros */
  const rows = data.map(r => flatten(r));

  const keys = Object.keys(rows[0]);

  /* Headers más legibles */
  const headers = keys.map(k => k.replaceAll("_", " "));

  /* Crear worksheet */
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: keys });

  /* Reemplazar header visual */
  XLSX.utils.sheet_add_aoa(worksheet, [headers], { origin: "A1" });

  /* Ajustar ancho de columnas */
  const columnWidths = keys.map(key => {

    const headerLength = key.length;

    const contentLength = Math.max(
      ...rows.map(r => String(r[key] ?? "").length)
    );

    const maxLength = Math.max(headerLength, contentLength);

    return { wch: maxLength + 2 };

  });

  worksheet["!cols"] = columnWidths;

  /* Crear workbook */
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Financeiro");

  /* Descargar archivo */
  XLSX.writeFile(workbook, "financeiro.xlsx");

};