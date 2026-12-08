import type { ReverseProxyHandler } from '../common/Handler';
import { ReverseProxy } from '../common/ReverseProxy';

const ORIGIN = 'https://conestee-dam.lake-conestee-dam.workers.dev';
const BASE = '/lakeconesteedam';

/**
 * Proxies /lakeconesteedam/* requests to the the Lake Conestee Dam story site.
 */
export default {
  async fetch({ request, requestUrl }, env, ctx) {
    if (requestUrl.pathname !== BASE && !requestUrl.pathname.startsWith(BASE + '/')) {
      return;
    }

    // the site uses relative asset paths (./_app/...), so the base path must end with a slash
    if (requestUrl.pathname === BASE) {
      return Response.redirect(new URL(BASE + '/' + requestUrl.search, requestUrl.origin), 301);
    }

    const proxy = new ReverseProxy({
      originServer: new URL(ORIGIN),
      stripPrefix: BASE,
      stringReplacements: {
        // images use absolute paths in src and srcset attributes
        '="/_app/': `="${BASE}/_app/`,
        ', /_app/': `, ${BASE}/_app/`,
      },
    });
    return proxy.fetch(request.current);
  },
} satisfies ReverseProxyHandler;
