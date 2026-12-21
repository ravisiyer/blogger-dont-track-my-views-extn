export async function checkBlogs(domains, cookieName, expectedValue) {
  const results = [];
  for (const domain of domains) {
    const cookie = await chrome.cookies.get({ url: domain, name: cookieName });
    const hasCookie = !!cookie && (expectedValue === undefined || cookie.value === expectedValue);
    results.push({ domain, hasCookie, cookie });
  }
  return results;
}

export async function setBlogCookie(domain, cookieName, cookieValue, expiryDays = 400) {
  const url = domain.endsWith("/") ? domain : `${domain}/`;
  const expirationDate = Math.floor(Date.now() / 1000) + expiryDays * 24 * 60 * 60;
  return chrome.cookies.set({
    url,
    name: cookieName,
    value: cookieValue,
    path: "/",
    expirationDate
  });
}

export async function updateBadge(results) {
  const missingCount = results.filter(r => !r.hasCookie).length;
  if (missingCount === 0) {
    chrome.action.setBadgeText({ text: "✓" });
    chrome.action.setBadgeBackgroundColor({ color: "green" });
  } else {
    chrome.action.setBadgeText({ text: String(missingCount) });
    chrome.action.setBadgeBackgroundColor({ color: "red" });
  }
}
