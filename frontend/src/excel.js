import * as XLSX from "xlsx";

/* Aplanar objetos anidados */
const flatten = (obj, prefix = "", res = {}) => {
  for (let key in obj) {
    const value = obj[key];

    const newKey = prefix ? `${prefix}_${key}` : key;

    if (Array.isArray(value)) {
      if (value.length === 0) {
        res[newKey] = "";
        continue;
      }

      value.forEach((item, index) => {
        const arrayKey = `${newKey}_${index}`;

        if (typeof item === "object" && item !== null) {
          flatten(item, arrayKey, res);
        } else {
          res[arrayKey] = item;
        }
      });

      continue;
    }

    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      flatten(value, newKey, res);
    } else {
      res[newKey] = value;
    }
  }

  return res;
};

export const generarExcel = (data, options = {}) => {
  const { fileName = "financeiro.xlsx", sheetName = "Financeiro" } = options;

  if (!data || data.length === 0) return;

  /* Aplanar registros */
  const rows = data.map((r) => flatten(r));

  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];

  /* Headers más legibles */
  const headers = keys.map((k) => k.replaceAll("_", " "));

  /* Crear worksheet */
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: keys });

  /* Reemplazar header visual */
  XLSX.utils.sheet_add_aoa(worksheet, [headers], { origin: "A1" });

  /* Ajustar ancho de columnas */
  const columnWidths = keys.map((key) => {
    const headerLength = key.length;

    const contentLength = Math.max(...rows.map((r) => String(r[key] ?? "").length));

    const maxLength = Math.max(headerLength, contentLength);

    return { wch: maxLength + 2 };
  });

  worksheet["!cols"] = columnWidths;

  /* Crear workbook */
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  /* Descargar archivo */
  XLSX.writeFile(workbook, fileName);
};

export const generarExcelMultiHojas = (sheets, fileName = "consultas.xlsx") => {
  if (!Array.isArray(sheets) || sheets.length === 0) return;

  const workbook = XLSX.utils.book_new();

  sheets.forEach((sheet) => {
    if (!sheet?.name || !Array.isArray(sheet?.data) || sheet.data.length === 0) return;

    const rows = sheet.data.map((r) => flatten(r));
    const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
    const headers = keys.map((k) => k.replaceAll("_", " "));

    const worksheet = XLSX.utils.json_to_sheet(rows, { header: keys });
    XLSX.utils.sheet_add_aoa(worksheet, [headers], { origin: "A1" });

    const columnWidths = keys.map((key) => {
      const headerLength = key.length;
      const contentLength = Math.max(...rows.map((r) => String(r[key] ?? "").length));
      const maxLength = Math.max(headerLength, contentLength);
      return { wch: maxLength + 2 };
    });

    worksheet["!cols"] = columnWidths;
    XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
  });

  if (workbook.SheetNames.length === 0) return;

  XLSX.writeFile(workbook, fileName);
};
