# SearX for Safari

A Safari Web Extension that redirects URL bar searches to **your own SearX instance**—whether you self-host locally or use a public instance. No hardcoded search engine; you set the SearX URL in the extension options.

Works like Kagi for Safari: you keep Safari’s default search engine (e.g. Google or Ecosia), type a query in the address bar, and the extension redirects the tab to your SearX instance.

**Supported redirect sources:** Google, DuckDuckGo, Ecosia, Bing, Yahoo. You can turn individual engines on or off in options.

---

## Privacy note

Safari does not let extensions replace the default search engine. This extension **intercepts** the navigation: Safari still starts a request to your default engine, then the extension redirects the tab to SearX. So the query can briefly touch the default engine (e.g. Google) before the redirect.

**To avoid that:** Set Safari’s default search engine to something you don’t care about (e.g. **Ecosia**), then in the extension options enable redirect **only** for Ecosia. Your URL-bar searches will then go only to SearX after the redirect. Optionally use a firewall to block the default engine so the first request never completes.

---

## Set your SearX instance

1. Install the extension (see [Build & install](#build--install)).
2. Open **Safari → Settings/Preferences → Extensions → SearX for Safari → Extension Settings** (or right‑click the extension and choose Options).
3. Choose your **SearX instance**:
   - **Public instance** – pick one from the dropdown (e.g. `searx.ro`, `opnxng.com`, `search.sapti.me`). No setup needed. These are community-run and can change; browse [searx.space](https://searx.space) for the full list.
   - **Custom URL** – enter your own instance, e.g.:
     - Local: `http://192.168.1.100:8080` or `http://searx.local:8080`
     - Public: `https://search.example.com`
4. Optionally enable/disable which search engines get redirected (Google, DuckDuckGo, Ecosia, Bing, Yahoo).
5. Click **Save**.

Searches from the URL bar (using one of the enabled engines) will then open your SearX instance with the same query.

---

## Build & install

You need **macOS** and **Xcode** (from the Mac App Store). A free Apple ID is enough for building and running on your own Mac and iPhone.

### 1. Get the source

```bash
git clone https://github.com/YOUR_USERNAME/searx-safari.git
cd searx-safari
```

(Or download and unpack the repo.)

### 2. Create the Safari app (macOS)

From the project root:

```bash
chmod +x package-safari.sh
./package-safari.sh
```

This runs `xcrun safari-web-extension-packager` and writes an Xcode project into `dist/`. Then:

1. Open `dist/SearX for Safari/SearX for Safari.xcodeproj` in Xcode.
2. Select your Mac as the run destination.
3. **Product → Run** (or ⌘R). Safari will open and prompt you to enable the extension.
4. In Safari: **Safari → Settings → Extensions** and enable **SearX for Safari**.

### 3. Install on iPhone / iPad (optional)

1. Open the same Xcode project: `dist/SearX for Safari/SearX for Safari.xcodeproj`.
2. Connect your device and select it as the run destination.
3. **Product → Run**. The first time you may need to set the project’s **Signing & Capabilities** to your Apple ID (Team).
4. On the device: **Settings → Safari → Extensions** and enable **SearX for Safari**.

To distribute to others without Xcode, you can later submit the app to the **App Store** or **TestFlight** (requires an Apple Developer Program account).

---

## Project layout

- `manifest.json` – Web extension manifest (Safari-compatible).
- `background.js` – Listens for search navigations and redirects to your SearX URL.
- `options.html` / `options.js` – Options page to set the SearX instance URL and which engines to redirect.
- `icons/` – Optional; add `icon-48.png` and `icon-128.png` and reference them in `manifest.json` if you want a custom icon.
- `package-safari.sh` – Script to build the Safari (and iOS) app wrapper.

---

## License

MIT. See [LICENSE](LICENSE).
