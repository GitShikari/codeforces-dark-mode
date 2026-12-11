// Toolbar click or Alt+Shift+D flips the saved preference; content scripts react via storage.onChanged.
async function toggle() {
  const { cfDark = false } = await chrome.storage.sync.get("cfDark");
  await chrome.storage.sync.set({ cfDark: !cfDark });
}
async function badge(on) {
  await chrome.action.setBadgeText({ text: on ? "ON" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#3B5998" });
}
chrome.action.onClicked.addListener(toggle);
chrome.commands.onCommand.addListener(c => c === "toggle-dark" && toggle());
chrome.storage.onChanged.addListener(ch => ch.cfDark && badge(ch.cfDark.newValue));
chrome.runtime.onStartup.addListener(async () => badge((await chrome.storage.sync.get("cfDark")).cfDark));
chrome.runtime.onInstalled.addListener(async () => badge((await chrome.storage.sync.get("cfDark")).cfDark));
