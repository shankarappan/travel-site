import { createLogger } from '@travel/observability';
import { NextResponse, type NextRequest } from 'next/server';

const logger = createLogger({ service: 'web-middleware' });

export function middleware(request: NextRequest) {
  if (process.env.PUBLIC_FLIGHT_PREVIEW === 'true') {
    const path = request.nextUrl.pathname;
    if (path.startsWith('/api/') && !path.startsWith('/api/stays/')) {
      return NextResponse.json(
        { error: 'Unavailable in the public flight trial' },
        { status: 403 },
      );
    }
    if (path === '/flights/operations') {
      return new NextResponse('Not found', { status: 404 });
    }
  }
  const incoming = request.headers.get('x-correlation-id');
  const correlationId = incoming && incoming.length > 8 ? incoming : crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-correlation-id', correlationId);

  logger.debug('request.start', {
    correlationId,
    path: request.nextUrl.pathname,
    method: request.method,
  });

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set('x-correlation-id', correlationId);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
