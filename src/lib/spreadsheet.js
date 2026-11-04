// CSV and Excel-compatible workbook builders (no external dependencies).
// The workbook is SpreadsheetML 2003, which Excel and Google Sheets open as a
// real multi-sheet spreadsheet with bold headers and currency/date formats.

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function csvCell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function buildCsv(columns, rows) {
  const header = columns.map((c) => csvCell(c.label)).join(",");
  const body = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  // BOM so Excel reads accented characters correctly.
  return `\uFEFF${header}\n${body}\n`;
}

function xml(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function styleFor(type) {
  if (type === "currency") return "money";
  if (type === "total") return "total";
  return "";
}

function cell(value, type, isHeader, isTotal) {
  const style = isHeader ? "hdr" : isTotal ? "total" : styleFor(type);
  const styleAttr = style ? ` ss:StyleID="${style}"` : "";
  if (type === "currency" && !isHeader) {
    const num = Number(value) || 0;
    return `<Cell${styleAttr}><Data ss:Type="Number">${num.toFixed(2)}</Data></Cell>`;
  }
  if (type === "number") {
    return `<Cell${styleAttr}><Data ss:Type="Number">${Number(value) || 0}</Data></Cell>`;
  }
  return `<Cell${styleAttr}><Data ss:Type="String">${xml(value)}</Data></Cell>`;
}

export function buildWorkbook(sheets) {
  const styles = `<Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Bottom"/><Font ss:FontName="Calibri" ss:Size="11"/></Style>
  <Style ss:ID="hdr">
    <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
    <Interior ss:Color="#E67428" ss:Pattern="Solid"/>
    <Alignment ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="money"><NumberFormat ss:Format="&quot;$&quot;#,##0.00"/></Style>
  <Style ss:ID="total">
    <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1"/>
    <NumberFormat ss:Format="&quot;$&quot;#,##0.00"/>
    <Interior ss:Color="#FBF0E4" ss:Pattern="Solid"/>
  </Style>
</Styles>`;

  const worksheets = sheets
    .map((sheet) => {
      const widths = sheet.columns
        .map((c) => `<Column ss:Width="${c.width || 120}"/>`)
        .join("");
      const header = `<Row ss:Height="20">${sheet.columns
        .map((c) => cell(c.label, "text", true))
        .join("")}</Row>`;
      const body = sheet.rows
        .map(
          (row) =>
            `<Row>${row.map((v, i) => cell(v, sheet.columns[i]?.type)).join("")}</Row>`
        )
        .join("");
      const totalRow = sheet.totalRow
        ? `<Row>${sheet.totalRow
            .map((v, i) =>
              i === sheet.totalRow.length - 1
                ? cell(v, "total", false, true)
                : `<Cell${v === "" ? "" : ' ss:StyleID="total"'}><Data ss:Type="String">${xml(v)}</Data></Cell>`
            )
            .join("")}</Row>`
        : "";
      return `<Worksheet ss:Name="${xml(sheet.name).slice(0, 31)}">
  <Table>${widths}${header}${body}${totalRow}</Table>
  <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><FreezePanes/><SplitHorizontal>1</SplitHorizontal><TopRowBottomPane>1</TopRowBottomPane><ActivePane>2</ActivePane></WorksheetOptions>
</Worksheet>`;
    })
    .join("\n");

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${styles}
${worksheets}
</Workbook>`;
}

export function downloadCsv(filename, columns, rows) {
  downloadFile(filename, buildCsv(columns, rows), "text/csv;charset=utf-8;");
}

export function downloadWorkbook(filename, sheets) {
  downloadFile(filename, buildWorkbook(sheets), "application/vnd.ms-excel;charset=utf-8;");
}