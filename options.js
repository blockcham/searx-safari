/**
 * SearX for Safari - Options page
 * Saves SearX base URL and per-engine redirect toggles to storage.
 */

const api = typeof browser !== "undefined" ? browser : chrome;

const input = document.getElementById("searx-url");
const select = document.getElementById("searx-instance-select");
const customContainer = document.getElementById("custom-url-container");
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

function updateCustomInputVisibility() {
  if (select.value === "custom") {
    customContainer.style.display = "block";
  } else {
    customContainer.style.display = "none";
  }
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
    const storedBaseUrl = stored.searxBaseUrl || "";
    
    let selectedValue = "custom";
    for (const option of select.options) {
      if (option.value !== "custom" && option.value === storedBaseUrl) {
        selectedValue = option.value;
        break;
      }
    }

    // New users with no saved URL: default to the first public instance.
    if (!storedBaseUrl) {
      const firstPublic = Array.from(select.options).find(
        (option) => option.value !== "custom"
      );
      if (firstPublic) selectedValue = firstPublic.value;
    }

    select.value = selectedValue;
    updateCustomInputVisibility();
    
    if (selectedValue === "custom") {
      input.value = storedBaseUrl;
    }

    const engines = stored.redirectEngines || {};
    engineIds.forEach((id) => {
      const el = document.getElementById("eng-" + id);
      if (el) el.checked = engines[id] !== false;
    });
  });
}

function save() {
  let value = "";
  if (select.value === "custom") {
    value = input.value.trim();
  } else {
    value = select.value;
  }

  input.classList.remove("invalid");

  if (!value) {
    showMessage("Please enter or select a SearX instance URL.", "error");
    if (select.value === "custom") {
      input.classList.add("invalid");
      input.focus();
    }
    return;
  }

  if (!isValidBaseUrl(value)) {
    showMessage("Please enter a valid URL (e.g. https://searx.example.com or http://192.168.1.100:8080).", "error");
    if (select.value === "custom") {
      input.classList.add("invalid");
      input.focus();
    }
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
      if (select.value === "custom") {
        input.value = baseUrl;
      }
      setTimeout(hideMessage, 4000);
    }
  );
}

select.addEventListener("change", () => {
  updateCustomInputVisibility();
  hideMessage();
});

saveBtn.addEventListener("click", save);
input.addEventListener("input", () => input.classList.remove("invalid"));
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") save();
});

load();
