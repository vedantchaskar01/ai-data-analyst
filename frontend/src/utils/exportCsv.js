export const exportCSV = (data, filename = 'export.csv') => {
  if (!data || !data.length) return;
  const header = Object.keys(data[0]).join(',');
  const rows = data.map((obj) => Object.values(obj).map((v) => `"${v}"`).join(','));
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
