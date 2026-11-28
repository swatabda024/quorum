function parseDisposition(headerBlock) {
  const nameMatch = /(?:^|\n)Content-Disposition:[^\n]*\bname="([^"]*)"/i.exec(headerBlock);
  const star = /filename\*=UTF-8''([^;\r\n]+)/i.exec(headerBlock);
  const plain = /filename="([^"]*)"/i.exec(headerBlock);
  let filename = '';
  if (star) {
    try {
      filename = decodeURIComponent(star[1]);
    } catch {
      filename = star[1];
    }
  } else if (plain) filename = plain[1];
  return { name: nameMatch ? nameMatch[1] : '', filename };
}

function stripTrailingBreak(buffer) {
  if (buffer.length >= 2 && buffer[buffer.length - 2] === 13 && buffer[buffer.length - 1] === 10) {
    return buffer.subarray(0, buffer.length - 2);
  }
  if (buffer.length >= 1 && buffer[buffer.length - 1] === 10) return buffer.subarray(0, buffer.length - 1);
  return buffer;
}

function parseMultipart(buffer, boundary) {
  const fields = {};
  const files = {};
  const marker = Buffer.from(`--${boundary}`);
  let cursor = buffer.indexOf(marker);
  if (cursor === -1) return { fields, files };

  while (cursor !== -1) {
    let start = cursor + marker.length;
    if (buffer[start] === 45 && buffer[start + 1] === 45) break;
    if (buffer[start] === 13 && buffer[start + 1] === 10) start += 2;
    else if (buffer[start] === 10) start += 1;

    const next = buffer.indexOf(marker, start);
    if (next === -1) break;
    const raw = stripTrailingBreak(buffer.subarray(start, next));
    const sep = raw.indexOf(Buffer.from('\r\n\r\n'));
    const sepLen = sep === -1 ? 0 : 4;
    const nl = sep === -1 ? raw.indexOf(Buffer.from('\n\n')) : -1;
    const headerEnd = sep !== -1 ? sep : nl;
    const headerSize = sep !== -1 ? sepLen : 2;
    if (headerEnd === -1) break;

    const header = raw.subarray(0, headerEnd).toString('utf8');
    const body = raw.subarray(headerEnd + headerSize);
    const disposition = parseDisposition(header);
    if (disposition.filename) {
      files[disposition.name || 'file'] = {
        filename: disposition.filename,
        buffer: body
      };
    } else if (disposition.name) {
      fields[disposition.name] = body.toString('utf8');
    }
    cursor = next;
  }
  return { fields, files };
}

module.exports = { parseMultipart };
