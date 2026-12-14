/* ============================================================
 * cozy新标签页 — 纯逻辑模块
 * URL / 域名判定与语言归一化，不依赖 DOM，便于 Node 测试。
 * 浏览器中挂到 globalThis.CozyCore；Node 中通过 module.exports 引入。
 * ============================================================ */

(function (global) {
  'use strict';

  const SUPPORTED_LANGS = ['auto', 'zh-CN', 'zh-TW', 'en', 'ja'];

  /* 将 BCP-47 / Chrome UI 语言码归一到支持的语言；未支持语言回退英文 */
  function resolveLang(code) {
    const s = String(code || '').toLowerCase().replace(/_/g, '-');
    if (!s) return 'en';
    if (s.indexOf('zh') === 0) {
      return /^zh-(tw|hk|mo)/.test(s) ? 'zh-TW' : 'zh-CN';
    }
    if (s.indexOf('en') === 0) return 'en';
    if (s.indexOf('ja') === 0) return 'ja';
    return 'en';
  }

  /* 常见源码 / 文档 / 媒体扩展名：形如 a.b 的技术词应作为搜索词，而非域名 */
  const NON_DOMAIN_TLDS = new Set([
    'js','jsx','mjs','cjs','ts','tsx','py','pyc','rb','php','java','c','h','cpp','hpp','cs','go','rs','swift','kt','lua','dart','sh','bash','zsh','ps1','bat','cmd','sql','r',
    'md','markdown','txt','rst','html','htm','css','scss','sass','less','json','jsonc','yaml','yml','toml','ini','cfg','conf','xml','csv','tsv','log',
    'png','jpg','jpeg','gif','svg','webp','bmp','ico','pdf','doc','docx','xls','xlsx','ppt','pptx','zip','rar','7z','tar','gz','exe','msi','dmg','apk',
    'mp3','mp4','avi','mov','mkv','wav','flac'
  ]);

  function looksLikeDomain(text) {
    // 整体形态：label.label[.label...]，每段仅字母数字与连字符，且不以连字符开头/结尾
    const m = text.match(/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+)(?::\d+)?(?:\/|$|\?|#)/i);
    if (!m) return false;
    const labels = m[1].toLowerCase().split('.');
    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,24}$/.test(tld)) return false;
    if (NON_DOMAIN_TLDS.has(tld)) return false;
    return true;
  }

  function isURL(text) {
    const t = text.trim();
    if (/^https?:\/\//i.test(t)) return t;
    if (/^localhost(:\d+)?(\/|$)/i.test(t)) return 'http://' + t;
    // IPv4 直接访问：须早于数字版本号判定
    if (/^(\d{1,3}\.){3}\d{1,3}(?::\d+)?(?:\/|$|\?|#)/.test(t)) return 'http://' + t;
    // 版本号 / 小数等数字开头：不作为域名
    if (/^\d+\.\d+/.test(t)) return null;
    return looksLikeDomain(t) ? 'https://' + t : null;
  }

  const core = { SUPPORTED_LANGS, resolveLang, looksLikeDomain, isURL };
  global.CozyCore = core;
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
})(typeof globalThis !== 'undefined' ? globalThis : this);
