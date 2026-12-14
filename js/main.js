/* ============================================================
 * cozy新标签页 — 核心逻辑
 * 设计原则：所有图标均为本地生成/内置文件，零外部网络请求
 * ============================================================ */

'use strict';

/* ---------- 多语言（i18n） ----------
 * 使用自建轻量字典，不引入 _locales / default_locale：
 * - manifest 与 zip 结构保持不变
 * - 支持运行时切换，且静态预览环境同样可用
 * - 不新增任何联网点（名言 API 仍是唯一联网点）
 */
const { SUPPORTED_LANGS, resolveLang, isURL } = CozyCore;

const I18N = {
  'zh-CN': {
    appName: 'cozy新标签页', settings: '设置', close: '关闭',
    changeQuote: '换一句名言', clickForQuote: '点击换一句',
    quoteDefault: '读万卷书，行万里路。', quoteDefaultFrom: '—— 董其昌',
    engineAlt: '引擎', searchPlaceholder: '输入关键词搜索，或粘贴网址直接访问',
    searchWith: '用 {name} 搜索，或粘贴网址直接访问',
    clear: '清空', search: '搜索',
    prevEngines: '上一组搜索引擎', nextEngines: '下一组搜索引擎',
    prevGroup: '上一组', nextGroup: '下一组', engines: '搜索引擎',
    bookmarks: '书签', filterBookmarks: '筛选书签', manageBookmarks: '管理书签',
    bookmarksEmptyHint: '该文件夹下暂无书签 · 点击右上角「管理书签」添加',
    defaultEngine: '默认搜索引擎', showBookmarks: '显示书签', bookmarkFolder: '书签文件夹',
    visibleEngines: '显示的搜索引擎',
    engineOptionsHint: '取消勾选的引擎会从搜索栏隐藏；数字键 1–9 切换前 9 个。',
    engineAtLeastOne: '至少保留一个搜索引擎。',
    onlineQuotes: '在线名言', onlineQuotesHint: '关闭后不再联网，仅使用内置语录。',
    shortcutsHint: '快捷键：/ 聚焦搜索框 · 1–9 切换搜索引擎 · Esc 清空或关闭设置',
    folderHint: '选择要在新标签页展示的书签文件夹（含子文件夹）。',
    allBookmarks: '全部书签', reset: '恢复默认', save: '保存',
    unnamed: '(未命名)', rootFolder: '(根目录)', noMatch: '没有匹配的书签',
    permErrorTitle: '书签权限未生效',
    permErrorBody: '请打开 <code>chrome://extensions</code> → 找到「cozy新标签页」→ 点击<strong>重新加载</strong>，<br>然后重新打开一个新标签页。',
    noChromeBookmarks: 'Chrome 中还没有任何书签 · 点击「管理书签」添加',
    language: '语言', followSystem: '跟随系统'
  },
  'zh-TW': {
    appName: 'cozy新標籤頁', settings: '設定', close: '關閉',
    changeQuote: '換一句名言', clickForQuote: '點擊換一句',
    quoteDefault: '讀萬卷書，行萬里路。', quoteDefaultFrom: '—— 董其昌',
    engineAlt: '引擎', searchPlaceholder: '輸入關鍵字搜尋，或貼上網址直接造訪',
    searchWith: '用 {name} 搜尋，或貼上網址直接造訪',
    clear: '清空', search: '搜尋',
    prevEngines: '上一組搜尋引擎', nextEngines: '下一組搜尋引擎',
    prevGroup: '上一組', nextGroup: '下一組', engines: '搜尋引擎',
    bookmarks: '書籤', filterBookmarks: '篩選書籤', manageBookmarks: '管理書籤',
    bookmarksEmptyHint: '該資料夾下暫無書籤 · 點擊右上角「管理書籤」新增',
    defaultEngine: '預設搜尋引擎', showBookmarks: '顯示書籤', bookmarkFolder: '書籤資料夾',
    visibleEngines: '顯示的搜尋引擎',
    engineOptionsHint: '取消勾選的搜尋引擎會從搜尋列隱藏；數字鍵 1–9 切換前 9 個。',
    engineAtLeastOne: '至少保留一個搜尋引擎。',
    onlineQuotes: '線上名言', onlineQuotesHint: '關閉後不再連網，僅使用內建語錄。',
    shortcutsHint: '快速鍵：/ 聚焦搜尋框 · 1–9 切換搜尋引擎 · Esc 清空或關閉設定',
    folderHint: '選擇要在新標籤頁顯示的書籤資料夾（含子資料夾）。',
    allBookmarks: '全部書籤', reset: '恢復預設', save: '儲存',
    unnamed: '(未命名)', rootFolder: '(根目錄)', noMatch: '沒有符合的書籤',
    permErrorTitle: '書籤權限未生效',
    permErrorBody: '請開啟 <code>chrome://extensions</code> → 找到「cozy新標籤頁」→ 點擊<strong>重新載入</strong>，<br>然後重新開啟一個新標籤頁。',
    noChromeBookmarks: 'Chrome 中還沒有任何書籤 · 點擊「管理書籤」新增',
    language: '語言', followSystem: '跟隨系統'
  },
  'en': {
    appName: 'cozy New Tab', settings: 'Settings', close: 'Close',
    changeQuote: 'Another quote', clickForQuote: 'Click for another',
    quoteDefault: 'The world is a book, and those who do not travel read only one page.', quoteDefaultFrom: '',
    engineAlt: 'Engine', searchPlaceholder: 'Search or paste a URL',
    searchWith: 'Search with {name} or paste a URL',
    clear: 'Clear', search: 'Search',
    prevEngines: 'Previous search engines', nextEngines: 'Next search engines',
    prevGroup: 'Previous', nextGroup: 'Next', engines: 'Search engines',
    bookmarks: 'Bookmarks', filterBookmarks: 'Filter bookmarks', manageBookmarks: 'Manage bookmarks',
    bookmarksEmptyHint: 'No bookmarks here · Click "Manage bookmarks" to add',
    defaultEngine: 'Default search engine', showBookmarks: 'Show bookmarks', bookmarkFolder: 'Bookmarks folder',
    visibleEngines: 'Visible search engines',
    engineOptionsHint: 'Unchecked engines are hidden from the search bar; keys 1–9 switch the first nine.',
    engineAtLeastOne: 'Keep at least one search engine.',
    onlineQuotes: 'Online quotes', onlineQuotesHint: 'When off, no network requests are made; built-in quotes are used.',
    shortcutsHint: 'Shortcuts: / focus search · 1–9 switch engine · Esc clear or close',
    folderHint: 'Choose which bookmarks folder to show (including subfolders).',
    allBookmarks: 'All bookmarks', reset: 'Reset to default', save: 'Save',
    unnamed: '(Untitled)', rootFolder: '(Root)', noMatch: 'No matching bookmarks',
    permErrorTitle: 'Bookmark permission inactive',
    permErrorBody: 'Open <code>chrome://extensions</code> → find "cozy New Tab" → click <strong>Reload</strong>,<br>then open a new tab again.',
    noChromeBookmarks: 'No bookmarks in Chrome yet · Click "Manage bookmarks" to add',
    language: 'Language', followSystem: 'Follow system'
  },
  'ja': {
    appName: 'cozy新しいタブ', settings: '設定', close: '閉じる',
    changeQuote: '別の名言', clickForQuote: 'クリックで変更',
    quoteDefault: '読万巻書、行万里路。', quoteDefaultFrom: '—— 董其昌',
    engineAlt: 'エンジン', searchPlaceholder: 'キーワード検索またはURL入力',
    searchWith: '{name} で検索、またはURLを入力',
    clear: 'クリア', search: '検索',
    prevEngines: '前の検索エンジン', nextEngines: '次の検索エンジン',
    prevGroup: '前へ', nextGroup: '次へ', engines: '検索エンジン',
    bookmarks: 'ブックマーク', filterBookmarks: 'ブックマークを絞り込む', manageBookmarks: 'ブックマーク管理',
    bookmarksEmptyHint: 'ブックマークがありません · 「ブックマーク管理」から追加',
    defaultEngine: '既定の検索エンジン', showBookmarks: 'ブックマークを表示', bookmarkFolder: 'ブックマークフォルダ',
    visibleEngines: '表示する検索エンジン',
    engineOptionsHint: 'チェックを外したエンジンは検索バーに表示されません。数字キー 1–9 で先頭 9 個を切り替えます。',
    engineAtLeastOne: '検索エンジンを 1 つ以上選んでください。',
    onlineQuotes: 'オンライン名言', onlineQuotesHint: 'オフにすると通信せず、内蔵の言葉のみ使用します。',
    shortcutsHint: 'ショートカット：/ で検索欄へ · 1–9 でエンジン切替 · Esc でクリア／閉じる',
    folderHint: '新規タブに表示するブックマークフォルダを選択（サブフォルダ含む）。',
    allBookmarks: 'すべてのブックマーク', reset: '既定値に戻す', save: '保存',
    unnamed: '(無題)', rootFolder: '(ルート)', noMatch: '一致するブックマークなし',
    permErrorTitle: 'ブックマーク権限が無効です',
    permErrorBody: '<code>chrome://extensions</code> を開き、「cozy新しいタブ」→ <strong>再読み込み</strong> をクリックし、<br>新しいタブを開き直してください。',
    noChromeBookmarks: 'Chrome にブックマークがありません · 「ブックマーク管理」から追加',
    language: '言語', followSystem: 'システムに従う'
  }
};

/* 优先取浏览器界面语言（比 navigator.language 更贴近用户设置） */
function detectUILang() {
  let raw = '';
  try {
    if (typeof chrome !== 'undefined' && chrome.i18n && chrome.i18n.getUILanguage) {
      raw = chrome.i18n.getUILanguage() || '';
    }
  } catch (e) {}
  if (!raw && typeof navigator !== 'undefined') {
    raw = navigator.language || (navigator.languages && navigator.languages[0]) || '';
  }
  return resolveLang(raw);
}

function currentLang(cfg) {
  const c = cfg || config;
  if (!c || !c.lang || c.lang === 'auto') return detectUILang();
  return SUPPORTED_LANGS.indexOf(c.lang) > 0 ? c.lang : detectUILang();
}

/* t(key) 取当前语言文案；t(key, vars) 支持 {name} 占位符替换 */
function t(key, vars, lang) {
  const dict = I18N[lang || currentLang()] || I18N['zh-CN'];
  let s = dict[key];
  if (s === undefined) s = I18N['zh-CN'][key];
  if (s === undefined) return key;
  if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
}

/* ---------- 内置搜索引擎（图标全部本地） ---------- */
const ENGINES = [
  { id: 'baidu',      name: '百度',        icon: 'icons/engines/baidu.svg',            url: 'https://www.baidu.com/s?wd=%s' },
  { id: 'google',     name: 'Google',      icon: 'icons/engines/google.svg',           url: 'https://www.google.com/search?q=%s' },
  { id: 'bing',       name: 'Bing',        icon: 'icons/engines/bing.svg',             url: 'https://www.bing.com/search?q=%s' },
  { id: 'duckduckgo', name: 'DuckDuckGo',  icon: 'icons/engines/duckduckgo.svg',       url: 'https://duckduckgo.com/?q=%s' },
  { id: 'sogou',      name: '搜狗',        icon: 'icons/engines/sogou.svg',            url: 'https://www.sogou.com/web?query=%s' },
  { id: 'so360',      name: '360搜索',     icon: 'icons/engines/so360.svg',            url: 'https://www.so.com/s?q=%s' },
  { id: 'yandex',     name: 'Yandex',      icon: 'icons/engines/yandex.svg',           url: 'https://yandex.com/search/?text=%s' },
  { id: 'yahoo',      name: 'Yahoo',       icon: 'icons/engines/yahoo.svg',            url: 'https://search.yahoo.com/search?p=%s' },
  { id: 'brave',      name: 'Brave',       icon: 'icons/engines/brave.svg',            url: 'https://search.brave.com/search?q=%s' },
  { id: 'bilibili',   name: '哔哩哔哩',    icon: 'icons/engines/bilibili.svg',         url: 'https://search.bilibili.com/all?keyword=%s' },
  // 学术检索
  { id: 'scholar-google', name: 'Google学术', icon: 'icons/engines/scholar-google.svg', url: 'https://scholar.google.com/scholar?q=%s' },
  { id: 'xueshu-baidu',   name: '百度学术',   icon: 'icons/engines/xueshu-baidu.svg',   url: 'https://xueshu.baidu.com/s?wd=%s' },
  { id: 'semantic-scholar', name: 'Semantic Scholar', icon: 'icons/engines/semantic-scholar.svg', url: 'https://www.semanticscholar.org/search?q=%s' },
  { id: 'arxiv',      name: 'arXiv',       icon: 'icons/engines/arxiv.svg',            url: 'https://arxiv.org/search/?query=%s&searchtype=all' },
  { id: 'cnki',       name: '知网',        icon: 'icons/engines/cnki.svg',             url: 'https://kns.cnki.net/kns8s/defaultresult/index?kw=%s' },
  { id: 'pubmed',     name: 'PubMed',      icon: 'icons/engines/pubmed.svg',           url: 'https://pubmed.ncbi.nlm.nih.gov/?term=%s' }
];

/* ---------- 配置读写 ---------- */
const STORE_KEY = 'qingyan_newtab_config';
const DEFAULT_CONFIG = {
  engineId: 'baidu',
  visibleEngines: [],      // [] 表示全部；否则为要显示的引擎 id（按 ENGINES 顺序）
  showBookmarks: true,
  bookmarkFolderId: 'all',  // 默认展示全部书签，避免书签栏为空时看不到内容
  collapsedGroups: [],      // 手动收起的一级分组 key（默认全展开）
  collapsedFolders: [],     // 手动收起的深层文件夹 key（默认全展开）
  onlineQuotes: true,       // false 时完全离线，仅使用内置语录
  lang: 'auto'              // auto=跟随本机语言；已有用户配置缺此字段时自动按本机语言初始化
};

/* 归一化配置：兼容旧字段 showSites，并修补新增字段的缺失/异常值 */
function normalizeConfig(raw) {
  const cfg = Object.assign({}, DEFAULT_CONFIG, raw || {});
  // 旧字段 showSites 须在默认值覆盖前判定，否则老用户设置会被 DEFAULT_CONFIG 吞掉
  if (raw && raw.showSites !== undefined && raw.showBookmarks === undefined) cfg.showBookmarks = raw.showSites;
  if (!Array.isArray(cfg.collapsedGroups)) cfg.collapsedGroups = [];
  if (!Array.isArray(cfg.collapsedFolders)) cfg.collapsedFolders = [];
  if (typeof cfg.onlineQuotes !== 'boolean') cfg.onlineQuotes = true;
  if (SUPPORTED_LANGS.indexOf(cfg.lang) < 0) cfg.lang = 'auto';

  const validIds = ENGINES.map(e => e.id);
  if (!Array.isArray(cfg.visibleEngines)) cfg.visibleEngines = [];
  cfg.visibleEngines = cfg.visibleEngines.filter((id, i, arr) =>
    validIds.indexOf(id) >= 0 && arr.indexOf(id) === i);
  // 当前引擎必须落在可见列表内，否则回退到第一个可见引擎
  const visibleIds = cfg.visibleEngines.length ? cfg.visibleEngines : validIds;
  if (visibleIds.indexOf(cfg.engineId) < 0) cfg.engineId = visibleIds[0];
  return cfg;
}

function loadConfig(cb) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(STORE_KEY, data => cb(normalizeConfig(data[STORE_KEY])));
  } else {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      cb(normalizeConfig(raw ? JSON.parse(raw) : null));
    } catch (e) { cb(normalizeConfig(null)); }
  }
}

function saveConfig(cfg, cb) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ [STORE_KEY]: cfg }, cb);
  } else {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
    cb && cb();
  }
}

let config = Object.assign({}, DEFAULT_CONFIG);
let bookmarkFolders = [];   // 缓存书签文件夹列表
let bookmarkTitleBase = ''; // 标题前缀（全部书签 / 文件夹名），供筛选时重算计数

/* ---------- DOM 引用 ---------- */
const $ = id => document.getElementById(id);
const engineIcon   = $('engineIcon');
const enginesBox   = $('engines');
const enginePrev   = $('enginePrev');
const engineNext   = $('engineNext');
const searchForm   = $('searchForm');
const searchInput  = $('searchInput');
const sitesGrid    = $('sitesGrid');
const sitesSection = $('sitesSection');
const bookmarksEmpty = $('bookmarksEmpty');
const bookmarksTitle = $('bookmarksTitle');
const bookmarkFilter = $('bookmarkFilter');
let bookmarkEmptyInitialHtml = bookmarksEmpty.innerHTML;

/* ---------- 当前引擎 ---------- */
function visibleEngineList() {
  const set = new Set(config.visibleEngines || []);
  const list = set.size ? ENGINES.filter(e => set.has(e.id)) : ENGINES.slice();
  return list.length ? list : ENGINES.slice();
}

function currentEngine() {
  const list = visibleEngineList();
  return list.find(e => e.id === config.engineId) || list[0];
}

function renderEngineSelector() {
  const list = visibleEngineList();
  const activeId = currentEngine().id;
  enginesBox.innerHTML = '';
  list.forEach((engine, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'engine-chip' + (engine.id === activeId ? ' active' : '');
    // 前 9 个引擎带数字键提示，便于发现快捷键
    btn.title = engine.name + (i < 9 ? ' · ' + (i + 1) : '');
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', engine.id === activeId ? 'true' : 'false');
    btn.innerHTML =
      '<img src="' + engine.icon + '" alt="' + engine.name + '">' +
      '<span>' + engine.name + '</span>';
    btn.addEventListener('click', () => {
      selectEngineById(engine.id, false);
      searchInput.focus();
    });
    enginesBox.appendChild(btn);
  });
  // 让当前引擎滚动到可见区域
  const active = enginesBox.querySelector('.engine-chip.active');
  if (active) centerChip(active, false);
  updateEngineNav();
}

/* ---------- 引擎栏：左右翻页 ---------- */
function scrollAmount() {
  // 每次翻动约一屏的 80%，保证有重叠、不跳页
  return Math.max(enginesBox.clientWidth * 0.8, 160);
}

function updateEngineNav() {
  const max = enginesBox.scrollWidth - enginesBox.clientWidth;
  const left = enginesBox.scrollLeft;
  enginePrev.disabled = left <= 1;
  engineNext.disabled = left >= max - 1;
}

function centerChip(chip, smooth) {
  if (!chip) return;
  const target = chip.offsetLeft - (enginesBox.clientWidth - chip.offsetWidth) / 2;
  enginesBox.scrollTo({
    left: Math.max(0, target),
    behavior: smooth ? 'smooth' : 'auto'
  });
}

function pageEngines(dir) {
  enginesBox.scrollBy({ left: dir * scrollAmount(), behavior: 'smooth' });
  // 兜底：平滑滚动期间 scroll 事件在个别环境不可靠，滚动后主动刷新按钮状态
  setTimeout(updateEngineNav, 450);
}

enginePrev.addEventListener('click', () => pageEngines(-1));
engineNext.addEventListener('click', () => pageEngines(1));
enginesBox.addEventListener('scroll', updateEngineNav, { passive: true });
window.addEventListener('resize', updateEngineNav);

function updateEngineIcon() {
  engineIcon.src = currentEngine().icon;
  engineIcon.alt = currentEngine().name;
  searchInput.placeholder = t('searchWith', { name: currentEngine().name });
}

/* 按 id 切换引擎：只更新选中态，不重建列表（避免滚动位置丢失）
 * scroll=true 时把选中项滚动到可见区域（数字键切换用） */
function selectEngineById(id, scroll) {
  const list = visibleEngineList();
  const idx = list.findIndex(e => e.id === id);
  if (idx < 0) return;
  config.engineId = list[idx].id;
  saveConfig(config);
  const chips = enginesBox.querySelectorAll('.engine-chip');
  chips.forEach((el, i) => {
    const on = i === idx;
    el.classList.toggle('active', on);
    el.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if (scroll) centerChip(chips[idx], true);
  updateEngineIcon();
  updateEngineNav();
}

/* ---------- 名言名句（公开 API + 本地缓存 + 离线兜底） ---------- */
/* 独立缓存键：不改动 qingyan_newtab_config，避免影响用户既有设置 */
const QUOTE_CACHE_KEY = 'qingyan_newtab_quote_cache';

/* 内置语录按语言分组：
 * 简体中文仍走在线 API；其余语言纯本地，避免返回简体造成简繁混杂，也不新增联网点。 */
const FALLBACK_QUOTES = {
  'zh-CN': [
    { text: '读万卷书，行万里路。', from: '董其昌' },
    { text: '海内存知己，天涯若比邻。', from: '王勃' },
    { text: '长风破浪会有时，直挂云帆济沧海。', from: '李白' },
    { text: '书山有路勤为径，学海无涯苦作舟。', from: '韩愈' },
    { text: '路漫漫其修远兮，吾将上下而求索。', from: '屈原' },
    { text: '不积跬步，无以至千里。', from: '荀子' },
    { text: '知之者不如好之者，好之者不如乐之者。', from: '孔子' },
    { text: '宝剑锋从磨砺出，梅花香自苦寒来。', from: '《警世贤文》' }
  ],
  'zh-TW': [
    { text: '讀萬卷書，行萬里路。', from: '董其昌' },
    { text: '海內存知己，天涯若比鄰。', from: '王勃' },
    { text: '長風破浪會有時，直掛雲帆濟滄海。', from: '李白' },
    { text: '書山有路勤為徑，學海無涯苦作舟。', from: '韓愈' },
    { text: '路漫漫其修遠兮，吾將上下而求索。', from: '屈原' },
    { text: '不積跬步，無以至千里。', from: '荀子' }
  ],
  'en': [
    { text: 'The world is a book, and those who do not travel read only one page.', from: 'Saint Augustine' },
    { text: 'Life is what happens when you are busy making other plans.', from: 'John Lennon' },
    { text: 'The only way to do great work is to love what you do.', from: 'Steve Jobs' },
    { text: 'Simplicity is the ultimate sophistication.', from: 'Leonardo da Vinci' },
    { text: 'Stay hungry, stay foolish.', from: 'Steve Jobs' },
    { text: 'Knowledge is power.', from: 'Francis Bacon' }
  ],
  'ja': [
    { text: '読万巻書、行万里路。', from: '董其昌' },
    { text: '海内存知己、天涯若比隣。', from: '王勃' },
    { text: '長風破浪会有時、直掛雲帆済滄海。', from: '李白' },
    { text: '書山有路勤為径、学海無涯苦作舟。', from: '韓愈' },
    { text: '千里の道も一歩から。', from: '老子' },
    { text: '継続は力なり。', from: 'ことわざ' }
  ]
};

/* 当前展示的名言，供界面语言切换后恢复，避免设置保存把已取到的内容重置为默认句 */
let currentQuote = null;

function renderQuote(text, from) {
  currentQuote = { text: text, from: from || '' };
  const te = $('quoteText'), fe = $('quoteFrom');
  if (te) te.textContent = text;
  if (fe) fe.textContent = from ? '—— ' + from : '';
}

function showFallbackQuote() {
  const list = FALLBACK_QUOTES[currentLang()] || FALLBACK_QUOTES['zh-CN'];
  const q = list[Math.floor(Math.random() * list.length)];
  renderQuote(q.text, q.from);
}

function readQuoteCache(cb) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(QUOTE_CACHE_KEY, data => cb(data[QUOTE_CACHE_KEY] || null));
  } else {
    try {
      const raw = localStorage.getItem(QUOTE_CACHE_KEY);
      cb(raw ? JSON.parse(raw) : null);
    } catch (e) { cb(null); }
  }
}

function writeQuoteCache(text, from) {
  const value = { text: text, from: from || '', ts: Date.now(), lang: currentLang() };
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ [QUOTE_CACHE_KEY]: value });
  } else {
    try { localStorage.setItem(QUOTE_CACHE_KEY, JSON.stringify(value)); } catch (e) {}
  }
}

let quoteLoading = false;

/* onDemand=true 表示用户点击「换一句」；初始化失败时保持当前文案，避免跳变 */
function loadQuote(onDemand) {
  if (quoteLoading) return;
  const fallbackIfNeeded = () => { if (onDemand) showFallbackQuote(); };

  // 用户关闭在线名言：不发起任何请求，直接轮换内置语录
  if (config.onlineQuotes === false) { showFallbackQuote(); return; }

  // 仅简体中文使用在线 API；其余语言用本地语录，保持零新增联网点
  if (currentLang() !== 'zh-CN') { fallbackIfNeeded(); return; }

  // 离线：不发起请求，直接用缓存或兜底
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (onDemand) {
      readQuoteCache(cached => {
        if (cached && cached.text) renderQuote(cached.text, cached.from);
        else showFallbackQuote();
      });
    }
    return;
  }
  if (typeof fetch !== 'function') { fallbackIfNeeded(); return; }

  quoteLoading = true;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => { if (controller) controller.abort(); }, 6000);
  fetch('https://v1.hitokoto.cn/?encode=json&c=i', {
    cache: 'no-store',
    signal: controller ? controller.signal : undefined
  })
    .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(d => {
      const text = d && d.hitokoto;
      if (!text) throw new Error('empty');
      let from = '';
      if (d.from_who && d.from) from = d.from_who + ' · ' + d.from;
      else if (d.from_who) from = d.from_who;
      else if (d.from) from = d.from;
      renderQuote(text, from);
      writeQuoteCache(text, from);
    })
    .catch(() => fallbackIfNeeded())
    .finally(() => { clearTimeout(timer); quoteLoading = false; });
}

/* 缓存有效期：超过此时长视为过期，不闪现旧内容 */
const QUOTE_CACHE_TTL = 24 * 60 * 60 * 1000;

/* 初始化：先显新鲜缓存；缓存仍在有效期内则直接复用，不再联网 */
function initQuote() {
  readQuoteCache(cached => {
    const lang = currentLang();
    const fresh = cached && cached.text && cached.lang === lang &&
                  typeof cached.ts === 'number' && (Date.now() - cached.ts) < QUOTE_CACHE_TTL;
    if (fresh) { renderQuote(cached.text, cached.from); return; }
    loadQuote(false);
  });
}

/* ---------- 搜索逻辑 ---------- */
/* URL / 域名判定在 js/core.js，便于单元测试 */

function doSearch(e) {
  if (e) e.preventDefault();
  const q = searchInput.value.trim();
  if (!q) return;
  const url = isURL(q) || currentEngine().url.replace('%s', encodeURIComponent(q));
  window.location.href = url;
}

/* ---------- 书签读取 ---------- */
function getBookmarkTree(cb) {
  if (typeof chrome !== 'undefined' && chrome.bookmarks && chrome.bookmarks.getTree) {
    chrome.bookmarks.getTree(tree => cb(tree && tree[0] ? tree[0] : null));
  } else {
    cb(null);   // 非扩展环境（预览）无书签
  }
}

/* 收集所有文件夹（供设置下拉使用）：返回 [{id,name,depth}] */
function collectFolders(root) {
  const out = [];
  function walk(node, depth) {
    const children = node.children || [];
    children.forEach(child => {
      if (child.url) return; // 跳过书签项
      out.push({ id: child.id, name: child.title || child.name || t('unnamed'), depth: depth });
      walk(child, depth + 1);
    });
  }
  if (root) walk(root, 0);
  return out;
}

/* 查找文件夹节点 + 其从根出发的完整层级路径（标题与 id 各一份） */
function findFolderWithPath(node, folderId, path, idPath) {
  path = path || [];
  idPath = idPath || [];
  if (!node) return null;
  if (node.id === folderId) return { node: node, path: path.slice(), idPath: idPath.slice() };
  for (const c of (node.children || [])) {
    if (c.url) continue; // 跳过书签项
    const nextPath = path.concat(c.title || c.name || t('unnamed'));
    // 根的直接子文件夹（书签栏/其他书签/移动书签）作为第一级
    const r = findFolderWithPath(c, folderId, nextPath, idPath.concat(c.id));
    if (r) return r;
  }
  return null;
}

/* 取指定文件夹下的所有书签（含子文件夹）——仅用于诊断计数 */
function getBookmarksInFolder(root, folderId) {
  if (!root) return [];
  const hit = folderId === 'all'
    ? { node: root, path: [] }
    : findFolderWithPath(root, folderId, []);
  if (!hit) return [];
  const out = [];
  (function walk(node) {
    (node.children || []).forEach(c => {
      if (c.url) out.push(c);
      else walk(c);
    });
  })(hit.node);
  return out;
}

/* 构建分组：每个含书签的文件夹一个 group，path 为面包屑，pathIds 为稳定 key */
function buildBookmarkGroups(root, folderId) {
  if (!root) return [];
  const hit = folderId === 'all'
    ? { node: root, path: [], idPath: [] }
    : findFolderWithPath(root, folderId, []);
  if (!hit) return [];

  const groups = [];

  function addBookmarks(node, path, pathIds) {
    const items = (node.children || []).filter(c => c.url).map(c => ({
      id: c.id,
      name: c.title || c.name || c.url,
      url: c.url
      // 图标不取自书签节点（BookmarkTreeNode 无 favicon 字段），
      // 而是用 Chrome 扩展内置 /_favicon/ 服务按 url 现场获取（本地缓存，不联网）
    }));
    if (items.length) {
      groups.push({ pathIds: pathIds.slice(), path: path.slice(), bookmarks: items });
    }
  }

  // 目标文件夹自身的直接书签
  addBookmarks(hit.node, hit.path, hit.idPath || []);
  // 递归子文件夹，携带完整层级路径
  (function walk(node, path, pathIds) {
    (node.children || []).forEach(c => {
      if (c.url) return;
      const childPath = path.concat(c.title || c.name || t('unnamed'));
      const childIds = pathIds.concat(c.id);
      addBookmarks(c, childPath, childIds);
      walk(c, childPath, childIds);
    });
  })(hit.node, hit.path, hit.idPath || []);

  return groups;
}

/* 用 Chrome 内置 favicon 服务构造图标 URL（读取浏览器图标缓存，不联网） */
function faviconURL(u) {
  try {
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.getURL) return '';
    const url = new URL(chrome.runtime.getURL('/_favicon/'));
    url.searchParams.set('pageUrl', u);
    url.searchParams.set('size', '32');
    return url.toString();
  } catch (e) {
    return '';
  }
}

/* 生成单个条目的图标元素
 * 默认显示站点名称首字母（无图标 / 图标加载失败时保留）；
 * 真实图标（Chrome 本地缓存 /_favicon/）加载成功后清空字母、透明底展示图标，
 * 不改写任何站点图标的配色。
 */
function makeIconEl(site) {
  const span = document.createElement('span');
  span.className = 'site-icon';
  const host = (function () { try { return new URL(site.url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } })();
  const letter = (site.name || host || '?').charAt(0).toUpperCase();

  // 先放置首字母；图标加载失败时它就是最终显示
  span.textContent = letter;

  const iconUrl = site.url ? faviconURL(site.url) : '';
  if (iconUrl) {
    const img = document.createElement('img');
    img.className = 'site-favicon';
    img.alt = '';
    img.addEventListener('load', () => {
      span.textContent = '';
      span.classList.add('has-favicon');
      span.appendChild(img);
    }, { once: true });
    // error 时不做任何处理，保留首字母
    img.src = iconUrl;
  }
  return span;
}

/* ---------- 渲染书签目录树 ----------
 * 基于每个分组的完整 path 在渲染期构建目录树，不改书签数据：
 *  - 一级目录（路径第一段）作为顶层分组，默认展开；
 *  - 二级及更深层级显示为可点击文件夹，默认全部展开以显示所有书签，
 *    点击可手动收起，再次点击展开；
 *  - 展开/收起状态在本次会话内保持，兼容重新渲染。
 */
let collapsedFolders = new Set();  // 手动收起过的深层文件夹 key（默认全展开）
let collapsedGroups = new Set();   // 手动收起过的一级分组 key

function syncCollapsedFromConfig() {
  collapsedFolders = new Set(Array.isArray(config.collapsedFolders) ? config.collapsedFolders : []);
  collapsedGroups = new Set(Array.isArray(config.collapsedGroups) ? config.collapsedGroups : []);
}

function syncCollapsedToConfig() {
  config.collapsedFolders = Array.from(collapsedFolders);
  config.collapsedGroups = Array.from(collapsedGroups);
}

function persistCollapsed() {
  syncCollapsedToConfig();
  saveConfig(config);
}

const ROOT_GROUP_KEY = '__root__';

function buildBookmarkTree(groups) {
  const rootMap = new Map();
  (groups || []).forEach(g => {
    // key 用文件夹 id，避免语言切换或重命名后折叠状态错位
    const segs = (g.path && g.path.length)
      ? g.path.map((name, i) => ({ id: (g.pathIds && g.pathIds[i]) || ('#idx' + i), name: name }))
      : [{ id: ROOT_GROUP_KEY, name: t('rootFolder') }];
    let map = rootMap;
    let node = null;
    const cur = [];
    const curIds = [];
    segs.forEach(seg => {
      curIds.push(seg.id);
      cur.push(seg.name);
      if (!map.has(seg.id)) {
        map.set(seg.id, {
          name: seg.name, idPath: curIds.slice(), path: cur.slice(),
          map: new Map(), children: [], bookmarks: []
        });
      }
      node = map.get(seg.id);
      map = node.map;
    });
    if (node) node.bookmarks = node.bookmarks.concat(g.bookmarks || []);
  });
  function finish(map) {
    return Array.from(map.values()).map(n => {
      n.children = finish(n.map);
      delete n.map;
      // 自底向上缓存计数，避免渲染期对同一节点反复递归
      n.count = n.bookmarks.length + n.children.reduce((s, c) => s + c.count, 0);
      return n;
    });
  }
  return finish(rootMap);
}

function nodeKey(node) { return node.idPath.join('/'); }

function countBookmarks(node) {
  if (typeof node.count === 'number') return node.count;
  let n = node.bookmarks.length;
  node.children.forEach(c => { n += countBookmarks(c); });
  return n;
}

/* 把命中筛选词的片段包在 <u> 中；无筛选或文本为空时按原文渲染 */
function highlightMatch(text) {
  const span = document.createElement('span');
  const q = bookmarkFilterText.trim();
  const value = text == null ? '' : String(text);
  if (!q) { span.textContent = value; return span; }
  const lower = value.toLowerCase();
  const ql = q.toLowerCase();
  let from = 0, idx;
  while ((idx = lower.indexOf(ql, from)) !== -1) {
    if (idx > from) span.appendChild(document.createTextNode(value.slice(from, idx)));
    const mark = document.createElement('u');
    mark.textContent = value.slice(idx, idx + q.length);
    span.appendChild(mark);
    from = idx + q.length;
  }
  if (from < value.length) span.appendChild(document.createTextNode(value.slice(from)));
  return span;
}

function makeSitesGrid(bookmarks) {
  const grid = document.createElement('div');
  grid.className = 'sites-grid';
  const frag = document.createDocumentFragment();
  (bookmarks || []).forEach(site => {
    const a = document.createElement('a');
    a.className = 'site-item';
    a.href = site.url;
    a.title = site.name + '\n' + site.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.appendChild(makeIconEl(site));
    const name = document.createElement('span');
    name.className = 'site-name';
    name.appendChild(highlightMatch(site.name));
    a.appendChild(name);
    frag.appendChild(a);
  });
  grid.appendChild(frag);
  return grid;
}

/* 给标题绑定展开/收起：点击时读 body.hidden 判定当前状态并翻转 */
function bindToggle(head, arrow, body, onToggle, initialOpen) {
  function apply(open) {
    body.hidden = !open;
    head.classList.toggle('open', open);
    if (arrow) arrow.textContent = open ? '▾' : '▸';
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  apply(!!initialOpen);
  head.addEventListener('click', () => {
    const open = body.hidden;
    apply(open);
    onToggle(open);
  });
  head.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); head.click(); }
  });
  return apply;
}

/* 二级及更深文件夹：默认展开，可手动收起 */
function makeFolderEl(node, level) {
  const wrap = document.createElement('div');
  wrap.className = 'bm-folder';
  wrap.style.marginLeft = ((level - 1) * 16) + 'px';

  const key = nodeKey(node);
  const open0 = !collapsedFolders.has(key);

  const head = document.createElement('div');
  head.className = 'bm-folder-head' + (open0 ? ' open' : '');
  head.setAttribute('role', 'button');
  head.tabIndex = 0;
  head.title = node.path.join(' / ');

  const arrow = document.createElement('span');
  arrow.className = 'bm-folder-arrow';
  arrow.textContent = open0 ? '▾' : '▸';

  const label = document.createElement('span');
  label.className = 'bm-folder-label';
  label.textContent = node.name;

  const cnt = document.createElement('span');
  cnt.className = 'bm-group-count';
  cnt.textContent = countBookmarks(node);

  head.appendChild(arrow);
  head.appendChild(label);
  head.appendChild(cnt);

  const body = document.createElement('div');
  body.className = 'bm-folder-body';
  if (node.bookmarks.length) body.appendChild(makeSitesGrid(node.bookmarks));
  node.children.forEach(c => body.appendChild(makeFolderEl(c, level + 1)));

  bindToggle(head, arrow, body, open => {
    if (open) collapsedFolders.delete(key); else collapsedFolders.add(key);
    persistCollapsed();
  }, open0);

  wrap.appendChild(head);
  wrap.appendChild(body);
  return wrap;
}

let bookmarkFilterText = '';
let renderedGroups = [];

/* 纯本地筛选：按名称或 URL 子串匹配，保留命中书签所在的文件夹层级 */
function filterTree(nodes, query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return nodes;
  function match(site) {
    return (site.name || '').toLowerCase().includes(q) || (site.url || '').toLowerCase().includes(q);
  }
  function walk(list) {
    const out = [];
    (list || []).forEach(n => {
      const bookmarks = (n.bookmarks || []).filter(match);
      const children = walk(n.children || []);
      if (bookmarks.length || children.length) {
        const next = Object.assign({}, n, { bookmarks: bookmarks, children: children });
        // 过滤改变了子树，必须重算计数，否则沿用旧值会显示错误数量
        next.count = bookmarks.length + children.reduce((s, c) => s + (c.count || 0), 0);
        out.push(next);
      }
    });
    return out;
  }
  return walk(nodes);
}

function renderBookmarks(groups) {
  renderedGroups = groups || [];
  sitesGrid.innerHTML = '';
  const tree = filterTree(buildBookmarkTree(renderedGroups), bookmarkFilterText);
  let total = 0;
  tree.forEach(n => { total += countBookmarks(n); });

  // 筛选时标题计数需同步为过滤后的数量，否则与实际显示不符
  if (bookmarkTitleBase) bookmarksTitle.textContent = bookmarkTitleBase + ' · ' + total;

  const frag = document.createDocumentFragment();
  tree.forEach(node => {
    const key = nodeKey(node);
    const open0 = !collapsedGroups.has(key);

    const block = document.createElement('div');
    block.className = 'bm-group';

    const head = document.createElement('div');
    head.className = 'bm-group-title' + (open0 ? ' open' : '');
    head.setAttribute('role', 'button');
    head.tabIndex = 0;
    head.title = node.path.join(' / ');

    const arrow = document.createElement('span');
    arrow.className = 'bm-folder-arrow';
    arrow.textContent = open0 ? '▾' : '▸';

    const crumb = document.createElement('span');
    crumb.className = 'bm-crumb';
    crumb.textContent = node.name;

    const count = document.createElement('span');
    count.className = 'bm-group-count';
    count.textContent = countBookmarks(node);

    head.appendChild(arrow);
    head.appendChild(crumb);
    head.appendChild(count);
    block.appendChild(head);

    const body = document.createElement('div');
    body.className = 'bm-group-body';
    if (node.bookmarks.length) body.appendChild(makeSitesGrid(node.bookmarks));
    node.children.forEach(c => body.appendChild(makeFolderEl(c, 1)));

    bindToggle(head, arrow, body, open => {
      if (open) collapsedGroups.delete(key); else collapsedGroups.add(key);
      persistCollapsed();
    }, open0);

    block.appendChild(body);
    frag.appendChild(block);
  });

  sitesGrid.appendChild(frag);

  bookmarksEmpty.hidden = total > 0;
  if (bookmarkFilterText.trim() && total === 0) {
    bookmarksEmpty.textContent = t('noMatch');
  }
}

function loadAndRenderBookmarks() {
  // --- 诊断 1：书签权限未生效（改过 manifest 后必须重新加载扩展）---
  if (typeof chrome === 'undefined' || !chrome.bookmarks || !chrome.bookmarks.getTree) {
    bookmarksTitle.textContent = t('bookmarks');
    sitesGrid.innerHTML = '';
    bookmarksEmpty.hidden = false;
    bookmarksEmpty.innerHTML = '<strong>' + t('permErrorTitle') + '</strong><br>' + t('permErrorBody');
    return;
  }

  getBookmarkTree(root => {
    bookmarkFolders = collectFolders(root);
    const allList = getBookmarksInFolder(root, 'all');

    // --- 诊断 2：Chrome 里根本没有书签 ---
    if (!root || allList.length === 0) {
      bookmarksTitle.textContent = t('bookmarks');
      sitesGrid.innerHTML = '';
      bookmarksEmpty.hidden = false;
      bookmarksEmpty.innerHTML = t('noChromeBookmarks');
      return;
    }

    let folders = buildBookmarkGroups(root, config.bookmarkFolderId);
    let list = getBookmarksInFolder(root, config.bookmarkFolderId);

    // --- 诊断 3：选中的文件夹为空 → 自动回退到"全部书签" ---
    if (list.length === 0 && config.bookmarkFolderId !== 'all') {
      config.bookmarkFolderId = 'all';
      saveConfig(config);
      folders = buildBookmarkGroups(root, 'all');
      list = allList;
    }

    // 标题带上书签数量，便于确认读取成功
    if (config.bookmarkFolderId === 'all') {
      bookmarkTitleBase = t('allBookmarks');
    } else {
      const f = bookmarkFolders.find(x => x.id === config.bookmarkFolderId);
      bookmarkTitleBase = (f ? f.name : t('bookmarks'));
    }
    bookmarksTitle.textContent = bookmarkTitleBase + ' · ' + list.length;
    renderBookmarks(folders);
  });
}

/* ---------- 设置面板 ---------- */
const settingsModal = $('settingsModal');
let lastSettingsTrigger = null;

function selectedEngineIds() {
  return Array.from($('engineOptions').querySelectorAll('input:checked')).map(el => el.value);
}

function updateEngineError() {
  $('engineError').hidden = selectedEngineIds().length > 0;
}

function syncDefaultEngineOptions(preferred) {
  const sel = $('defaultEngineSelect');
  const ids = new Set(selectedEngineIds());
  const want = preferred || sel.value;
  if (!ids.size) { sel.innerHTML = ''; return; }
  sel.innerHTML = ENGINES.filter(e => ids.has(e.id))
    .map(e => '<option value="' + e.id + '">' + e.name + '</option>').join('');
  sel.value = ids.has(want) ? want : ENGINES.find(e => ids.has(e.id)).id;
}

function renderEngineOptions() {
  const box = $('engineOptions');
  const active = new Set(visibleEngineList().map(e => e.id));
  box.innerHTML = '';
  ENGINES.forEach(engine => {
    const label = document.createElement('label');
    label.className = 'engine-option';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = engine.id;
    cb.checked = active.has(engine.id);
    cb.addEventListener('change', () => {
      updateEngineError();
      syncDefaultEngineOptions();
    });
    const img = document.createElement('img');
    img.src = engine.icon;
    img.alt = '';
    const name = document.createElement('span');
    name.textContent = engine.name;
    label.appendChild(cb);
    label.appendChild(img);
    label.appendChild(name);
    box.appendChild(label);
  });
  syncDefaultEngineOptions(config.engineId);
}

function openSettings() {
  // 打开前记住触发元素，关闭时把焦点还回去
  if (settingsModal.hidden) lastSettingsTrigger = document.activeElement;
  $('languageSelect').value = config.lang || 'auto';
  $('showSitesCheck').checked = config.showBookmarks;
  $('onlineQuotesCheck').checked = config.onlineQuotes !== false;
  renderEngineOptions();
  updateEngineError();

  getBookmarkTree(root => {
    bookmarkFolders = collectFolders(root);
    const fsel = $('bookmarkFolderSelect');
    let html = '<option value="all"' + (config.bookmarkFolderId === 'all' ? ' selected' : '') + '>' + t('allBookmarks') + '</option>';
    bookmarkFolders.forEach(f => {
      const indent = f.depth > 0 ? '　'.repeat(f.depth) + '└ ' : '';
      html += '<option value="' + f.id + '"' + (f.id === config.bookmarkFolderId ? ' selected' : '') + '>' +
              escapeHtml(indent + f.name) + '</option>';
    });
    fsel.innerHTML = html;
    settingsModal.hidden = false;
    $('defaultEngineSelect').focus();
  });
}

function closeSettings() {
  settingsModal.hidden = true;
  if (lastSettingsTrigger && typeof lastSettingsTrigger.focus === 'function') {
    lastSettingsTrigger.focus();
  }
  lastSettingsTrigger = null;
}

/* 设置弹窗焦点陷阱：Tab 在弹窗内循环，避免焦点跑到背景元素 */
function trapSettingsFocus(e) {
  if (e.key !== 'Tab' || settingsModal.hidden) return;
  const focusables = settingsModal.querySelectorAll('button, select, input, [tabindex]:not([tabindex="-1"])');
  if (!focusables.length) return;
  const first = focusables[0], last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------- 应用界面语言 ----------
 * 集中处理 HTML 上的 data-i18n* 标记；切换语言后调用即可整体换文案。 */
function applyI18n() {
  const lang = currentLang();
  document.documentElement.lang = lang;
  document.title = t('appName', null, lang);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'), null, lang);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = t(el.getAttribute('data-i18n-ph'), null, lang);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.getAttribute('data-i18n-title'), null, lang);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'), null, lang));
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'), null, lang);
  });

  // 空状态提示随语言变化，重置缓存基准
  bookmarkEmptyInitialHtml = bookmarksEmpty.innerHTML;

  const sel = $('languageSelect');
  if (sel) sel.value = config.lang || 'auto';
}

/* ---------- 工具 ---------- */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

/* ---------- 事件绑定 ---------- */
if ($('quote')) {
  $('quote').addEventListener('click', () => loadQuote(true));
  $('quote').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadQuote(true); }
  });
}
searchForm.addEventListener('submit', doSearch);
$('clearBtn').addEventListener('click', () => { searchInput.value = ''; searchInput.focus(); });
$('settingsBtn').addEventListener('click', openSettings);
$('closeSettings').addEventListener('click', closeSettings);
settingsModal.addEventListener('click', e => { if (e.target === settingsModal) closeSettings(); });

let filterTimer = null;

function applyBookmarkFilter() {
  bookmarkFilterText = bookmarkFilter.value;
  if (!bookmarkFilterText) bookmarksEmpty.innerHTML = bookmarkEmptyInitialHtml;
  renderBookmarks(renderedGroups);
}

function clearBookmarkFilter() {
  if (filterTimer) { clearTimeout(filterTimer); filterTimer = null; }
  bookmarkFilter.value = '';
  bookmarkFilterText = '';
  bookmarksEmpty.innerHTML = bookmarkEmptyInitialHtml;
  renderBookmarks(renderedGroups);
}

bookmarkFilter.addEventListener('input', () => {
  if (filterTimer) clearTimeout(filterTimer);
  filterTimer = setTimeout(() => { filterTimer = null; applyBookmarkFilter(); }, 150);
});
bookmarkFilter.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); clearBookmarkFilter(); }
});

$('manageBookmarksBtn').addEventListener('click', () => {
  if (typeof chrome !== 'undefined' && chrome.tabs) {
    chrome.tabs.create({ url: 'chrome://bookmarks/' });
  } else {
    window.open('chrome://bookmarks/');
  }
});

$('saveSettings').addEventListener('click', () => {
  const chosen = selectedEngineIds();
  if (!chosen.length) { updateEngineError(); return; }

  const prevLang = currentLang();
  const prevOnline = config.onlineQuotes !== false;

  config.visibleEngines = chosen.length === ENGINES.length ? [] : chosen;
  config.engineId = $('defaultEngineSelect').value;
  if (config.visibleEngines.length && config.visibleEngines.indexOf(config.engineId) < 0) {
    config.engineId = config.visibleEngines[0];
  }
  config.showBookmarks = $('showSitesCheck').checked;
  config.bookmarkFolderId = $('bookmarkFolderSelect').value;
  config.lang = $('languageSelect').value;
  config.onlineQuotes = $('onlineQuotesCheck').checked;
  syncCollapsedToConfig();
  const langChanged = currentLang() !== prevLang;
  saveConfig(config, () => {
    applyI18n();
    // applyI18n 会把名言重置为当前语言的默认句；语言没变时恢复原内容
    if (langChanged || !currentQuote) {
      currentQuote = {
        text: $('quoteText').textContent,
        from: $('quoteFrom').textContent.replace(/^—— /, '')
      };
    } else {
      renderQuote(currentQuote.text, currentQuote.from);
    }
    renderEngineSelector();
    updateEngineIcon();
    applyVisibility();
    loadAndRenderBookmarks();
    // 只有语言或在线开关变化才重取名言，普通保存不触发联网
    if (langChanged || (config.onlineQuotes !== false) !== prevOnline) initQuote();
    closeSettings();
  });
});

$('resetSettings').addEventListener('click', () => {
  config = normalizeConfig(null);  // lang 回到 auto，即重新跟随本机语言
  collapsedFolders = new Set();
  collapsedGroups = new Set();
  saveConfig(config, () => {
    applyI18n();
    openSettings();
    renderEngineSelector();
    updateEngineIcon();
    applyVisibility();
    loadAndRenderBookmarks();
    initQuote();
  });
});

function applyVisibility() {
  sitesSection.hidden = !config.showBookmarks;
}

/* 键盘：/ 聚焦搜索框，Esc 在搜索框时清空 */
document.addEventListener('keydown', e => {
  trapSettingsFocus(e);
  if (settingsModal.hidden === false) {
    if (e.key === 'Escape') closeSettings();
    return;
  }
  const active = document.activeElement;
  if (e.key === '/' && active !== searchInput && active !== bookmarkFilter) {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === 'Escape' && active === searchInput) {
    searchInput.value = '';
  } else if (/^[1-9]$/.test(e.key) && active !== searchInput && active !== bookmarkFilter &&
             !e.ctrlKey && !e.metaKey && !e.altKey) {
    const idx = parseInt(e.key, 10) - 1;
    const list = visibleEngineList();
    if (idx < list.length) {
      e.preventDefault();
      selectEngineById(list[idx].id, true);
    }
  }
});

/* ---------- 初始化 ---------- */
/* 先按本机语言快速应用一次，避免异步读取配置前短暂显示中文 */
applyI18n();

loadConfig(cfg => {
  config = cfg;
  applyI18n();  // 再用用户已保存的语言校正
  syncCollapsedFromConfig();
  renderEngineSelector();
  updateEngineIcon();
  applyVisibility();
  loadAndRenderBookmarks();
  initQuote();
});
