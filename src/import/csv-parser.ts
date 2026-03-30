import { parse } from "csv-parse/sync";

import { CsvRow, ParsedCsv } from "./types";

export class CsvImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CsvImportError";
  }
}

export function parseCsvContent(content: string): ParsedCsv {
  try {
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      bom: true,
      trim: true,
      relax_column_count: true,
      relax_quotes: true,
    }) as CsvRow[];

    if (records.length === 0) {
      throw new CsvImportError("CSV file has no data rows.");
    }

    const headers = Object.keys(records[0]).map((header) => header.trim());
    return { headers, rows: records };
  } catch (error) {
    if (error instanceof CsvImportError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : "Unknown CSV parsing error.";
    throw new CsvImportError(`Failed to parse CSV content: ${message}`);
  }
}
