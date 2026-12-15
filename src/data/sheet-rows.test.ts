import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSheetRows } from './sheet-rows.ts';

const cell = (ref: string, text: string) => `<c r="${ref}" t="inlineStr"><is><t>${text}</t></is></c>`;

// Row 3 is blank, so Excel/Sheets omit it from the XML entirely.
const xml = `<sheetData>
<row r="1">${cell('A1', 'Product Name')}${cell('B1', 'Product Image')}</row>
<row r="2">${cell('A2', 'Almonds')}</row>
<row r="4">${cell('A4', 'Cashews')}</row>
</sheetData>`;

test('an omitted blank row keeps later rows at their real sheet index', () => {
  const rows = parseSheetRows(xml, []);
  assert.equal(rows.length, 4);
  assert.equal(rows[1]?.[0], 'Almonds');
  assert.deepEqual(rows[2], []);
  // Row 4 of the sheet is index 3, the same 0-based row a picture anchored there reports.
  assert.equal(rows[3]?.[0], 'Cashews');
});

test('rows without r attributes still parse in order', () => {
  const rows = parseSheetRows(`<row>${cell('A1', 'a')}</row><row>${cell('A2', 'b')}</row>`, []);
  assert.deepEqual(rows.map((r) => r[0]), ['a', 'b']);
});
