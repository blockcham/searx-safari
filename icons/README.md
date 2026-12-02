# Icons (optional)

For a custom icon in Safari’s toolbar, add:

- `icon-48.png` — 48×48 px  
- `icon-128.png` — 128×128 px  

Then add to `manifest.json`:

```json
"icons": {
  "48": "icons/icon-48.png",
  "128": "icons/icon-128.png"
}
```

The extension works without icons; Safari will use a default placeholder.
