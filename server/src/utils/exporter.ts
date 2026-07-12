export class Exporter {
  static toCSV(data: any[], headers: string[]): string {
    const csvRows = [];
    csvRows.push(headers.join(','));

    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        // Handle values with commas by wrapping them in double quotes
        const escaped = ('' + (val ?? '')).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  static toPDFReport(title: string, data: any[], headers: string[]): any {
    // Return structured payload that the client can feed to pdfmake or render directly
    return {
      title,
      generatedAt: new Date().toISOString(),
      headers,
      rows: data.map(item => headers.map(header => item[header]?.toString() ?? '')),
    };
  }
}
