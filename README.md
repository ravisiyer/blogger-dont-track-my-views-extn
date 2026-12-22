# Blogger Don't Track My Views

A Chrome Extension to check whether Blogger is tracking your own pageviews across multiple blogs, and restore the "Don't track my views" cookie directly from the popup.

## Features

- Checks the `_ns` cookie status (and verifies its value matches `BLOGGER_COOKIE_VALUE`, default `"2"`) for each configured Blogger blog.
  - If the cookie is **set** with the expected value, Blogger is *not* tracking your own views.
  - If the cookie is **absent** (or has an unexpected value), Blogger may be tracking your own views.
- Shows a **popup** with detailed ON/OFF status, cookie value, and expiration (`Expires YYYY-MM-DD` or `Session`) when you click the extension icon.
- Lets you restore missing or mismatched cookies right from the popup:
  - Click **`Set`** next to an individual blog to set its cookie (`path=/`, persistent up to Chrome's 400-day cap).
  - Click **`Set All Missing`** when more than one blog needs fixing.
  - The popup status and toolbar badge refresh immediately after setting.
- Displays a **badge** on the extension icon:
  - **Green tick (✓)** if all blogs have the expected `_ns` cookie set.
  - **Red number** showing how many blogs do **not** have the expected cookie.
  - **Gray question mark (?)** on startup, install, update, or reload until a check runs in the current session.
- Automatically shows a **toast notification** at Chrome startup if one or more blogs may be tracking your views.
- Startup check is **delayed by a configurable amount of time** (default 5 seconds) to avoid slowing down Chrome startup, and can be **disabled entirely** (`ENABLE_STARTUP_CHECK = false`) so the extension only runs when you open the popup (helpful on low-power machines).

## Installation

1. Download the extension:
   - Download a [release](https://github.com/ravisiyer/blogger-dont-track-my-views-extn/releases).  
        **Or**  
   - Clone or download this repository.  
2. If you downloaded a zip file (release or repository), unzip it to a folder.
3. Open `chrome://extensions/` in Chrome.  
4. Enable **Developer mode**.  
5. Click **Load unpacked** and select the folder containing this extension.

## Configuration

- The extension checks the following blogs by default (see `config.default.js`):

  ```text
  https://ravisiyer.blogspot.com
  https://ravisiyermisc.blogspot.com
  https://raviswdev.blogspot.com
  ```

- Configuration options are in `config.js`:

  - `BLOG_DOMAINS`: list of blogs to check.
  - `BLOGGER_COOKIE_NAME`: the name of the Blogger cookie (default `"_ns"`).
  - `BLOGGER_COOKIE_VALUE`: expected value of the cookie when tracking is disabled (default `"2"`).
  - `COOKIE_EXPIRY_DAYS`: lifetime in days when setting the cookie (default `400`, Chrome's maximum cookie lifetime cap).
  - `ENABLE_STARTUP_CHECK`: set to `true` (default) to run the delayed check on Chrome startup, or `false` to disable automatic startup checks (the extension will only check when you click the icon).
  - `STARTUP_DELAY_MINUTES`: delay before the startup check when `ENABLE_STARTUP_CHECK` is `true` (default `5 / 60` = 5 seconds).

- After editing `config.js`, click the **Reload** icon (`↻`) for the extension on `chrome://extensions/` so the background service worker picks up the changes.

- **Testing startup behavior:** Fully exit Chrome using the menu (**`⋮` → Exit**) and then reopen it, rather than just closing the window with **`X`**. If Chrome stays running in the background, reopening a window does not trigger `chrome.runtime.onStartup`.

- `config.default.js` is a clean fallback copy of the default configuration.
  - If your `config.js` becomes unusable or you want to reset, simply delete it and copy `config.default.js` as a fresh `config.js`.

- Permissions in `manifest.json`:
  - By default, the extension’s `manifest.json` provides permission for **all `blogspot.com` blogs** (`https://*.blogspot.com/*`).
  - If you want to check or set cookies for blogs on other domains, you will need to update `manifest.json` to include the corresponding host permissions.

## Building a Release

To package the extension into a zip archive containing only the files needed for installation (`manifest.json`, `background.js`, `popup.html`, `popup.js`, `config.js`, `config.default.js`, `utils.js`, and `icons/`), run the PowerShell script from the repository root:

```powershell
.\make-release.ps1
```

This creates `dont-track-my-views.zip` in the repo root (ignored by `.gitignore`).

- If `dont-track-my-views.zip` already exists, delete or move it before running the script (otherwise it exits with an error). [old-ext-zips](./old-ext-zips/) folder holds older versions of extension zip files.
- The script includes your current `config.js` as-is, so double-check it before creating a public release.

## Design Notes & Future Ideas

For design decisions (such as the gray `?` badge, `ENABLE_STARTUP_CHECK`, and Chrome's 400-day cookie cap) and discussion of a possible future Options UI, see [DESIGN_NOTES.md](DESIGN_NOTES.md).

## Author and Background

Ravi S. Iyer with assistance from ChatGPT (initially) and later Gemini (Helium High). 

For more context, see the associated blog post: [Blogger's Don't track my views setting gets reset after some time - Probable cause; Chrome extn for notification if reset](https://raviswdev.blogspot.com/2025/09/bloggers-dont-track-my-views-setting.html)

## License

MIT License