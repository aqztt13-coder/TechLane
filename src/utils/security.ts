const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^0\.0\.0\.0$/,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^::1$/,
  /^\[::1\]$/,
  /^fc00:/i,
  /^fd[0-9a-f]{2}:/i,
  /^fe80:/i,
  /\.local$/i,
  /\.internal$/i,
];

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|webp|svg\+xml);base64,([A-Za-z0-9+/]+={0,2})$/i;

const SAFE_LOCAL_ASSET_REGEX =
  /^\/(?:src\/assets\/images\/|icon(?:-\d+)?\.svg$|pwa-(?:192x192|512x512|maskable-512x512)\.png$|apple-touch-icon\.png$)[a-zA-Z0-9_./-]*$/;

export const SAFE_EXTERNAL_LINK_PROPS = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;

function decodeBase64Safely(base64: string): string {
  try {
    if (typeof atob === 'function') {
      return atob(base64);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(base64, 'base64').toString('utf8');
    }
  } catch {
    return '';
  }
  return '';
}

function isSafeSvgPayload(base64: string): boolean {
  const decoded = decodeBase64Safely(base64);
  if (!decoded) return false;
  const lower = decoded.toLowerCase();
  if (!lower.includes('<svg')) return false;
  if (
    /<script\b/i.test(decoded) ||
    /<foreignobject\b/i.test(decoded) ||
    /<iframe\b/i.test(decoded) ||
    /\bon[a-z]+\s*=/i.test(decoded) ||
    /(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i.test(decoded)
  ) {
    return false;
  }
  return true;
}

/**
 * Strips script/style blocks, HTML tags, inline DOM event handlers, and
 * dangerous pseudo-protocol strings without trimming spaces mid-typing.
 */
export function stripDangerousMarkup(raw: string): string {
  if (typeof raw !== 'string') return '';

  let cleaned = raw.replace(/\u0000/g, '');
  // Remove complete <script>/<style> blocks first
  cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  // Strip well-formed HTML tags and unclosed opening tags like <img src=x
  cleaned = cleaned.replace(/<\/?[a-zA-Z!/?][^>]*>?/g, '');
  // Strip dangling angle brackets that could form partial markup
  cleaned = cleaned.replace(/[<>]/g, '');
  // Strip event handler attributes (onerror=, onload=, onclick=, etc.)
  cleaned = cleaned.replace(/\bon[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s]*)/gi, '');
  cleaned = cleaned.replace(/\bon[a-z]+\s*=/gi, '');
  // Strip dangerous script/data URI schemes
  cleaned = cleaned.replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '');

  return cleaned;
}

export function sanitizeTextLive(input: string, maxLength = 240): string {
  return stripDangerousMarkup(input).slice(0, maxLength);
}

export function sanitizeText(input: string, maxLength = 240): string {
  return stripDangerousMarkup(input).replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function sanitizeSearchQuery(input: string): string {
  return sanitizeTextLive(input, 120);
}

export function sanitizePromoCodeInput(input: string): string {
  const stripped = stripDangerousMarkup(input).toUpperCase();
  return stripped.replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
}

export function isPrivateOrReservedHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized) return true;
  return PRIVATE_HOST_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Strict validator for user/admin-entered image URLs.
 * Allows ONLY:
 * - Public https:// URLs (blocks http://, javascript:, data:text/html, and private/SSRF hosts)
 * - Valid data:image/(png|jpeg|webp|svg+xml);base64,<payload> strings
 */
export function validateAdminImageUrl(url?: string): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  // Check strict data:image/*;base64,... allowlist
  if (trimmed.toLowerCase().startsWith('data:')) {
    const match = trimmed.match(SAFE_DATA_IMAGE_REGEX);
    if (!match) return undefined;
    const [, mimeSubtype, base64Payload] = match;
    if (base64Payload.length > 700_000) return undefined;
    if (mimeSubtype.toLowerCase() === 'svg+xml' && !isSafeSvgPayload(base64Payload)) {
      return undefined;
    }
    return trimmed;
  }

  // Require strict https:// URL and reject private/loopback SSRF destinations
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return undefined;
    }
    if (parsed.username || parsed.password) {
      return undefined;
    }
    if (isPrivateOrReservedHostname(parsed.hostname)) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Validates product image sources at storage/render boundaries.
 * Allows everything permitted by validateAdminImageUrl plus canonical
 * local static bundle asset paths (no directory traversal or protocol-relative URLs).
 */
export function sanitizeImageUrl(url?: string): string | undefined {
  const adminValidated = validateAdminImageUrl(url);
  if (adminValidated) return adminValidated;

  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('//') || trimmed.includes('..')) {
    return undefined;
  }

  if (SAFE_LOCAL_ASSET_REGEX.test(trimmed)) {
    return trimmed;
  }

  return undefined;
}

/**
 * Validates external navigation links to allow only public https:// URLs.
 */
export function sanitizeExternalUrl(url?: string): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return undefined;
    if (isPrivateOrReservedHostname(parsed.hostname)) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

const IRAQI_MOBILE_REGEX = /^07[5789]\d{8}$/;

/**
 * Converts Eastern Arabic (٠-٩) and Persian (۰-۹) numerals to ASCII digits,
 * strips markup/spaces/dashes, and keeps up to 11 digits.
 */
export function normalizeIraqiPhone(raw: string): string {
  if (typeof raw !== 'string') return '';
  const converted = stripDangerousMarkup(raw)
    .replace(/[٠-٩]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0));
  return converted.replace(/\D/g, '').slice(0, 11);
}

/**
 * Validates that a phone number is an 11-digit Iraqi mobile number
 * starting with 077, 078, 075, or 079.
 */
export function validateIraqiPhone(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = normalizeIraqiPhone(raw);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'يرجى إدخال رقم الهاتف العراقي.',
    };
  }
  if (!IRAQI_MOBILE_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'يجب أن يتكون رقم الهاتف العراقي من 11 رقماً ويبدأ بـ 077 أو 078 أو 075 أو 079.',
    };
  }
  return {
    valid: true,
    normalized,
  };
}
