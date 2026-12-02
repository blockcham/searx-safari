/**
 * SearX for Safari - Options page
 * Saves SearX base URL and per-engine redirect toggles to storage.
 */

const api = typeof browser !== "undefined" ? browser : chrome;

const input = document.getElementById("searx-url");
const saveBtn = document.getElementById("save");
const messageEl = document.getElementById("message");

const engineIds = ["google", "duckduckgo", "ecosia", "bing", "yahoo"];

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = "message " + (type || "success");
  messageEl.style.display = "block";
}

function hideMessage() {
  messageEl.style.display = "none";
}

function isValidBaseUrl(value) {
  if (!value || typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function load() {
  api.storage.sync.get(["searxBaseUrl", "redirectEngines"], (stored) => {
    input.value = stored.searxBaseUrl || "";
    const engines = stored.redirectEngines || {};
    engineIds.forEach((id) => {
      const el = document.getElementById("eng-" + id);
      if (el) el.checked = engines[id] !== false;
    });
  });
}

function save() {
  const value = input.value.trim();
  input.classList.remove("invalid");

  if (!value) {
    showMessage("Please enter your SearX instance URL.", "error");
    input.classList.add("invalid");
    input.focus();
    return;
  }

  if (!isValidBaseUrl(value)) {
    showMessage("Please enter a valid URL (e.g. https://searx.example.com or http://192.168.1.100:8080).", "error");
    input.classList.add("invalid");
    input.focus();
    return;
  }

  const baseUrl = new URL(value).origin;
  const redirectEngines = {};
  engineIds.forEach((id) => {
    const el = document.getElementById("eng-" + id);
    redirectEngines[id] = el ? el.checked : true;
  });

  api.storage.sync.set(
    { searxBaseUrl: baseUrl, redirectEngines },
    () => {
      showMessage("Settings saved. Searches will redirect to " + baseUrl, "success");
      input.value = baseUrl;
      setTimeout(hideMessage, 4000);
    }
  );
}

saveBtn.addEventListener("click", save);
input.addEventListener("input", () => input.classList.remove("invalid"));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") save();
});

load();
