/**
 * learntree · 界面语言（中文 / English）
 * 默认中文；切换后写入 localStorage，下次打开保持。纯函数 + 极小的 DOM 应用函数。
 */

const STORAGE_KEY = "learntree.lang";
const SUPPORTED = Object.freeze(["zh", "en"]);

function normalize(value) {
  return value === "en" ? "en" : "zh";
}

function readInitialLanguage() {
  try {
    const query = new URLSearchParams(globalThis.location?.search ?? "").get("lang");
    if (SUPPORTED.includes(query)) return query;
    const stored = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(stored)) return stored;
  } catch {
    // file:// 或隐私模式下 localStorage 可能不可用：退回默认中文即可。
  }
  return "zh";
}

let current = readInitialLanguage();

export function getLanguage() {
  return current;
}

export function languageTag(lang = current) {
  return lang === "en" ? "en" : "zh-CN";
}

/** 按界面语言二选一：t(中文, English)。 */
export function t(zh, en) {
  return current === "en" ? en : zh;
}

/** 把静态 DOM 上的 data-zh / data-en（及 placeholder/title/aria-label）刷成当前语言。 */
export function applyDocumentLanguage(root = typeof document === "undefined" ? null : document) {
  if (!root) return;
  const lang = current;
  if (root.documentElement) {
    root.documentElement.lang = languageTag(lang);
    const title = root.querySelector("title[data-zh]");
    if (title) title.textContent = lang === "en" ? title.dataset.en : title.dataset.zh;
  }
  for (const element of root.querySelectorAll("[data-zh]")) {
    if (element.tagName === "TITLE") continue;
    element.textContent = lang === "en" ? element.dataset.en : element.dataset.zh;
  }
  for (const element of root.querySelectorAll("[data-zh-placeholder]")) {
    element.setAttribute("placeholder", lang === "en" ? element.dataset.enPlaceholder : element.dataset.zhPlaceholder);
  }
  for (const element of root.querySelectorAll("[data-zh-title]")) {
    element.setAttribute("title", lang === "en" ? element.dataset.enTitle : element.dataset.zhTitle);
  }
  for (const element of root.querySelectorAll("[data-zh-aria-label]")) {
    element.setAttribute(
      "aria-label",
      lang === "en" ? element.dataset.enAriaLabel : element.dataset.zhAriaLabel,
    );
  }
  for (const block of root.querySelectorAll("[data-lang-block]")) {
    block.hidden = block.dataset.langBlock !== lang;
  }
}

export function setLanguage(lang, { persist = true } = {}) {
  current = normalize(lang);
  if (persist) {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, current);
    } catch {
      // 存不了就只在本次会话生效。
    }
  }
  applyDocumentLanguage();
  return current;
}

export function toggleLanguage() {
  return setLanguage(current === "en" ? "zh" : "en");
}

export function initI18n() {
  applyDocumentLanguage();
  return current;
}

/** 测试用：只看不写存储，避免测试之间互相污染。 */
export function setLanguageForTests(lang) {
  current = normalize(lang);
  return current;
}
