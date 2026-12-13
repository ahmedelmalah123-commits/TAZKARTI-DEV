// Hash router. A hash keeps refresh-safe URLs on any static host, including
// the plain `python -m http.server` used to develop this project, with no
// server rewrites. Back and forward work through the browser history.

const routes = [
  { name: 'home', re: /^\/?$/ },
  { name: 'matches', re: /^\/matches\/?$/ },
  { name: 'match', re: /^\/matches\/([^/]+)\/?$/, keys: ['id'] },
  { name: 'booking', re: /^\/booking\/([^/]+)\/?$/, keys: ['id'] },
  { name: 'tickets', re: /^\/tickets\/?$/ },
  { name: 'account', re: /^\/account\/?$/ },
  { name: 'notifications', re: /^\/notifications\/?$/ },
];

export function readRoute() {
  const raw = decodeURI(location.hash.replace(/^#/, '')) || '/';
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  for (const route of routes) {
    const m = route.re.exec(path);
    if (!m) continue;
    const params = {};
    (route.keys || []).forEach((key, i) => { params[key] = m[i + 1]; });
    return { name: route.name, params, path };
  }
  return { name: 'notFound', params: { path }, path };
}

export function href(path) {
  return `#${path.startsWith('/') ? path : `/${path}`}`;
}

export function navigate(path, { replace = false } = {}) {
  const next = href(path);
  if (location.hash === next) return;
  if (replace) history.replaceState(null, '', next);
  else history.pushState(null, '', next);
  // replaceState and pushState do not fire hashchange.
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export function startRouter(onRoute) {
  // A hash-only history move fires hashchange, so back and forward are covered.
  window.addEventListener('hashchange', () => onRoute(readRoute()));
  onRoute(readRoute());
}
