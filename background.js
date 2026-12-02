/**
 * SearX for Safari - Background script
 * Listens for navigations to supported search engines and redirects to the user's SearX instance.
 */

const SEARCH_ENGINE_FILTERS = {
  url: [
    { hostContains: "google.", pathContains: "search" },
    { hostContains: "duckduckgo.com" },
    { hostContains: "ecosia.org", pathContains: "search" },
    { hostContains: "bing.com", pathContains: "search" },
    { hostContains: "yahoo.com", pathContains: "search" },
  ],
};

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

function handleBeforeNavigate(details) {
  if (details.frameId !== 0) return;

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
      const url = details.url.toLowerCase();
      const shouldRedirect =
        (url.includes("google") && redirectEngines.google !== false) ||
        (url.includes("duckduckgo") && redirectEngines.duckduckgo !== false) ||
        (url.includes("ecosia") && redirectEngines.ecosia !== false) ||
        (url.includes("bing") && redirectEngines.bing !== false) ||
        (url.includes("yahoo") && redirectEngines.yahoo !== false);
      if (!shouldRedirect) return;
    }

    const searxSearchUrl =
      searxBaseUrl.replace(/\/$/, "") + "/search?q=" + encodeURIComponent(query);

    api.tabs.update(details.tabId, { url: searxSearchUrl });
  });
}

const api = typeof browser !== "undefined" ? browser : chrome;
api.webNavigation.onBeforeNavigate.addListener(
  handleBeforeNavigate,
  SEARCH_ENGINE_FILTERS
);
