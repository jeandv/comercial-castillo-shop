const FORBIDDEN_TAGS = /<\/?(script|iframe|object|embed|form|input|button|style|link|meta)[^>]*>/gi;
const EVENT_ATTRIBUTES = /\s+on[a-z]+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi;
const DANGEROUS_URLS = /\s+(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi;
const DANGEROUS_DATA_URLS = /\s+(href|src)\s*=\s*(['"])\s*data:(?!image\/(?:png|jpeg|jpg|gif|webp);base64,)[\s\S]*?\2/gi;

export const sanitizeRichTextHtml = (html: string) => {
  return html
    .replace(FORBIDDEN_TAGS, "")
    .replace(EVENT_ATTRIBUTES, "")
    .replace(DANGEROUS_URLS, "")
    .replace(DANGEROUS_DATA_URLS, "");
};

