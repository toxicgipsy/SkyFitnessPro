const apiOrigin = 'https://webdev-hw-api.herokuapp.com';

export async function onRequest({
  request,
}: {
  request: Request;
}): Promise<Response> {
  const url = new URL(request.url);
  const upstream = new URL(apiOrigin);
  upstream.pathname = url.pathname;
  upstream.search = url.search;
  const headers = new Headers();
  for (const name of ['Accept', 'Content-Type', 'Authorization']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  try {
    const response = await fetch(upstream, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method)
        ? undefined
        : await request.arrayBuffer(),
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      throw new Error('Неожиданное перенаправление API');
    }
    const responseHeaders = new Headers(response.headers);
    responseHeaders.set('Cache-Control', 'no-store');
    responseHeaders.delete('Set-Cookie');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { message: 'Не удалось связаться с сервером. Попробуйте ещё раз.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
