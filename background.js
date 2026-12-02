/**
 * SearX for Safari - Background script
 * Listens for navigations to supported search engines and redirects to the user's SearX instance.
 */

const SEARCH_ENGINES = [
  { id: "google", host: /(^|\.)google\.[a-z.]+$/, path: /^\/search/i },
  { id: "duckduckgo", host: /(^|\.)duckduckgo\.com$/, path: /^\// },
  { id: "ecosia", host: /(^|\.)ecosia\.(org|com)$/, path: /^\/search/i },
  { id: "bing", host: /(^|\.)bing\.com$/, path: /^\/search/i },
  { id: "yahoo", host: /(^|\.)yahoo\.[a-z.]+$/, path: /^\/search/i },
];

const QUERY_PARAM_NAMES = ["q", "query", "p"];

function getQueryFromUrl(urlString) {
  try {
    const url = new URL(urlString);
    for (const name of QUERY_PARAM_NAMES) {
      const value = url.searchParams.get(name);
      if (value && value.trim()) return value.trim();
    }
  } catch (_) {
    return null;
  }
  return null;
}

function normalizeSearxBaseUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch (_) {
    return null;
  }
}

function matchSearchEngine(urlString) {
  let url;
  try {
    url = new URL(urlString);
  } catch (_) {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const path = url.pathname || "/";
  for (const engine of SEARCH_ENGINES) {
    if (engine.host.test(host) && engine.path.test(path)) {
      return engine.id;
    }
  }
  return null;
}

function handleBeforeNavigate(details) {
  if (details.frameId !== 0) return;

  const engineId = matchSearchEngine(details.url);
  if (!engineId) return;

  const query = getQueryFromUrl(details.url);
  if (!query) return;

  const api = typeof browser !== "undefined" ? browser : chrome;
  api.storage.sync.get(["searxBaseUrl", "redirectEngines"], (stored) => {
    const searxBaseUrl = normalizeSearxBaseUrl(
      stored.searxBaseUrl || stored.localBaseUrl
    );
    if (!searxBaseUrl) return;

    const redirectEngines = stored.redirectEngines;
    if (redirectEngines && typeof redirectEngines === "object") {
      if (redirectEngines[engineId] === false) return;
    }

    const searxSearchUrl =
      searxBaseUrl.replace(/\/$/, "") + "/search?q=" + encodeURIComponent(query);

    api.tabs.update(details.tabId, { url: searxSearchUrl });
  });
}

const api = typeof browser !== "undefined" ? browser : chrome;
api.webNavigation.onBeforeNavigate.addListener(handleBeforeNavigate);
