import crypto from "node:crypto";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname);
const PORT = Number(process.env.PORT || 3000);

const SESSION_COOKIE_NAME = "ild_portal_session";
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const ROLE_C_PROTECTED_ROUTES = new Set(["backlog", "ingest"]);
const ALLOWED_CREMA_ROUTES = new Set(["health", "chat", "ask", "backlog", "ingest"]);

const PORTAL_USERS = {
  "ILD-001": { id: "ILD-001", username: "anh.a", role: "EMPLOYEE_FACTORY" },
  "ILD-002": { id: "ILD-002", username: "chi.b", role: "HR_HANDLER" },
  "ILD-003": { id: "ILD-003", username: "chi.c", role: "HR_MANAGER" },
  "ILD-004": { id: "ILD-004", username: "anh.d", role: "GENERAL_DIRECTOR" },
  "ILD-005": { id: "ILD-005", username: "linh.pn", role: "DIGITAL_ADMIN" },
  "ILD-006": { id: "ILD-006", username: "hoang.nm", role: "DEPT_MANAGER" },
  "ILD-007": { id: "ILD-007", username: "minh.lh", role: "ENGINEER" },
  "ILD-008": { id: "ILD-008", username: "it.nm", role: "SUPER_ADMIN" },
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

let ephemeralDevSecret = "";

function readEnv(name, fallback = "") {
  const v = process.env[name];
  return v && String(v).trim() !== "" ? String(v).trim() : fallback;
}

function getSigningSecret() {
  const explicit = readEnv("PORTAL_SESSION_SECRET");
  if (explicit) return explicit;
  const hrKey = readEnv("CREMA_HR_API_KEY") || readEnv("HR_API_KEY");
  if (hrKey) {
    return crypto.createHash("sha256").update(`ild-portal-hmac:${hrKey}`).digest("hex");
  }
  if (!ephemeralDevSecret) {
    ephemeralDevSecret = crypto.randomBytes(32).toString("hex");
  }
  return ephemeralDevSecret;
}

function resolvePortalUser(identifier) {
  const raw = String(identifier || "").trim();
  if (!raw) return null;
  if (PORTAL_USERS[raw]) return PORTAL_USERS[raw];
  const lower = raw.toLowerCase();
  return Object.values(PORTAL_USERS).find((u) => u.username.toLowerCase() === lower) || null;
}

function signSessionToken(user) {
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const bodyB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sigB64 = crypto
    .createHmac("sha256", getSigningSecret())
    .update(bodyB64)
    .digest("base64url");
  return { token: `${bodyB64}.${sigB64}`, payload };
}

function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [bodyB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(bodyB64)
    .digest("base64url");
  const a = Buffer.from(sigB64, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(bodyB64, "base64url").toString("utf8"));
    if (!parsed || typeof parsed.exp !== "number" || parsed.exp * 1000 <= Date.now()) {
      return null;
    }
    if (!parsed.userId || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookieHeader(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) continue;
    const name = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (name) {
      try {
        out[name] = decodeURIComponent(val);
      } catch {
        out[name] = val;
      }
    }
  }
  return out;
}

function getSessionFromNodeReq(req) {
  const cookies = parseCookieHeader(req.headers.cookie || "");
  return verifySessionToken(cookies[SESSION_COOKIE_NAME] || "");
}

function buildSessionCookieHeader(token, isHttps, maxAge = SESSION_TTL_SECONDS) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

function isHttpsRequest(req) {
  const proto = String(req.headers["x-forwarded-proto"] || "").toLowerCase();
  return proto.split(",")[0].trim() === "https";
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

async function readBodyBuffer(req, maxBytes = 5 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handlePortalAuth(req, res, pathname) {
  const subPath = pathname.replace(/^\/api\/portal-auth\/?/, "").replace(/\/+$/, "");
  const method = (req.method || "GET").toUpperCase();
  const isHttps = isHttpsRequest(req);

  if (method === "GET" && (subPath === "session" || subPath === "")) {
    const session = getSessionFromNodeReq(req);
    if (!session) {
      return sendJson(res, 200, { authenticated: false, userId: null, role: null, isHrManager: false });
    }
    return sendJson(res, 200, {
      authenticated: true,
      userId: session.userId,
      username: session.username,
      role: session.role,
      isHrManager: session.role === "HR_MANAGER",
    });
  }

  if (method === "DELETE" || (method === "POST" && subPath === "logout")) {
    return sendJson(
      res,
      200,
      { authenticated: false, userId: null, role: null, isHrManager: false },
      { "Set-Cookie": buildSessionCookieHeader("", isHttps, 0) }
    );
  }

  if (method === "POST" && (subPath === "session" || subPath === "login" || subPath === "")) {
    let body = {};
    try {
      const buf = await readBodyBuffer(req, 64 * 1024);
      body = buf.length ? JSON.parse(buf.toString("utf8")) : {};
    } catch {
      return sendJson(res, 400, { error: "Dữ liệu đăng nhập không hợp lệ." });
    }

    const user = resolvePortalUser(body.userId || body.username);
    if (!user) {
      return sendJson(res, 401, { error: "Tài khoản không tồn tại trong danh sách nội bộ." });
    }

    const hrPassword = readEnv("PORTAL_HR_PASSWORD");
    if (user.role === "HR_MANAGER" && hrPassword) {
      const provided = String(body.password || "");
      if (provided !== hrPassword) {
        return sendJson(res, 401, { error: "Mật khẩu xác thực Trưởng phòng Nhân sự (Role C) chưa đúng." });
      }
    }

    const { token, payload } = signSessionToken(user);
    return sendJson(
      res,
      200,
      {
        authenticated: true,
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
        isHrManager: payload.role === "HR_MANAGER",
      },
      { "Set-Cookie": buildSessionCookieHeader(token, isHttps) }
    );
  }

  return sendJson(res, 405, { error: "Method not allowed" });
}

async function handleCremaProxy(req, res, urlObj) {
  const subPath = urlObj.pathname.replace(/^\/api\/crema\/?/, "").replace(/\/+$/, "");
  if (!ALLOWED_CREMA_ROUTES.has(subPath)) {
    return sendJson(res, 404, { detail: "Đường dẫn API Crema không hợp lệ." });
  }

  const backendBase = readEnv("CREMA_BACKEND_URL", "https://crema-rag-api.onrender.com").replace(/\/+$/, "");
  const targetUrl = `${backendBase}/v1/${subPath}${urlObj.search}`;
  const forwardHeaders = new Headers();

  if (req.headers["content-type"]) {
    forwardHeaders.set("content-type", String(req.headers["content-type"]));
  }
  const fwdFor = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";
  if (fwdFor) {
    forwardHeaders.set("x-forwarded-for", fwdFor);
  }

  if (ROLE_C_PROTECTED_ROUTES.has(subPath)) {
    const session = getSessionFromNodeReq(req);
    if (!session) {
      return sendJson(res, 401, {
        detail: "Phiên đăng nhập chưa hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại bằng tài khoản Trưởng phòng Nhân sự (Chị C).",
      });
    }
    if (session.role !== "HR_MANAGER") {
      return sendJson(res, 403, {
        detail: "Chỉ Trưởng phòng Nhân sự (Role C · Chị C) mới có quyền nạp tài liệu và xem FAQ Backlog.",
      });
    }
    const hrApiKey = readEnv("CREMA_HR_API_KEY") || readEnv("HR_API_KEY") || readEnv("ADMIN_API_KEY");
    if (!hrApiKey) {
      return sendJson(res, 503, { detail: "Máy chủ cổng thông tin chưa cấu hình CREMA_HR_API_KEY." });
    }
    forwardHeaders.set("x-api-key", hrApiKey);
  }

  const method = (req.method || "GET").toUpperCase();
  const fetchOpts = {
    method,
    headers: forwardHeaders,
    signal: AbortSignal.timeout(55000),
  };

  if (method !== "GET" && method !== "HEAD") {
    try {
      fetchOpts.body = await readBodyBuffer(req, 10 * 1024 * 1024);
    } catch {
      return sendJson(res, 413, { detail: "Tệp gửi lên vượt quá giới hạn cho phép." });
    }
  }

  try {
    const upstream = await fetch(targetUrl, fetchOpts);
    const bodyBuf = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(upstream.status, {
      "Content-Type": upstream.headers.get("content-type") || "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(bodyBuf);
  } catch (err) {
    const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
    return sendJson(res, isTimeout ? 504 : 503, {
      detail: isTimeout
        ? "Máy chủ Crema AI phản hồi quá thời gian chờ (có thể đang khởi động lại). Vui lòng thử lại sau giây lát."
        : "Không thể kết nối tới máy chủ Crema AI (CREMA_BACKEND_URL hiện đang ngoại tuyến).",
    });
  }
}

async function serveStatic(req, res, pathname) {
  let relPath = pathname;
  if (relPath === "/ild-code/index.demo.html") {
    relPath = "/index.html";
  } else if (relPath.startsWith("/ild-code/")) {
    relPath = relPath.slice("/ild-code".length);
  }
  if (relPath === "/" || relPath === "") {
    relPath = "/index.html";
  }

  let decoded;
  try {
    decoded = decodeURIComponent(relPath);
  } catch {
    res.writeHead(400);
    return res.end("Bad request");
  }

  // Block hidden files, server config, and raw source folder access
  const segments = decoded.split("/").filter(Boolean);
  if (
    segments.some((s) => s.startsWith(".") || s === "node_modules") ||
    segments[0] === "server.mjs" ||
    segments[0] === "package.json" ||
    segments[0] === "package-lock.json" ||
    segments[0] === "railway.json" ||
    segments[0] === "build.py"
  ) {
    res.writeHead(404);
    return res.end("Not found");
  }

  let filePath = path.resolve(ROOT_DIR, "." + decoded);
  if (filePath !== ROOT_DIR && !filePath.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  try {
    let st = await fs.stat(filePath);
    if (st.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      st = await fs.stat(filePath);
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_TYPES[ext] || "application/octet-stream";
    const isHtml = ext === ".html";
    res.writeHead(200, {
      "Content-Type": mime,
      "Content-Length": st.size,
      "Cache-Control": isHtml ? "no-store" : "public, max-age=300",
    });
    if ((req.method || "GET").toUpperCase() === "HEAD") {
      return res.end();
    }
    const content = await fs.readFile(filePath);
    return res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const p = urlObj.pathname;

    if (p === "/healthz") {
      return sendJson(res, 200, { ok: true, service: "ild-together-portal" });
    }
    if (p === "/api/portal-auth" || p.startsWith("/api/portal-auth/")) {
      return await handlePortalAuth(req, res, p);
    }
    if (p === "/api/crema" || p.startsWith("/api/crema/")) {
      return await handleCremaProxy(req, res, urlObj);
    }
    return await serveStatic(req, res, p);
  } catch {
    if (!res.headersSent) {
      return sendJson(res, 500, { error: "Internal server error" });
    }
    res.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`iLD Together Portal listening on http://0.0.0.0:${PORT}`);
});
