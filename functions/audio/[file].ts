// Pages serves the whole static MP3 even when the browser requests a byte range.
// A player needs a 206 response to seek or resume after switching languages.
type Context = { request: Request; next: () => Promise<Response> };

export async function onRequest({ request, next }: Context): Promise<Response> {
  const file = await next();
  if (file.status !== 200 || !file.headers.get('content-type')?.startsWith('audio/')) return file;

  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  const range = request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/i);
  const validator = request.headers.get('If-Range');
  const stale = validator && validator !== headers.get('ETag') && validator !== headers.get('Last-Modified');
  // Ignore malformed or multipart ranges and let the browser download the file normally.
  if (request.method !== 'GET' || stale || !range || (!range[1] && !range[2])) {
    return new Response(file.body, { headers });
  }

  const length = headers.get('Content-Length');
  const buffered = length === null ? await file.arrayBuffer() : undefined;
  const size = buffered?.byteLength ?? Number(length);
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (start > end) {
    await file.body?.cancel();
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  // Stream the common initial "bytes=0-" request. Only slice when seeking within a song.
  const body = start === 0 && end === size - 1
    ? buffered ?? file.body
    : new Uint8Array(buffered ?? await file.arrayBuffer(), start, end - start + 1);
  return new Response(body, { status: 206, headers });
}
