# Codeforces Dark Mode Toggle

A small Chrome extension (Manifest V3) that turns dark mode on and off on any Codeforces site: `codeforces.com` and its subdomains and mirrors, such as `m1.codeforces.com`.

## Features

- **One toggle button per page.** A sun/moon switch sits in the top-right corner and stays there when you scroll.
- **Remembers your choice.** The last on/off state is saved and applied straight away on every page load, with no white flash. It's shared across all tabs and Codeforces subdomains, and syncs between your Chrome browsers.
- **Uses the site's own theme where there is one.** On `m1.codeforces.com` and similar sites, the extension switches the site's built-in dark theme instead of adding its own. It keeps the site's ☀/☾ switch in step and doesn't add a second button.
- **Hand-tuned dark theme for the main site.** Classic `codeforces.com` has no dark theme of its own, so `dark.css` restyles it with the same colours as m1. That covers menus, boxes, tables and standings, problem statements, code, forms, blog posts and comments, and rating colours brightened to stay readable.
- **Other ways to toggle:** click the extension's toolbar icon (it shows an "ON" badge when dark mode is on) or press **Alt+Shift+D**.

## Install

1. Open `chrome://extensions` in Chrome, Edge or Brave.
2. Turn on **Developer mode** (top-right).
3. Click **Load unpacked** and choose this `codeforces-dark-mode` folder.
4. Refresh any Codeforces tabs that were already open.

After you change any file, click **reload** on the extension's card in `chrome://extensions`, then refresh your Codeforces tabs.

## How it works

### Sites with a built-in theme (m1.codeforces.com)

The site turns dark mode on by adding `data-theme="dark"` to the page's `<html>` element. A matching CSS rule then swaps a set of CSS colour variables (`--color-background`, `--color-text`, `--color-link`, …) for dark values. The site saves your choice in localStorage under `micro-theme`, and a small script at the top of each page reads it before the page draws.

The extension spots these sites by looking for the site's own `.theme-toggle` button or the `--color-background` variable. Then it sets the same attribute and storage key.

### Classic codeforces.com

The extension adds a `data-cf-dark` attribute to `<html>`. Every rule in `dark.css` only applies when that attribute is there, so turning dark mode off removes all the dark styles at once.

### Saving the state

- `chrome.storage.sync` (key `cfDark`) holds the real setting. Changing it updates every open tab.
- Each page also keeps a copy in localStorage (key `cf-dark-cache`), which is read the moment the page starts loading so the right theme shows straight away.

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension settings, site permissions and the Alt+Shift+D shortcut |
| `background.js` | Handles the toolbar icon click, the shortcut and the "ON" badge |
| `content.js` | Runs on every Codeforces page: applies the theme, adds the floating button and keeps tabs in step |
| `dark.css` | The dark theme for classic codeforces.com, plus the floating button's styles |

## Known limitations

- The floating button was tested by injecting the extension's script into a live codeforces.com problem page with stand-ins for Chrome's storage and the page's localStorage. Clicking switched dark mode on, off and on again, and a page that loads with dark mode saved starts dark. It hasn't been tested as an installed extension yet.
- The code editor on the submit page is darkened by inverting its colours rather than restyling it, because it draws its own colours.
- `dark.css` targets Codeforces's usual page elements and was checked on the standings, problem and blog pages. Less common pages may still have a light box here and there.
- There's no custom icon, so Chrome shows its default one.
