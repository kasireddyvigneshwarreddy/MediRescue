import { describe, expect, it } from 'vitest';
import { buildCsv, escapeCsvCell } from '../utils/csv';

describe('CSV export utility', () => {
  it('quotes values and escapes embedded quotes', () => {
    expect(escapeCsvCell('MediRescue, "Support"')).toBe('"MediRescue, ""Support"""');
  });

  it('neutralizes spreadsheet formula prefixes', () => {
    expect(escapeCsvCell('=HYPERLINK("https://bad.example")')).toContain("'=");
    expect(escapeCsvCell('  @SUM(A1:A2)')).toContain("'  @");
    expect(escapeCsvCell('-12')).toContain("'-12");
  });

  it('builds stable CSV headers and rows with CRLF separators', () => {
    expect(buildCsv([{ name: 'Ananya', status: 'new' }], ['name', 'status']))
      .toBe('"name","status"\r\n"Ananya","new"');
  });
});
