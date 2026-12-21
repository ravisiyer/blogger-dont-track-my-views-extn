# Design Notes & Future Considerations

This document captures key design decisions, trade-offs, and deferred ideas discussed during the development of **Blogger Don't Track My Views (v1.5)**.

## 1. Future Options UI (Deferred)

### Feasibility
Adding a built-in Chrome extension options page to edit configuration parameters (currently in `config.js`) is straightforward and fully feasible:

- `manifest.json` already declares the `"storage"` permission (currently unused), so no extra permissions are needed for `*.blogspot.com` blogs.
- Chrome supports options pages via `"options_ui"` in `manifest.json` (accessible from `chrome://extensions/`, right-clicking the extension icon → **Options**, or an optional link/icon in the popup).

### Proposed Outline
- Two small files: `options.html` and `options.js` with controls for:
  - Blog domains (list with add/remove, or one URL per line)
  - Cookie name (`BLOGGER_COOKIE_NAME`) and expected value (`BLOGGER_COOKIE_VALUE`)
  - Cookie expiry in days (`COOKIE_EXPIRY_DAYS`)
  - Startup check toggle (`ENABLE_STARTUP_CHECK`) and delay (`STARTUP_DELAY_MINUTES`)
  - **Save** and **Reset to Defaults** buttons
- A `loadConfig()` helper in `utils.js` that reads saved values from `chrome.storage` and falls back to `config.default.js` when nothing is stored.

### Key Design Choices When Implementing Later
1. **`chrome.storage.local` vs. `chrome.storage.sync`**
   - `chrome.storage.sync` shares settings across Chrome on multiple machines automatically.
   - `chrome.storage.local` keeps settings per machine — useful if you want `ENABLE_STARTUP_CHECK = false` only on a low-power PC (e.g., an older Windows 10 laptop) while keeping it `true` on a primary machine.
   - A hybrid is also possible: sync the blog list, keep startup settings local.
2. **Custom (non-`blogspot.com`) domains**
   - `*.blogspot.com` domains work out of the box with existing `host_permissions`.
   - Supporting custom domains via the UI would require either manual edits to `manifest.json` or switching to `optional_host_permissions` with a permission prompt via `chrome.permissions.request()`.

### Why Deferred for Now
While the implementation itself is small, moving configuration from `config.js` to a user-facing UI significantly increases the **validation and testing surface**:

- Invalid or malformed URLs, duplicate entries, and empty blog lists
- Non-numeric, negative, or out-of-range delays/expiry values
- Reset-to-defaults behavior and fallback when storage is empty or corrupted
- Storage behavior (`local` vs. `sync`) across machines and extension reloads

For an unpacked extension whose current audience is comfortable editing `config.js`, the existing setup keeps the codebase small, predictable, and easy to maintain. Revisit an options UI (potentially as **v2.0**) if editing `config.js` becomes a real pain point or if less technical users need to configure it.

---

## 2. Other Future Cookie-Restoration UX Options

In v1.5, the extension uses manual **`Set`** and **`Set All Missing`** buttons inside the popup. Two alternatives discussed for possible future consideration:

- **Notification action button:** Adding a button (e.g., *"Set All Missing"*) directly on the startup toast notification so missing cookies can be restored without opening the popup.
- **Opt-in auto-restore on startup:** Automatically restoring missing `_ns` cookies on startup and notifying the user afterward (best offered only as an opt-in toggle so behavior stays transparent).

---

## 3. Notable v1.5 Design Decisions

- **Cookie lifetime cap:** Modern Chrome caps cookie expiration at **400 days**, so `COOKIE_EXPIRY_DAYS` defaults to `400` and `setBlogCookie` sets a host-only cookie with `path: "/"` (matching the blog's subdomain without leaking across other `blogspot.com` blogs).
- **`ENABLE_STARTUP_CHECK` vs. `STARTUP_DELAY_MINUTES = 0`:** A dedicated boolean was chosen over using `0` as a magic sentinel value, since `0` can easily be misread as "run immediately with no delay."
- **Gray `?` badge on `onStartup` and `onInstalled`:** Chrome persists action state in some scenarios (and resets badges on reload without firing `onStartup`). Showing a neutral gray `?` on install, update, reload, and cold startup clearly indicates *"not checked yet in this session"* instead of showing a blank icon or a stale green `✓`.
- **Testing startup behavior on Windows:** Closing the Chrome window with **`X`** may leave Chrome running in the background (so reopening a window does not trigger `chrome.runtime.onStartup`). Use **`⋮` → Exit** to fully exit Chrome before reopening.
