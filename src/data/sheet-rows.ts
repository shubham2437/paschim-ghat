/** Pure worksheet-XML row parsing (no server-only import so it can be unit tested). */
export function decodeXmlEntities(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, '&');
}

export function extractTags(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>|<${tag}(?:\\s[^>]*)?/>`, 'g');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) out.push(m[1] ?? '');
  return out;
}

function colLettersToIndex(ref: string): number {
  const letters = ref.match(/^[A-Z]+/)?.[0] ?? 'A';
  let idx = 0;
  for (const ch of letters) idx = idx * 26 + (ch.charCodeAt(0) - 64);
  return idx - 1;
}

export function parseSheetRows(xml: string, sharedStrings: string[]): string[][] {
  const rowBlocks = xml.match(/<row\b[^>]*>[\s\S]*?<\/row>|<row\b[^>]*\/>/g) ?? [];
  const rows: string[][] = [];

  for (const rowXml of rowBlocks) {
    // Blank rows are usually left out of the XML entirely, so the position in
    // the list is NOT the sheet row. Use the row's own number (r="N") so grid
    // indexes line up with the 0-based row anchors of pictures on the sheet.
    const rowNum = rowXml.match(/^<row\b[^>]*?\sr="(\d+)"/)?.[1];
    if (rowNum) while (rows.length < Number(rowNum) - 1) rows.push([]);
    const cellMatches = rowXml.match(/<c\b[^>]*(?:\/>|>[\s\S]*?<\/c>)/g) ?? [];
    const row: string[] = [];

    for (const cellXml of cellMatches) {
      const refMatch = cellXml.match(/r="([A-Z]+\d+)"/);
      const idx = refMatch?.[1] ? colLettersToIndex(refMatch[1]) : row.length;
      const typeMatch = cellXml.match(/\st="([^"]+)"/);
      const type = typeMatch?.[1];

      let value = '';
      const inlineMatch = cellXml.match(/<is>([\s\S]*?)<\/is>/);
      if (inlineMatch?.[1] !== undefined) {
        const texts = extractTags(inlineMatch[1], 't');
        value = decodeXmlEntities(texts.join(''));
      } else {
        const vMatch = cellXml.match(/<v>([\s\S]*?)<\/v>/);
        const raw = vMatch?.[1] ?? '';
        if (type === 's') {
          const strIdx = parseInt(raw, 10);
          value = sharedStrings[strIdx] ?? '';
        } else if (type === 'b') {
          value = raw === '1' ? 'yes' : 'no';
        } else {
          value = decodeXmlEntities(raw);
        }
      }
      row[idx] = value;
    }
    rows.push(row);
  }
  return rows;
}
