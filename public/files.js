function readableText(text) {
  const cleaned = String(text || '').replace(/\u0000/g, '');
  return (cleaned.match(/[A-Za-z]/g) || []).length >= 40 ? cleaned.trim() : '';
}

async function inflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzipEntries(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const entries = new Map();
  let offset = 0;
  while (offset + 30 < bytes.length && view.getUint32(offset, true) === 0x04034b50) {
    const method = view.getUint16(offset + 8, true);
    const size = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const name = new TextDecoder().decode(bytes.slice(nameStart, nameStart + nameLen));
    const dataStart = nameStart + nameLen + extraLen;
    if (!size || dataStart + size > bytes.length) break;
    const compressed = bytes.slice(dataStart, dataStart + size);
    entries.set(name, method === 8 ? await inflateRaw(compressed) : compressed);
    offset = dataStart + size;
  }
  return entries;
}

async function readDocument(file) {
  const name = file.name.toLowerCase();
  if (file.size > 4 * 1024 * 1024) throw new Error('That file is larger than 4 MB.');
  if (name.endsWith('.txt') || name.endsWith('.md')) {
    const text = readableText(await file.text());
    if (!text) throw new Error('Could not read text from that file.');
    return text.slice(0, 200000);
  }
  if (!name.endsWith('.docx') && !name.endsWith('.pdf')) throw new Error('Upload a PDF, DOCX, or TXT file.');
  const buffer = await file.arrayBuffer();
  let text = '';
  if (name.endsWith('.docx')) {
    const xml = (await unzipEntries(buffer)).get('word/document.xml');
    if (xml) text = new TextDecoder().decode(xml).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, ' ');
  } else {
    const raw = new TextDecoder('latin1').decode(buffer);
    text = [...raw.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)].map((match) => match[1]).join(' ');
  }
  text = readableText(text);
  if (!text) throw new Error('Could not read text from that file. Use a text-based PDF, a DOCX, or a TXT file.');
  return text.slice(0, 200000);
}

function extractProfile(text) {
  const source = String(text || '');
  const normalized = source.toLowerCase();
  const years = source.match(/(\d+)\+?\s*(?:years|yrs)/i);
  const skills = CATALOG.skills.filter((skill) => normalized.includes(skill.toLowerCase()));
  const industry = CATALOG.industries.find((item) => normalized.includes(item.toLowerCase())) || '';
  const department = CATALOG.departments.find((item) => normalized.includes(item.toLowerCase())) || '';
  const educationLine = source.match(/Education:\s*([^\n]+)/i);
  const orgLine = source.match(/Previous organisations:\s*([^\n]+)/i);
  const designationLine = source.match(/^(?:.+\n)?(.+?)\s+with\s+\d+/);
  return {
    designation: designationLine ? designationLine[1].trim() : '',
    experienceYears: years ? Number(years[1]) : '',
    skills,
    industry,
    department,
    education: educationLine ? educationLine[1].trim() : '',
    organisations: orgLine ? orgLine[1].split(',').map((item) => item.trim()).filter(Boolean) : []
  };
}

function downloadText(name, text) {
  const blob = new Blob([text || ''], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name || 'document.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
