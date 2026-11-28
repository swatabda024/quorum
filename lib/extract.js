const zlib = require('zlib');

function readableText(text) {
  const cleaned = String(text || '').replace(/\u0000/g, '').replace(/\r/g, '');
  const bad = (cleaned.match(/\uFFFD/g) || []).length;
  if (bad > 12) return '';
  const letters = (cleaned.match(/[A-Za-z]/g) || []).length;
  if (letters < 40) return '';
  return cleaned.trim();
}

function pdfUnescape(value) {
  return value.replace(/\\([nrtbf()\\])/g, (_, ch) => ({
    n: '\n',
    r: '\r',
    t: '\t',
    b: '\b',
    f: '\f',
    '(': '(',
    ')': ')',
    '\\': '\\'
  }[ch] || ch));
}

function pullPdfStrings(chunk) {
  const out = [];
  const single = /\(((?:\\.|[^\\)])*)\)\s*Tj/g;
  let match = single.exec(chunk);
  while (match) {
    out.push(pdfUnescape(match[1]));
    match = single.exec(chunk);
  }
  const arrays = /\[([\s\S]*?)\]\s*TJ/g;
  match = arrays.exec(chunk);
  while (match) {
    const inner = /\(((?:\\.|[^\\)])*)\)/g;
    let piece = inner.exec(match[1]);
    while (piece) {
      out.push(pdfUnescape(piece[1]));
      piece = inner.exec(match[1]);
    }
    match = arrays.exec(chunk);
  }
  return out.join(' ').replace(/\s+/g, ' ').trim();
}

function extractPdf(buffer) {
  const raw = buffer.toString('latin1');
  const pieces = [];
  const streams = /stream\r?\n([\s\S]*?)endstream/g;
  let match = streams.exec(raw);
  while (match) {
    const body = Buffer.from(match[1], 'latin1');
    let text = match[1];
    try {
      text = zlib.inflateSync(body).toString('latin1');
    } catch {
      try {
        text = zlib.inflateRawSync(body).toString('latin1');
      } catch {
        text = match[1];
      }
    }
    const pulled = pullPdfStrings(text);
    if (pulled) pieces.push(pulled);
    match = streams.exec(raw);
  }
  const combined = pieces.join('\n').trim() || pullPdfStrings(raw);
  return readableText(combined);
}

function unzip(buffer) {
  const entries = new Map();
  let offset = 0;
  while (offset + 30 < buffer.length) {
    if (buffer.readUInt32LE(offset) !== 0x04034b50) break;
    const method = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const name = buffer.subarray(nameStart, nameStart + nameLength).toString('utf8');
    const dataStart = nameStart + nameLength + extraLength;
    if (!compressedSize || dataStart + compressedSize > buffer.length) break;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    let data = Buffer.alloc(0);
    if (method === 0) data = compressed;
    else if (method === 8) data = zlib.inflateRawSync(compressed);
    entries.set(name, data);
    offset = dataStart + compressedSize;
  }
  return entries;
}

function docxText(xml) {
  return xml
    .replace(/<w:tab\/>/g, '\t')
    .replace(/<w:br\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function extractDocx(buffer) {
  const entries = unzip(buffer);
  const xml = entries.get('word/document.xml');
  if (!xml) return '';
  return readableText(docxText(xml.toString('utf8')));
}

function extensionOf(filename) {
  const match = String(filename || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
}

function extractCv(filename, buffer) {
  const ext = extensionOf(filename);
  if (!['txt', 'md', 'pdf', 'docx'].includes(ext)) {
    const error = new Error('unsupported');
    error.code = 'cv_type';
    throw error;
  }
  if (!buffer || !buffer.length) {
    const error = new Error('empty');
    error.code = 'cv_empty';
    throw error;
  }
  if (buffer.length > 4 * 1024 * 1024) {
    const error = new Error('large');
    error.code = 'cv_large';
    throw error;
  }
  let text = '';
  if (ext === 'txt' || ext === 'md') text = readableText(buffer.toString('utf8'));
  else if (ext === 'pdf') text = extractPdf(buffer);
  else text = extractDocx(buffer);
  if (!text) {
    const error = new Error('unreadable');
    error.code = 'cv_read';
    throw error;
  }
  return text.slice(0, 200000);
}

module.exports = { extractCv, extensionOf };
