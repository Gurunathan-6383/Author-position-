// CORS origin parsing and validation.
//
// Allowed origins are explicit, exact origins (never a wildcard). The list is
// built from the comma-separated CORS_ORIGIN environment variable plus the
// known production frontend domains and the local development origins.

// Local Vite/dev origins. Kept for local development in every environment.
const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

// Production frontend domains served by Vercel.
const PRODUCTION_FRONTEND_ORIGINS = [
  'https://author-position.vercel.app',
  'https://author-position-e6zudwwmo-gurunathan-6383s-projects.vercel.app',
];

// Canonicalize a single origin. Returns null for empty values, wildcards,
// malformed URLs or non-http(s) schemes. `new URL().origin` lowercases the
// host, drops default ports and any trailing slash/path.
function normalizeOrigin(value) {
  const candidate = String(value ?? '').trim();
  if (!candidate || candidate === '*') return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin;
  } catch (error) {
    return null;
  }
}

// Parse the CORS_ORIGIN environment variable ("a, b ,c" -> ["https://a", ...]).
function parseOriginList(value) {
  return String(value ?? '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
}

// Build the final allowed-origin list without duplicates.
function buildAllowedOrigins(configured) {
  const combined = [
    ...parseOriginList(configured),
    ...PRODUCTION_FRONTEND_ORIGINS.map(normalizeOrigin),
    ...DEV_ORIGINS.map(normalizeOrigin),
  ].filter(Boolean);

  return Array.from(new Set(combined));
}

module.exports = {
  DEV_ORIGINS,
  PRODUCTION_FRONTEND_ORIGINS,
  normalizeOrigin,
  parseOriginList,
  buildAllowedOrigins,
};
