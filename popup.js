import { BLOG_DOMAINS, BLOGGER_COOKIE_NAME, BLOGGER_COOKIE_VALUE, COOKIE_EXPIRY_DAYS } from "./config.js";
import { checkBlogs, setBlogCookie, updateBadge } from "./utils.js";

function formatExpiry(cookie) {
  if (!cookie || cookie.session || !cookie.expirationDate) {
    return "Session";
  }
  const date = new Date(cookie.expirationDate * 1000);
  return `Expires ${date.toISOString().slice(0, 10)}`;
}

async function applyCookie(domains, triggerBtn) {
  const errorEl = document.getElementById("error");
  errorEl.textContent = "";
  if (triggerBtn) triggerBtn.disabled = true;

  const failed = [];
  for (const domain of domains) {
    try {
      const result = await setBlogCookie(domain, BLOGGER_COOKIE_NAME, BLOGGER_COOKIE_VALUE, COOKIE_EXPIRY_DAYS);
      if (!result) {
        failed.push(domain);
      }
    } catch (err) {
      failed.push(`${domain} (${err.message})`);
    }
  }

  await renderPopup();

  if (failed.length > 0) {
    errorEl.textContent = `Failed to set cookie for: ${failed.join(", ")}`;
  }
}

async function renderPopup() {
  const container = document.getElementById("status");
  const actions = document.getElementById("actions");
  container.innerHTML = "";
  actions.innerHTML = "";

  const results = await checkBlogs(BLOG_DOMAINS, BLOGGER_COOKIE_NAME, BLOGGER_COOKIE_VALUE);
  await updateBadge(results);

  results.forEach(r => {
    const row = document.createElement("div");
    row.className = "row";

    const info = document.createElement("div");
    info.className = "info";

    const domainEl = document.createElement("div");
    domainEl.className = "domain";
    domainEl.textContent = r.hasCookie ? `✅ ${r.domain}` : `⚠️ ${r.domain}`;
    info.appendChild(domainEl);

    const detailEl = document.createElement("div");
    detailEl.className = "detail";
    if (r.hasCookie) {
      detailEl.textContent = `Don't track is ON · ${BLOGGER_COOKIE_NAME}=${r.cookie.value} · ${formatExpiry(r.cookie)}`;
    } else if (r.cookie) {
      detailEl.textContent = `Unexpected ${BLOGGER_COOKIE_NAME}=${r.cookie.value} (expected ${BLOGGER_COOKIE_VALUE})`;
    } else {
      detailEl.textContent = "Don't track my views is OFF";
    }
    info.appendChild(detailEl);

    row.appendChild(info);

    if (!r.hasCookie) {
      const btn = document.createElement("button");
      btn.textContent = "Set";
      btn.addEventListener("click", () => applyCookie([r.domain], btn));
      row.appendChild(btn);
    }

    container.appendChild(row);
  });

  const missing = results.filter(r => !r.hasCookie).map(r => r.domain);
  if (missing.length > 1) {
    const setAllBtn = document.createElement("button");
    setAllBtn.textContent = `Set All Missing (${missing.length})`;
    setAllBtn.addEventListener("click", () => applyCookie(missing, setAllBtn));
    actions.appendChild(setAllBtn);
  }
}

document.addEventListener("DOMContentLoaded", renderPopup);
