const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const ROOT_DIR = path.join(__dirname, "www.kentaksales.com");
const PORT = Number(process.env.PORT) || 8080;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function safeResolve(urlPath) {
  try {
    const decoded = decodeURIComponent(urlPath);
    const trimmed = decoded.replace(/^\/+/, "");
    const resolved = path.resolve(ROOT_DIR, trimmed);
    const relative = path.relative(ROOT_DIR, resolved);

    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      return null;
    }

    return resolved;
  } catch {
    return null;
  }
}

function getContentType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function sendFile(res, filePath) {
  const contentType = getContentType(filePath);
  const isHtml = path.extname(filePath).toLowerCase() === ".html";

  res.writeHead(200, {
    "Content-Type": contentType,
    "Cache-Control": isHtml ? "no-cache" : "public, max-age=31536000, immutable",
  });

  fs.createReadStream(filePath)
    .on("error", () => {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      }
      res.end("Internal Server Error");
    })
    .pipe(res);
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  let filePath = safeResolve(requestUrl.pathname);

  if (!filePath) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request");
    return;
  }

  try {
    const stats = fs.existsSync(filePath) ? fs.statSync(filePath) : null;

    if (stats && stats.isDirectory()) {
      const indexPath = path.join(filePath, "index.html");
      if (fs.existsSync(indexPath)) {
        sendFile(res, indexPath);
        return;
      }
    }

    if (stats && stats.isFile()) {
      sendFile(res, filePath);
      return;
    }

    const hasExtension = path.extname(requestUrl.pathname) !== "";
    if (!hasExtension) {
      filePath = path.join(ROOT_DIR, "index.html");
      if (fs.existsSync(filePath)) {
        sendFile(res, filePath);
        return;
      }
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (error) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Internal Server Error: ${error.message}`);
  }
});

server.listen(PORT, () => {
  console.log(`Serving ${ROOT_DIR} at http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  server.close(() => process.exit(0));
});
