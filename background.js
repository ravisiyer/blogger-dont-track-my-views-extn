import {
  BLOG_DOMAINS,
  BLOGGER_COOKIE_NAME,
  BLOGGER_COOKIE_VALUE,
  ENABLE_STARTUP_CHECK,
  STARTUP_DELAY_MINUTES
} from "./config.js";
import { checkBlogs, updateBadge } from "./utils.js";

async function updateBadgeAndToast(showToast = false) {
  const results = await checkBlogs(BLOG_DOMAINS, BLOGGER_COOKIE_NAME, BLOGGER_COOKIE_VALUE);
  await updateBadge(results);

  const missingCount = results.filter(r => !r.hasCookie).length;
  if (missingCount > 0 && showToast) {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon48.png",
      title: "Blogger Views Tracking",
      message: `${missingCount} blog(s) may be tracking your views.`,
      priority: 2
    });
  }
}

function setUnknownBadge() {
  chrome.action.setBadgeText({ text: "?" });
  chrome.action.setBadgeBackgroundColor({ color: "gray" });
}

// Show unknown badge on install, update, or reload until a check runs
chrome.runtime.onInstalled.addListener(() => {
  setUnknownBadge();
});

// Schedule a one-shot alarm after configured delay (if enabled)
chrome.runtime.onStartup.addListener(() => {
  // Replace any persisted badge from the previous session until a check runs
  setUnknownBadge();

  if (!ENABLE_STARTUP_CHECK) {
    chrome.alarms.clear("delayedCheck");
    return;
  }
  chrome.alarms.create("delayedCheck", { delayInMinutes: STARTUP_DELAY_MINUTES });
  // chrome.alarms.create("delayedCheck", { delayInMinutes: 1 });
  // chrome.alarms.create("delayedCheck", { delayInMinutes: 5 / 60 });
});

// When the alarm fires, do the check once
chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === "delayedCheck") {
    if (ENABLE_STARTUP_CHECK) {
      updateBadgeAndToast(true);
    }
    // optional: clear the alarm explicitly, though it auto-clears after firing once
    chrome.alarms.clear("delayedCheck");
  }
});
