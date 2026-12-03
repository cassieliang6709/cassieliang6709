const DEFAULT_PROFILE_URL = "https://github.com/cassieliang6709";
const VIEWS_KEY = "counter:views";
const LIKES_KEY = "counter:likes";
const LIKE_TTL_SECONDS = 86400;

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|slackbot|whatsapp|telegrambot|discordbot|headless/i;

const THEMES = {
  light: {
    bg: "#ffffff",
    border: "#d0d7de",
    label: "#57606a",
    value: "#1f2328",
    divider: "#d8dee4",
    eye: "#57606a",
    heart: "#cf222e",
  },
  dark: {
    bg: "#161b22",
    border: "#30363d",
    label: "#8b949e",
    value: "#e6edf3",
    divider: "#30363d",
    eye: "#8b949e",
    heart: "#f85149",
  },
};

function noCacheHeaders(contentType, etag) {
  return {
    "content-type": contentType,
    "cache-control": "no-cache, no-store, must-revalidate, max-age=0",
    pragma: "no-cache",
    expires: "0",
    etag,
  };
}

function escapeXml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatCount(count) {
  return Number(count).toLocaleString("en-US");
}

function resolveTheme(url) {
  const param = url.searchParams.get("theme");
  if (param === "dark") {
    return THEMES.dark;
  }
  return THEMES.light;
}

async function readCounter(kv, key) {
  const raw = await kv.get(key);
  const parsed = Number.parseInt(raw ?? "0", 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
}

async function safeWriteCounter(kv, key, value) {
  try {
    await kv.put(key, String(value));
    return true;
  } catch {
    // Keep serving valid badges if KV free-tier write quota is temporarily reached.
    return false;
  }
}

async function hashClientKey(ip, dateStr) {
  const payload = new TextEncoder().encode(`${dateStr}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", payload);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function renderBadgeSvg({ kind, label, count, theme }) {
  const valueText = formatCount(count);
  const labelText = escapeXml(label);
  const safeValue = escapeXml(valueText);

  const iconWidth = 14;
  const labelWidth = Math.ceil(label.length * 6.5);
  const valueWidth = Math.max(18, Math.ceil(valueText.length * 6.8));

  const leftPad = 9;
  const iconGap = 5;
  const dividerGap = 8;
  const rightPad = 9;

  const labelX = leftPad + iconWidth + iconGap;
  const dividerX = labelX + labelWidth + dividerGap;
  const valueX = dividerX + dividerGap;
  const totalWidth = valueX + valueWidth + rightPad;
  const height = 24;

  const iconPath =
    kind === "likes"
      ? `<path d="M6 10.6 5.2 9.9C2.5 7.5 1 6.1 1 4.3 1 2.9 2.1 1.8 3.5 1.8c.9 0 1.8.4 2.5 1.2.7-.8 1.6-1.2 2.5-1.2 1.4 0 2.5 1.1 2.5 2.5 0 1.8-1.5 3.2-4.2 5.6L6 10.6z" fill="${theme.heart}"/>`
      : `<path d="M6 2.5C3.1 2.5 1 5.8 1 6s2.1 3.5 5 3.5S11 6.2 11 6 8.9 2.5 6 2.5zm0 5.4a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8z" fill="none" stroke="${theme.eye}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="6" cy="6" r="1" fill="${theme.eye}"/>`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${height}" viewBox="0 0 ${totalWidth} ${height}" role="img" aria-label="${labelText}: ${safeValue}">`,
    `<title>${labelText}: ${safeValue}</title>`,
    `<rect x="0.5" y="0.5" width="${totalWidth - 1}" height="${height - 1}" rx="6" fill="${theme.bg}" stroke="${theme.border}"/>`,
    `<g transform="translate(${leftPad}, 6)">${iconPath}</g>`,
    `<text x="${labelX}" y="15.5" fill="${theme.label}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="11.5" font-weight="500">${labelText}</text>`,
    `<line x1="${dividerX}" y1="5" x2="${dividerX}" y2="${height - 5}" stroke="${theme.divider}" stroke-width="1"/>`,
    `<text x="${valueX}" y="15.5" fill="${theme.value}" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" font-size="11.5" font-weight="600">${safeValue}</text>`,
    `</svg>`,
  ].join("");
}

function renderLikeHtml({ count, alreadyLiked, profileUrl }) {
  const safeUrl = escapeXml(profileUrl);
  const formatted = formatCount(count);
  const heading = alreadyLiked
    ? `Already liked today · #${formatted}`
    : `Thanks for the like · #${formatted}`;
  const note = "Returning to @cassieliang6709 on GitHub...";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="1;url=${safeUrl}">
<title>${heading}</title>
<style>
  :root { color-scheme: light dark; }
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    background: Canvas;
    color: CanvasText;
  }
  .card {
    padding: 20px 26px;
    border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
    border-radius: 10px;
    text-align: center;
  }
  .title { font-size: 16px; font-weight: 600; margin: 0 0 6px; }
  .heart { color: #cf222e; }
  .sub { font-size: 13px; opacity: 0.72; margin: 0 0 12px; }
  a { font-size: 13px; color: inherit; }
</style>
</head>
<body>
  <div class="card">
    <p class="title"><span class="heart">&#9829;</span> ${heading}</p>
    <p class="sub">${note}</p>
    <a href="${safeUrl}">Return now</a>
  </div>
</body>
</html>`;
}

export async function handleRequest(request, env, nowMs = Date.now()) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const kv = env.PROFILE_STATS;
  const profileUrl = env.PROFILE_URL || DEFAULT_PROFILE_URL;

  if (method !== "GET" && method !== "HEAD") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  if (url.pathname === "/views.svg") {
    let count = await readCounter(kv, VIEWS_KEY);
    const readonly = url.searchParams.get("readonly") === "1";
    if (method === "GET" && !readonly) {
      const next = count + 1;
      if (await safeWriteCounter(kv, VIEWS_KEY, next)) {
        count = next;
      }
    }
    const svg = renderBadgeSvg({
      kind: "views",
      label: "Views",
      count,
      theme: resolveTheme(url),
    });
    return new Response(method === "HEAD" ? null : svg, {
      status: 200,
      headers: noCacheHeaders("image/svg+xml; charset=utf-8", `"views-${count}-${nowMs}"`),
    });
  }

  if (url.pathname === "/likes.svg") {
    const count = await readCounter(kv, LIKES_KEY);
    const svg = renderBadgeSvg({
      kind: "likes",
      label: "Like",
      count,
      theme: resolveTheme(url),
    });
    return new Response(method === "HEAD" ? null : svg, {
      status: 200,
      headers: noCacheHeaders("image/svg+xml; charset=utf-8", `"likes-${count}-${nowMs}"`),
    });
  }

  if (url.pathname === "/like") {
    let count = await readCounter(kv, LIKES_KEY);
    let alreadyLiked = false;

    const ua = request.headers.get("user-agent") || "";
    const isBot = BOT_UA_PATTERN.test(ua);

    if (method === "GET" && !isBot) {
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      const dateStr = new Date(nowMs).toISOString().slice(0, 10);
      const clientHash = await hashClientKey(ip, dateStr);
      const dedupKey = `liked:${dateStr}:${clientHash}`;
      const existing = await kv.get(dedupKey);

      if (existing) {
        alreadyLiked = true;
      } else {
        const next = count + 1;
        if (await safeWriteCounter(kv, LIKES_KEY, next)) {
          count = next;
          try {
            await kv.put(dedupKey, "1", { expirationTtl: LIKE_TTL_SECONDS });
          } catch {
            // Non-fatal: count already incremented.
          }
        }
      }
    }

    const html = renderLikeHtml({ count, alreadyLiked, profileUrl });
    return new Response(method === "HEAD" ? null : html, {
      status: 200,
      headers: noCacheHeaders("text/html; charset=utf-8", `"like-${count}-${nowMs}"`),
    });
  }

  if (url.pathname === "/stats") {
    const [views, likes] = await Promise.all([
      readCounter(kv, VIEWS_KEY),
      readCounter(kv, LIKES_KEY),
    ]);
    const body = JSON.stringify({ views, likes });
    return new Response(method === "HEAD" ? null : body, {
      status: 200,
      headers: noCacheHeaders("application/json; charset=utf-8", `"stats-${views}-${likes}-${nowMs}"`),
    });
  }

  return new Response("Not Found", { status: 404 });
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
};
