import * as XLSX from 'xlsx';

export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data?.length) return;
  const headers = Object.keys(data[0]);
  const csv = [headers.join(','), ...data.map(row =>
    headers.map(h => JSON.stringify(row[h] ?? '')).join(',')
  )].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
};

export const exportToExcel = (sheets, filename = 'TPM_Export.xlsx') => {
  const wb = XLSX.utils.book_new();
  sheets.forEach(({ name, data }) => {
    if (data?.length) {
      const ws = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    }
  });
  XLSX.writeFile(wb, filename);
};

export const exportToPDF = (title = 'TPM Report') => {
  const prev = document.title;
  document.title = title;
  window.print();
  // Restore after print dialog closes
  setTimeout(() => { document.title = prev; }, 1000);
};
