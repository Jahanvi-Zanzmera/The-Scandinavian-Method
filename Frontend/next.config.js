const isDevelopment = process.env.NODE_ENV === "development"

const API_ORIGIN = new URL(process.env.NEXT_PUBLIC_SERVER || "http://localhost:8000").origin
/** Hosts that serve uploaded images and videos, separated by commas. */
const MEDIA_HOSTS = (process.env.MEDIA_HOSTS || "frisktliv-staging.s3.amazonaws.com").split(",").map((host) => host.trim())
const MEDIA_SOURCES = MEDIA_HOSTS.map((host) => `https://${host}`).join(" ")

const CONTENT_SECURITY_POLICY = {
  "default-src": "'self'",
  "base-uri": "'self'",
  "object-src": "'none'",
  "frame-ancestors": "'none'",
  "form-action": "'self'",
  // Next.js adds inline scripts to static pages, which cannot carry a nonce
  "script-src": `'self' 'unsafe-inline' https://js.stripe.com${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src": "'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src": "'self' data: https://fonts.gstatic.com",
  // Editors can place images from any site in the information pages
  "img-src": "'self' data: blob: https:",
  "media-src": `'self' blob: ${MEDIA_SOURCES}`,
  "frame-src": "https://js.stripe.com https://hooks.stripe.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
  "connect-src": `'self' ${API_ORIGIN} https://api.stripe.com${isDevelopment ? " ws:" : ""}`
}

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: Object.entries(CONTENT_SECURITY_POLICY).map((entry) => entry.join(" ")).join("; ") },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  // Links in emails carry tokens, which must not reach other sites
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
]

/** @type {import("next").NextConfig} */
module.exports = {
  images: {
    remotePatterns: MEDIA_HOSTS.map((hostname) => ({ protocol: "https", hostname }))
  },
  poweredByHeader: false,
  reactStrictMode: false,
  headers: async () => [{ source: "/:path*", headers: SECURITY_HEADERS }],
  webpack(config) {
    config.module.rules.push({ test: /\.svg$/, use: ["@svgr/webpack"] })
    return config
  }
}
