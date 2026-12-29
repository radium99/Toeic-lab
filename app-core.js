'use strict';
/* ============ TOEIC LAB — core (state, logic) ============ */
const STORAGE_KEY = 'toeic-lab-v1';
const STATE_VERSION = 3;          // v3: 등급제 개편 후 예전 최고 등급을 현재 마력 기준으로 재조정 / v2: 처음 보는 문제 정답만 +1 / v1: 모든 정답 +1
const MANA_RULE_VERSION = 2;      // v2부터 마력은 '처음 보는 문제 정답만 +1' 규칙
const CUSTOM_KEY = 'toeic-lab-content-v1'; // 직접 추가·친구에게 받은 단어/Part 5 (학습 데이터와 분리 보관)
const BACKUP_KIND = 'toeic-lab-backup';
const CONTENT_KIND = 'toeic-lab-content';
const APP_VERSION = '3.2';
const VOCAB_PER_SESSION = 15;
const PART5_PER_SESSION = 10;
const MIXED_VOCAB = 10;
const MIXED_PART5 = 10;

const MODE_META = {
  part5: { name: 'Part 5 문법', short: 'Part 5', color: '#8b7bff' },
  vocab: { name: '단어 암기', short: '단어', color: '#c8ff4d' },
  mixed: { name: '혼합 모드', short: '혼합', color: '#ff7eb6' },
  review: { name: '오답 다시 풀기', short: '오답 복습', color: '#ffd166' },
};

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  cross: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M9 13h6M9 17h4"/></svg>',
  cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v11"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l1.2 3.3L9.5 7.5 6.2 8.7 5 12 3.8 8.7.5 7.5l3.3-1.2L5 3ZM17 8l1.9 5.1L24 15l-5.1 1.9L17 22l-1.9-5.1L10 15l5.1-1.9L17 8ZM11 2l.8 2.2L14 5l-2.2.8L11 8l-.8-2.2L8 5l2.2-.8L11 2Z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  smartphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.6"/><path d="M10.5 18.2h3"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14V3M8 6.5 12 2.5l4 4"/><path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/></svg>',
};

/* ---- data normalization (새 데이터 파일이 id 없이 추가돼도 안전하게 동작) ---- */
function ensureIds(list, prefix, from, width) {
  const taken = new Set();
  const needsId = [];
  list.forEach((item) => {
    if (item.id && !taken.has(item.id)) taken.add(item.id);
    else needsId.push(item);
  });
  let n = from;
  needsId.forEach((item) => {
    let id;
    do { id = prefix + String(n++).padStart(width, '0'); } while (taken.has(id));
    item.id = id;
    taken.add(id);
  });
}

/* ---- custom content: 직접 추가하거나 친구에게 받은 단어·Part 5 ----
   학습 데이터(STORAGE_KEY)와 다른 키(CUSTOM_KEY)에 저장하므로
   앱 파일을 새 버전으로 덮어쓰거나 학습 데이터를 초기화해도 추가한 콘텐츠는 남습니다. */
const CUSTOM_WORDS = [];
const CUSTOM_P5 = [];
const CUSTOM_ID_REMAP = {}; // 추가 항목이 나중에 내장 데이터로 들어오면 옛 id → 내장 id (학습 기록 이어받기)
const CUSTOM_POS = ['v', 'n', 'adj', 'adv', 'phr', 'prep'];

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
function normTxt(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
function wordKeyOf(w) { return normTxt(w && w.word).toLowerCase() + '|' + normTxt(w && w.meaning).toLowerCase(); }
function p5KeyOf(q) {
  const prompt = normTxt(q && q.prompt).toLowerCase().replace(/_{2,}/g, '_____');
  const opts = Array.isArray(q && q.options) ? q.options : [];
  const ans = q && Number.isInteger(q.answer) && opts[q.answer] !== undefined ? normTxt(opts[q.answer]).toLowerCase() : '';
  return prompt + '|' + ans;
}
function cleanCustomWord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const word = normTxt(raw.word).slice(0, 80);
  const meaning = normTxt(raw.meaning).slice(0, 200);
  if (!word || !meaning) return null;
  const out = { word, meaning };
  const pos = String(raw.pos || '').trim();
  if (CUSTOM_POS.indexOf(pos) >= 0) out.pos = pos;
  const lbl = normTxt(raw.posLabel).slice(0, 40);
  if (lbl) out.posLabel = lbl;
  const ex = normTxt(raw.example).slice(0, 400);
  const exKo = normTxt(raw.exampleKo).slice(0, 400);
  const tip = normTxt(raw.tip).slice(0, 400);
  if (ex) out.example = ex;
  if (exKo) out.exampleKo = exKo;
  if (tip) out.tip = tip;
  return out;
}
function cleanCustomP5(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const prompt = normTxt(raw.prompt).replace(/_{2,}/g, '_____').slice(0, 500);
  if (!prompt || !/_{2,}/.test(prompt)) return null;
  if (!Array.isArray(raw.options) || raw.options.length !== 4) return null;
  const options = raw.options.map((o) => normTxt(o).slice(0, 120));
  if (options.some((o) => !o)) return null;
  const answer = Number(raw.answer);
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
  return {
    point: normTxt(raw.point).slice(0, 40) || '문법',
    prompt, options, answer,
    explanation: normTxt(raw.explanation).slice(0, 1000) || '',
  };
}
function customIdFor(prefix, key, taken) {
  const base = prefix + fnv1a(key);
  let id = base, n = 2;
  while (taken.has(id)) id = base + '-' + (n++);
  return id;
}
function readCustomStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOM_KEY) || 'null');
    if (parsed && typeof parsed === 'object') {
      return {
        words: Array.isArray(parsed.words) ? parsed.words : [],
        part5: Array.isArray(parsed.part5) ? parsed.part5 : [],
      };
    }
  } catch (err) { console.warn('추가 콘텐츠 불러오기 실패', err); }
  return { words: [], part5: [] };
}
function saveCustomStore() {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify({ version: 1, words: CUSTOM_WORDS, part5: CUSTOM_P5 })); }
  catch (err) { console.warn('추가 콘텐츠 저장 실패', err); }
}
function loadCustomContent() {
  // 내장 데이터와 같은 내용이 이미 있으면 내장 항목을 우선하고, 옛 추가 id의 학습 기록은 내장 id로 옮깁니다.
  const builtinW = new Map();
  WORDS.forEach((w) => { const k = wordKeyOf(w); if (!builtinW.has(k)) builtinW.set(k, w.id); });
  const builtinP = new Map();
  PART5.forEach((q) => { const k = p5KeyOf(q); if (!builtinP.has(k)) builtinP.set(k, q.id); });
  const takenW = new Set(WORDS.map((w) => w.id));
  const takenP = new Set(PART5.map((q) => q.id));
  const seenW = new Map(), seenP = new Map();
  const raw = readCustomStore();
  raw.words.forEach((src) => {
    const w = cleanCustomWord(src);
    if (!w) return;
    const key = wordKeyOf(w);
    const oldId = src && typeof src.id === 'string' && src.id ? src.id : '';
    if (builtinW.has(key)) { if (oldId && oldId !== builtinW.get(key)) CUSTOM_ID_REMAP[oldId] = builtinW.get(key); return; }
    if (seenW.has(key)) { if (oldId && oldId !== seenW.get(key)) CUSTOM_ID_REMAP[oldId] = seenW.get(key); return; }
    w.id = oldId && !takenW.has(oldId) ? oldId : customIdFor('cw-', key, takenW);
    takenW.add(w.id); seenW.set(key, w.id);
    CUSTOM_WORDS.push(w); WORDS.push(w);
  });
  raw.part5.forEach((src) => {
    const q = cleanCustomP5(src);
    if (!q) return;
    const key = p5KeyOf(q);
    const oldId = src && typeof src.id === 'string' && src.id ? src.id : '';
    if (builtinP.has(key)) { if (oldId && oldId !== builtinP.get(key)) CUSTOM_ID_REMAP[oldId] = builtinP.get(key); return; }
    if (seenP.has(key)) { if (oldId && oldId !== seenP.get(key)) CUSTOM_ID_REMAP[oldId] = seenP.get(key); return; }
    q.id = oldId && !takenP.has(oldId) ? oldId : customIdFor('cp5-', key, takenP);
    takenP.add(q.id); seenP.set(key, q.id);
    CUSTOM_P5.push(q); PART5.push(q);
  });
}

(function normalizeData() {
  for (let i = WORDS.length - 1; i >= 0; i--) {
    const w = WORDS[i];
    if (!w || !w.word || !w.meaning) WORDS.splice(i, 1);
  }
  ensureIds(WORDS, 'w', 1, 3);

  for (let i = PART5.length - 1; i >= 0; i--) {
    const q = PART5[i];
    const valid = q && q.prompt && Array.isArray(q.options) && q.options.length
      && typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.options.length;
    if (!valid) { PART5.splice(i, 1); continue; }
    if (!q.explanation) q.explanation = '';
    if (!q.point) q.point = '문법';
  }
  ensureIds(PART5, 'p5-', 1, 2);
  loadCustomContent();
})();

const WORD_MAP = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const P5_MAP = Object.fromEntries(PART5.map((q) => [q.id, q]));
function posLabel(w) { return (w && (w.posLabel || POS_LABEL[w.pos])) || ''; }
const ALL_MODES = ['part5', 'vocab', 'mixed', 'review'];

/* ---- custom content: 추가·가져오기·삭제 ---- */
/* 현재 학습 풀과 겹치지 않는 '새' 단어/Part 5만 골라냅니다. (미리보기와 실제 반영에 함께 사용) */
function collectNewContent(rawWords, rawP5) {
  const seenW = new Set(WORDS.map(wordKeyOf));
  const seenP = new Set(PART5.map(p5KeyOf));
  const takenW = new Set(WORDS.map((w) => w.id));
  const takenP = new Set(PART5.map((q) => q.id));
  const words = [], part5 = [];
  let dupWords = 0, dupP5 = 0, invalid = 0;
  (Array.isArray(rawWords) ? rawWords : []).forEach((raw) => {
    const w = cleanCustomWord(raw);
    if (!w) { invalid += 1; return; }
    const key = wordKeyOf(w);
    if (seenW.has(key)) { dupWords += 1; return; }
    w.id = raw && typeof raw.id === 'string' && raw.id && !takenW.has(raw.id) ? raw.id : customIdFor('cw-', key, takenW);
    takenW.add(w.id); seenW.add(key); words.push(w);
  });
  (Array.isArray(rawP5) ? rawP5 : []).forEach((raw) => {
    const q = cleanCustomP5(raw);
    if (!q) { invalid += 1; return; }
    const key = p5KeyOf(q);
    if (seenP.has(key)) { dupP5 += 1; return; }
    q.id = raw && typeof raw.id === 'string' && raw.id && !takenP.has(raw.id) ? raw.id : customIdFor('cp5-', key, takenP);
    takenP.add(q.id); seenP.add(key); part5.push(q);
  });
  return { words, part5, dupWords, dupP5, invalid };
}
function applyNewContent(collected) {
  if (!collected || (!collected.words.length && !collected.part5.length)) return false;
  collected.words.forEach((w) => { CUSTOM_WORDS.push(w); WORDS.push(w); });
  collected.part5.forEach((q) => { CUSTOM_P5.push(q); PART5.push(q); });
  saveCustomStore();
  rebuildContentIndexes();
  return true;
}
function rebuildContentIndexes() {
  // WORD_MAP / P5_MAP은 const 객체라서 내용만 비우고 다시 채웁니다.
  Object.keys(WORD_MAP).forEach((k) => { delete WORD_MAP[k]; });
  WORDS.forEach((w) => { WORD_MAP[w.id] = w; });
  Object.keys(P5_MAP).forEach((k) => { delete P5_MAP[k]; });
  PART5.forEach((q) => { P5_MAP[q.id] = q; });
  wizardThCache = { pool: 0, th: null }; // 풀 크기가 바뀌면 등급 기준·등급표도 다시 계산
}
function addCustomWord(input) {
  const word = normTxt(input && input.word), meaning = normTxt(input && input.meaning);
  if (!word || !meaning) return { ok: false, msg: '단어와 뜻을 모두 입력해 주세요.' };
  const clean = cleanCustomWord(input);
  if (!clean) return { ok: false, msg: '단어와 뜻을 다시 확인해 주세요.' };
  const collected = collectNewContent([clean], []);
  if (!collected.words.length) return { ok: false, msg: '이미 학습 풀에 있는 단어예요.' };
  applyNewContent(collected);
  return { ok: true, item: collected.words[0] };
}
function addCustomP5(input) {
  const prompt = normTxt(input && input.prompt);
  if (!prompt) return { ok: false, msg: '문제 문장을 입력해 주세요.' };
  if (!/_{2,}/.test(prompt)) return { ok: false, msg: '빈칸 자리에 _____ (밑줄 2개 이상)를 넣어 주세요.' };
  const options = Array.isArray(input.options) ? input.options.map(normTxt) : [];
  if (options.length !== 4 || options.some((o) => !o)) return { ok: false, msg: '보기 4개를 모두 입력해 주세요.' };
  const answer = Number(input.answer);
  if (!Number.isInteger(answer) || answer < 0 || answer > 3) return { ok: false, msg: '정답 보기를 선택해 주세요.' };
  const clean = cleanCustomP5({ ...input, prompt, options, answer });
  if (!clean) return { ok: false, msg: '문제 내용을 다시 확인해 주세요.' };
  const collected = collectNewContent([], [clean]);
  if (!collected.part5.length) return { ok: false, msg: '이미 학습 풀에 있는 문제예요.' };
  applyNewContent(collected);
  return { ok: true, item: collected.part5[0] };
}
function removeCustomContent(kind, id) {
  const isP5 = kind === 'p5';
  const list = isP5 ? PART5 : WORDS;
  const custom = isP5 ? CUSTOM_P5 : CUSTOM_WORDS;
  const idx = custom.findIndex((x) => x.id === id);
  if (idx < 0) return null;
  const item = custom[idx];
  custom.splice(idx, 1);
  const j = list.findIndex((x) => x.id === id);
  if (j >= 0) list.splice(j, 1);
  // 이 항목의 학습 기록(통계·오답)도 함께 정리해 오답 개수와 목록이 어긋나지 않게 합니다.
  if (isP5) { delete state.questionStats[id]; delete state.wrongQuestions[id]; }
  else { delete state.wordStats[id]; delete state.wrongWords[id]; }
  saveCustomStore();
  rebuildContentIndexes();
  saveState();
  return item;
}
function buildContentPack() {
  return {
    app: 'toeic-lab', kind: CONTENT_KIND, format: 1, appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    words: CUSTOM_WORDS.map((w) => ({ ...w })),
    part5: CUSTOM_P5.map((q) => ({ ...q, options: [...q.options] })),
  };
}
function readContentPack(obj) {
  if (!obj || typeof obj !== 'object' || obj.kind !== CONTENT_KIND) throw new Error('콘텐츠 팩 파일이 아니에요.');
  const words = Array.isArray(obj.words) ? obj.words : [];
  const part5 = Array.isArray(obj.part5) ? obj.part5 : [];
  if (!words.length && !part5.length) throw new Error('콘텐츠 팩이 비어 있어요.');
  return { words, part5 };
}

/* ---- wizard rank system (20단계 마법사 등급: 모자 + Lv.19 검은 로브 + Lv.20 창세의 마법사) ----
   · 처음 보는 문제(첫 도전)를 맞혔을 때만 마력 +1. 이미 풀어본 문제의 정답은 마력이 오르지 않습니다.
   · 등급 기준은 현재 학습 풀(단어 + Part 5) 크기에 비례해 자동 계산되므로
     data-words6.js, data-part5-2.js 등으로 문제가 추가되면 기준도 함께 늘어납니다.
   · Lv.20 기준은 풀 크기의 100%. 0~100%를 20개 등급이 같은 간격(1/19)으로 나눕니다.
   · 현재 등급제(v3)에서 달성한 등급(state.levelHigh)은 기준이 늘어나도 내려가지 않습니다.
   · 예전 등급제(v1: 모든 정답 +1, v2: 50%·곡선 기준)로 저장된 최고 등급은 불러올 때
     현재 마력으로 계산한 등급에 맞춰 조정됩니다. */
const WIZARD_TIERS = [
  { name: '견습 마법사의 모자', short: '견습', en: 'Apprentice', color: '#a7b3c9', color2: '#5b6780', band: '#c8ff4d',
    desc: '마법의 첫걸음을 뗀 견습생. 정답을 하나씩 맞히며 마력을 모아요.' },
  { name: '회색 마법사의 모자', short: '회색', en: 'Gray Mage', color: '#9aa3b5', color2: '#4d5566', band: '#e2e8f0',
    desc: '기본 주문에 익숙해진 회색 마법사. 이제 페이스를 찾았어요.' },
  { name: '초록 마법사의 모자', short: '초록', en: 'Green Mage', color: '#4ade80', color2: '#15803d', band: '#ecfccb',
    desc: '초록빛 마력이 싹트는 단계. 어휘의 뿌리가 내려요.' },
  { name: '하늘 마법사의 모자', short: '하늘', en: 'Sky Mage', color: '#5cc8fb', color2: '#0369a1', band: '#e0f2fe',
    desc: '구름 위를 날 듯 가볍게. 문제를 보는 눈이 트였어요.' },
  { name: '파란 마법사의 모자', short: '파랑', en: 'Blue Mage', color: '#6b8cff', color2: '#1e3a8a', band: '#a5f3fc',
    desc: '깊은 바다처럼 넓은 어휘의 세계로 들어섰어요.' },
  { name: '보라 마법사의 모자', short: '보라', en: 'Violet Mage', color: '#c084fc', color2: '#6b21a8', band: '#f5d0fe',
    desc: '신비로운 보랏빛 마력이 손끝에 맴돌기 시작해요.' },
  { name: '노란 마법사의 모자', short: '노랑', en: 'Yellow Mage', color: '#fde047', color2: '#b45309', band: '#1f2937',
    desc: '눈부신 노란 모자. 실전 감각이 살아나는 단계예요.' },
  { name: '주황 마법사의 모자', short: '주황', en: 'Orange Mage', color: '#fdba74', color2: '#c2410c', band: '#fff7ed',
    desc: '불꽃처럼 타오르는 집중력으로 함정을 피해 가요.' },
  { name: '빨간 마법사의 모자', short: '빨강', en: 'Red Mage', color: '#f87171', color2: '#991b1b', band: '#fde68a',
    desc: '강렬한 빨강. 어려운 문제도 단숨에 풀어 버려요.' },
  { name: '장미 마법사의 모자', short: '장미', en: 'Rose Mage', color: '#fb7185', color2: '#9d174d', band: '#ffe4e6',
    desc: '장미빛 마력으로 헷갈리는 선택지도 우아하게 가려내요.' },
  { name: '별빛 마법사의 모자', short: '별빛', en: 'Starlight Mage', color: '#5eead4', color2: '#0f766e', band: '#ecfeff',
    stops: ['#99f6e4', '#2dd4bf', '#0f766e'],
    desc: '별의 조각을 모아 마력을 빚어내는 중급 마법사.' },
  { name: '달빛 마법사의 모자', short: '달빛', en: 'Moonlight Mage', color: '#a5b4fc', color2: '#4338ca', band: '#fef9c3',
    stops: ['#e0e7ff', '#a5b4fc', '#4338ca'],
    desc: '은은한 달빛 아래 고요한 집중력이 깊어져요.' },
  { name: '은빛 마법사의 모자', short: '은빛', en: 'Silver Mage', color: '#e2e8f0', color2: '#64748b', band: '#93c5fd',
    desc: '은빛처럼 또렷해진 지식. 흔들리던 부분이 단단해져요.' },
  { name: '황금 마법사의 모자', short: '황금', en: 'Gold Mage', color: '#fde68a', color2: '#b45309', band: '#7f1d1d',
    stops: ['#fef3c7', '#fbbf24', '#b45309'],
    desc: '황금빛 마력이 반짝이는 상급 마법사. 정답률이 빛나요.' },
  { name: '무지개 마법사의 모자', short: '무지개', en: 'Rainbow Mage', color: '#ff7eb6', color2: '#8b7bff', band: '#ffffff',
    stops: ['#ff7eb6', '#ffd166', '#4ade80', '#56ccf2', '#8b7bff'],
    desc: '일곱 빛깔 마력을 자유자재로 다루는 단계예요.' },
  { name: '폭풍 마법사의 모자', short: '폭풍', en: 'Storm Mage', color: '#818cf8', color2: '#312e81', band: '#67e8f9',
    desc: '천둥을 부리는 폭풍 마법사. 어떤 문제도 흔들림 없이.' },
  { name: '유성 마법사의 모자', short: '유성', en: 'Meteor Mage', color: '#fb923c', color2: '#7c2d12', band: '#fde68a',
    stops: ['#ffd166', '#fb923c', '#9a3412'],
    desc: '밤하늘을 가르는 유성처럼 빠르고 정확하게.' },
  { name: '태양 마법사의 모자', short: '태양', en: 'Sun Mage', color: '#fcd34d', color2: '#d97706', band: '#b45309',
    stops: ['#fffbeb', '#fcd34d', '#d97706'],
    desc: '태양의 마력을 품은 고위 마법사. 어휘가 온몸에 익었어요.' },
  { name: '검은 마법사의 로브', short: '검은', en: 'Black Robe', color: '#ef5a6c', color2: '#1a1226', band: '#f2c14e', robe: true, spark: '#ff8a8a',
    stops: ['#64509a', '#2e2248', '#0a0713'],
    desc: '붉은 눈빛이 어둠을 꿰뚫는 검은 로브. 금빛 자수가 흐르는 심연의 경지예요.' },
  { name: '창세의 마법사', short: '창세', en: 'Genesis', color: '#ffe08a', color2: '#6d4aff', band: '#7dd3fc', genesis: true, spark: '#fff6d6',
    stops: ['#ffffff', '#ffe29a', '#ff9ecb', '#8b7bff', '#4dd8ff'],
    desc: '모든 것의 시작에 닿은 자. 창세의 마력을 손에 쥐었어요.' }
];
const WIZARD_MAX_LEVEL = WIZARD_TIERS.length;
const WIZARD_MAX_FRAC = 1; // Lv.20 기준 = 학습 풀 크기의 100%

function wizardPoolSize() {
  return Math.max(1, (typeof WORDS !== 'undefined' ? WORDS.length : 0) + (typeof PART5 !== 'undefined' ? PART5.length : 0));
}
let wizardThCache = { pool: 0, th: null };
/* Lv.1 = 0마력, Lv.20 = 학습 풀 크기의 100%(모든 문제를 '처음 보는 문제'로 맞힌 분량).
   0~100% 구간을 20개 등급이 같은 폭으로 나눕니다.
   Lv.k 시작 = 반올림(최대 마력 × (k-1) / (20-1)) → 풀 876문제면 약 46마력마다 한 단계씩 오릅니다.
   문제가 추가되어 풀 크기가 바뀌면 모든 등급 기준이 자동으로 다시 계산됩니다. */
function wizardThresholds() {
  const pool = wizardPoolSize();
  if (wizardThCache.pool === pool && wizardThCache.th) return wizardThCache.th;
  const maxMana = Math.max(1, Math.round(pool * WIZARD_MAX_FRAC));
  const n = WIZARD_MAX_LEVEL;
  const th = [];
  for (let i = 0; i < n; i++) {
    th.push(i === 0 ? 0 : i === n - 1 ? maxMana : Math.round((maxMana * i) / (n - 1)));
  }
  wizardThCache = { pool, th };
  return th;
}
function levelFromMana(mana) {
  const th = wizardThresholds();
  const xp = Math.max(0, Math.floor(Number(mana) || 0));
  let lv = 1;
  for (let i = 1; i < th.length; i++) { if (xp >= th[i]) lv = i + 1; else break; }
  return lv;
}
function wizardTier(level) {
  return WIZARD_TIERS[Math.max(0, Math.min(WIZARD_MAX_LEVEL - 1, (Number(level) || 1) - 1))];
}
function wizardSparkCount(level) {
  return Math.min(5, Math.max(0, Math.round((level - 3) / 3.3)));
}

/* ---- state ---- */
function defaultState() {
  return { version: STATE_VERSION, sessions: [], wrongWords: {}, wrongQuestions: {}, wordStats: {}, questionStats: {}, mana: 0, levelHigh: 1, backupAt: 0 };
}
/* 학습 통계에서 '첫 도전에 맞힌 문제 수'를 셉니다.
   한 번이라도 틀린 기록(오답함)이 있으면 첫 도전 정답이 아니므로 제외합니다.
   단, 정답을 맞힌 뒤 복습용으로 직접 저장한 항목(manual)은 오답 이력이 아니므로 포함합니다. */
function firstTryCorrectCount(st) {
  let n = 0;
  [['wordStats', 'wrongWords'], ['questionStats', 'wrongQuestions']].forEach(([statsKey, wrongKey]) => {
    const stats = st[statsKey] || {};
    const wrong = st[wrongKey] || {};
    Object.keys(stats).forEach((id) => {
      const rec = stats[id];
      const w = wrong[id];
      if (rec && Number(rec.correct) > 0 && (!w || w.manual)) n += 1;
    });
  });
  return n;
}
/* 오답함 항목(실제 오답 기록 또는 복습용 수동 저장) 두 개를 합칩니다.
   count 0 · manual 항목은 실제로 틀린 적 없이 '복습용으로 저장'만 한 상태입니다. */
function mergeWrongEntry(a, b) {
  if (!a) return b ? { ...b } : null;
  if (!b) return { ...a };
  const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const realA = n(a.count) > 0 || !a.manual;
  const realB = n(b.count) > 0 || !b.manual;
  const count = Math.max(realA ? Math.max(1, n(a.count)) : 0, realB ? Math.max(1, n(b.count)) : 0);
  const rec = { count, lastAt: Math.max(n(a.lastAt), n(b.lastAt)), needsReview: !!(a.needsReview || b.needsReview) };
  if (count === 0) rec.manual = true;
  const cleared = Math.max(n(a.clearedAt), n(b.clearedAt));
  if (cleared) rec.clearedAt = cleared;
  return rec;
}
/* 추가 콘텐츠가 나중에 내장 데이터로 편입되면 옛 id로 쌓인 학습 기록을 내장 id로 옮깁니다. */
function remapStateIds(st, remap) {
  const oldIds = Object.keys(remap);
  if (!oldIds.length) return st;
  const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const moveStats = (map) => {
    if (!map || typeof map !== 'object') return;
    oldIds.forEach((oldId) => {
      if (!Object.prototype.hasOwnProperty.call(map, oldId)) return;
      const to = remap[oldId];
      const a = to && to !== oldId ? map[to] : null;
      const b = map[oldId];
      if (to && to !== oldId) {
        map[to] = a
          ? { attempts: n(a.attempts) + n(b.attempts), correct: n(a.correct) + n(b.correct), lastSeen: Math.max(n(a.lastSeen), n(b.lastSeen)) }
          : { attempts: n(b.attempts), correct: n(b.correct), lastSeen: n(b.lastSeen) };
      }
      delete map[oldId];
    });
  };
  const moveWrong = (map) => {
    if (!map || typeof map !== 'object') return;
    oldIds.forEach((oldId) => {
      if (!Object.prototype.hasOwnProperty.call(map, oldId)) return;
      const to = remap[oldId];
      const a = to && to !== oldId ? map[to] : null;
      const b = map[oldId];
      if (to && to !== oldId) {
        map[to] = a ? mergeWrongEntry(a, b) : { ...b };
      }
      delete map[oldId];
    });
  };
  moveStats(st.wordStats); moveStats(st.questionStats);
  moveWrong(st.wrongWords); moveWrong(st.wrongQuestions);
  return st;
}
function remapCustomIds(st) {
  remapStateIds(st, CUSTOM_ID_REMAP);
}
/* state.version 3(현재): 등급제 개편(100%·20구간) 후 예전 최고 등급을 현재 마력 기준으로 재조정.
   · 마력: v2 이상은 그대로 보존(+)하고, v1 이하(정답 1개 = 마력 1) 또는 마력 필드가 없던 기록은
     학습 기록에서 '첫 도전에 맞힌 문제 수'를 다시 계산해 새 규칙의 마력으로 이어받습니다.
   · 최고 등급(levelHigh): v3부터는 달성한 등급을 유지(+)하되, 예전 등급제(v1·v2)의 기록은
     지금 마력으로 계산한 등급과 맞지 않을 수 있으므로 현재 기준 등급으로 맞춥니다. */
function normalizeWizardState(st, raw) {
  st.sessions = Array.isArray(st.sessions) ? st.sessions : [];
  remapCustomIds(st);
  const rawVer = raw ? Number(raw.version) || 0 : 0;
  const hasMana = raw && typeof raw.mana === 'number' && Number.isFinite(raw.mana);
  const keepMana = rawVer >= MANA_RULE_VERSION && hasMana;
  st.mana = keepMana ? Math.max(0, Math.floor(raw.mana)) : firstTryCorrectCount(st);
  const computed = levelFromMana(st.mana);
  const prevHigh = raw && typeof raw.levelHigh === 'number' && Number.isFinite(raw.levelHigh) ? Math.floor(raw.levelHigh) : 0;
  const keepHigh = rawVer >= STATE_VERSION ? prevHigh : 0; // 현행 등급제에서 달성한 등급만 유지
  st.levelHigh = Math.min(WIZARD_MAX_LEVEL, Math.max(1, computed, keepHigh));
  st.version = STATE_VERSION;
  st.backupAt = raw && typeof raw.backupAt === 'number' && Number.isFinite(raw.backupAt) ? Math.max(0, Math.floor(raw.backupAt)) : 0;
  return st;
}
let pendingLevelNotice = null; // 예전 등급제 기록이 현재 마력 기준 등급으로 조정되면 앱 시작 시 한 번 안내
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        ...base, ...parsed,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        wrongWords: parsed.wrongWords || {},
        wrongQuestions: parsed.wrongQuestions || {},
        wordStats: parsed.wordStats || {},
        questionStats: parsed.questionStats || {},
      };
      const prevVer = Number(parsed.version) || 0;
      const prevLevel = Math.min(WIZARD_MAX_LEVEL, Math.max(1, Math.floor(Number(parsed.levelHigh) || 1)));
      const st = normalizeWizardState(merged, parsed);
      // 마이그레이션 결과를 즉시 저장해 다음 실행부터 같은 조정이 반복되지 않게 합니다.
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) { /* 저장 실패 시에도 메모리 상태는 유지 */ }
      if (prevVer < STATE_VERSION && prevLevel > st.levelHigh) pendingLevelNotice = { from: prevLevel, to: st.levelHigh };
      return st;
    }
  } catch (err) { console.warn('상태 불러오기 실패', err); }
  return defaultState();
}
let state = loadState();
function wizardInfo() {
  const thresholds = wizardThresholds();
  const xp = Math.max(0, Math.floor(Number(state.mana) || 0));
  const computed = levelFromMana(xp);
  const high = Math.min(WIZARD_MAX_LEVEL, Math.max(1, Math.floor(Number(state.levelHigh) || 1)));
  const level = Math.max(computed, high);
  const tier = wizardTier(level);
  const cur = thresholds[level - 1];
  const next = level < WIZARD_MAX_LEVEL ? thresholds[level] : null;
  const nextTier = level < WIZARD_MAX_LEVEL ? wizardTier(level + 1) : null;
  const span = next === null ? 1 : Math.max(1, next - cur);
  const into = next === null ? span : Math.max(0, Math.min(span, xp - cur));
  const remain = next === null ? 0 : Math.max(0, next - xp);
  const pct = next === null ? 100 : Math.max(0, Math.min(100, Math.round((into / span) * 100)));
  return { level, computed, high, tier, nextTier, thresholds, xp, pool: wizardPoolSize(), cur, next, into, span, remain, pct, isMax: next === null };
}

/* 등급별 아트워크 SVG — 기본은 마법사 모자, Lv.19는 검은 로브, Lv.20은 궤도 링·별이 감도는 창세의 모자 */
let wizardArtSeq = 0;
function tierArtSVG(tier, opts) {
  opts = opts || {};
  const uid = 'tierg' + (++wizardArtSeq);
  const stopsArr = (tier.stops && tier.stops.length) ? tier.stops : [tier.color, tier.color2];
  const stops = stopsArr.map((c, i) => `<stop offset="${stopsArr.length === 1 ? 0 : Math.round((i / (stopsArr.length - 1)) * 100)}%" stop-color="${c}"/>`).join('');
  const deep = tier.color2 || stopsArr[stopsArr.length - 1];
  const sparks = opts.sparks === undefined ? wizardSparkCount(opts.level || 1) : opts.sparks;
  const sparkPts = [[15, 32, 1], [126, 22, 0.8], [24, 68, 0.62], [127, 64, 0.9], [108, 5, 0.62]];
  const sparkColor = tier.spark || '#fff3b0';
  const sparkHTML = sparks > 0 ? sparkPts.slice(0, sparks).map((p, i) => `<path class="hat-spark hs${i}" d="M0-6Q.8-.8 6 0 .8.8 0 6 -.8.8-6 0 -.8-.8 0-6Z" transform="translate(${p[0]} ${p[1]}) scale(${p[2]})" fill="${sparkColor}"/>`).join('') : '';
  const cls = 'hat-svg' + (tier.robe ? ' robe-svg' : '') + (tier.genesis ? ' genesis-svg' : '') + (opts.cls ? ' ' + opts.cls : '');

  if (tier.robe) {
    // 검은 마법사의 로브: 뾰족한 후드(칠흑의 내부 + 붉은 눈빛), 금빛 후드 테두리·자수, 뾰족 깃, 떠 있는 너덜너덜한 밑단
    return `<svg class="${cls}" viewBox="0 0 140 132" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${uid}" x1="0.2" y1="0" x2="0.8" y2="1">${stops}</linearGradient>
      <radialGradient id="${uid}a" cx="0.5" cy="0.46" r="0.56"><stop offset="0%" stop-color="${tier.color}" stop-opacity="0.42"/><stop offset="100%" stop-color="${deep}" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="70" cy="64" rx="58" ry="54" fill="url(#${uid}a)"/>
    <ellipse cx="70" cy="124" rx="30" ry="3.5" fill="#000" opacity="0.4"/>
    <path d="M55 52 C42 46 28 40 14 28 C20 44 33 57 50 65 Z" fill="url(#${uid})"/>
    <path d="M85 52 C98 46 112 40 126 28 C120 44 107 57 90 65 Z" fill="url(#${uid})"/>
    <path d="M54 58 C42 64 29 77 15 97 L30 106 C38 89 47 76 59 68 Z" fill="url(#${uid})"/>
    <path d="M86 58 C98 64 111 77 125 97 L110 106 C102 89 93 76 81 68 Z" fill="url(#${uid})"/>
    <path d="M15 97 L30 106 L33 100 L18 91 Z" fill="${tier.band}"/>
    <path d="M125 97 L110 106 L107 100 L122 91 Z" fill="${tier.band}"/>
    <path d="M50 56 C40 74 28 94 13 111 L24 107 L19 120 L35 113 L40 124 L53 114 L60 125 L70 115 L80 125 L87 114 L100 124 L105 113 L121 120 L116 107 L127 111 C112 94 100 74 90 56 Z" fill="url(#${uid})"/>
    <path d="M56 72 C52 85 46 99 39 111" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="3" stroke-linecap="round"/>
    <path d="M84 72 C88 85 94 99 101 111" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="3" stroke-linecap="round"/>
    <path d="M43 60 C41 42 50 26 62 14 C66 10 70 5 73 1 C76 8 83 14 88 21 C96 31 99 45 97 60 Z" fill="url(#${uid})"/>
    <path d="M45 59 C43 42 52 27 63 15 C67 11 70 6 73 2" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M54 60 C52 42 60 27 72 20 C84 27 92 42 90 60 C82 64 62 64 54 60 Z" fill="#06040c"/>
    <ellipse cx="72" cy="43.5" rx="13" ry="6.5" fill="#ff2e43" opacity="0.22"/>
    <path d="M60.5 40.4 C63.6 39.4 67.6 41.2 70 44 C66.2 45.2 62.2 43.8 60.5 40.4 Z" fill="#ff3b4f"/>
    <path d="M83.5 40.4 C80.4 39.4 76.4 41.2 74 44 C77.8 45.2 81.8 43.8 83.5 40.4 Z" fill="#ff3b4f"/>
    <path d="M63.4 41.5 C65.3 41.2 67.3 42.1 68.6 43.5 C66.6 43.8 64.5 43 63.4 41.5 Z" fill="#ffe1d6" opacity="0.85"/>
    <path d="M80.6 41.5 C78.7 41.2 76.7 42.1 75.4 43.5 C77.4 43.8 79.5 43 80.6 41.5 Z" fill="#ffe1d6" opacity="0.85"/>
    <path d="M54 60 C52 42 60 27 72 20 C84 27 92 42 90 60" fill="none" stroke="${tier.band}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M0-7Q1-1 7 0 1 1 0 7 -1 1-7 0 -1-1 0-7Z" transform="translate(73 11) scale(.62)" fill="${tier.band}"/>
    <path d="M62 63 C59 78 56 94 51 109" fill="none" stroke="${tier.band}" stroke-width="1.5" opacity="0.82" stroke-linecap="round"/>
    <path d="M78 63 C81 78 84 94 89 109" fill="none" stroke="${tier.band}" stroke-width="1.5" opacity="0.82" stroke-linecap="round"/>
    <path d="M70 69 L70 111" fill="none" stroke="${tier.band}" stroke-width="1.6" opacity="0.9"/>
    <path d="M70 73 l2.6 3.6 -2.6 3.6 -2.6 -3.6Z" fill="${tier.band}"/>
    <path d="M70 83 l2.6 3.6 -2.6 3.6 -2.6 -3.6Z" fill="${tier.band}"/>
    <path d="M70 93 l2.6 3.6 -2.6 3.6 -2.6 -3.6Z" fill="${tier.band}"/>
    <path d="M70 103 l2.2 3 -2.2 3 -2.2 -3Z" fill="${tier.band}"/>
    <path d="M70 61 72.1 64.9 76 66 72.1 67.1 70 71 67.9 67.1 64 66 67.9 64.9Z" fill="#ffe6a3"/>
    <path d="M17 111 Q24 115 31 110" fill="none" stroke="${tier.band}" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
    <path d="M123 111 Q116 115 109 110" fill="none" stroke="${tier.band}" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
    <circle cx="22" cy="82" r="1.5" fill="${tier.spark || '#ff8a8a'}" opacity="0.75"/>
    <circle cx="119" cy="74" r="1.2" fill="${tier.spark || '#ff8a8a'}" opacity="0.65"/>
    <circle cx="30" cy="120" r="1.3" fill="#ffb07a" opacity="0.7"/>
    <circle cx="111" cy="118" r="1.4" fill="#ffb07a" opacity="0.6"/>
  </svg>`;
  }

  const genesis = !!tier.genesis;
  const genesisBack = genesis
    ? `<circle cx="68" cy="66" r="52" fill="none" stroke="rgba(255,236,170,0.32)" stroke-width="1.3" stroke-dasharray="1.5 6.5" stroke-linecap="round"/>
    <ellipse cx="68" cy="66" rx="56" ry="20" fill="none" stroke="rgba(125,211,252,0.34)" stroke-width="1.3" transform="rotate(-24 68 66)"/>`
    : '';
  const genesisFront = genesis
    ? `<ellipse cx="99" cy="10" rx="15" ry="4.8" fill="none" stroke="#fff3b0" stroke-width="2.2" transform="rotate(-18 99 10)" opacity="0.92"/>
    <path d="M0-7Q1-1 7 0 1 1 0 7 -1 1-7 0 -1-1 0-7Z" transform="translate(60 62) scale(.85)" fill="#fffdf0"/>
    <path d="M0-7Q1-1 7 0 1 1 0 7 -1 1-7 0 -1-1 0-7Z" transform="translate(80 32) scale(.5)" fill="#fffdf0" opacity="0.9"/>`
    : '';
  return `<svg class="${cls}" viewBox="0 0 140 132" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${uid}" x1="0.85" y1="0" x2="0.2" y2="1">${stops}</linearGradient></defs>
    ${sparkHTML}
    ${genesisBack}
    <ellipse cx="66" cy="106" rx="50" ry="9" fill="rgba(0,0,0,0.28)"/>
    <ellipse cx="66" cy="98" rx="58" ry="14" fill="${deep}"/>
    <ellipse cx="66" cy="96.5" rx="55" ry="11" fill="${tier.color}" opacity="0.4"/>
    <path d="M32 95 C38 66 56 38 86 11 C96 2 110 8 107 23 C99 16 91 20 88 34 C84 56 94 78 99 95 Z" fill="url(#${uid})"/>
    <path d="M58 48 C62 38 70 26 80 15 C74 27 72 38 76 49 C73 43 63 42 58 48 Z" fill="rgba(255,255,255,0.16)"/>
    <path d="M33 83 Q66 92.5 96.5 83 L99 95 L32 95 Z" fill="${tier.band}"/>
    <path d="M33 83 Q66 92.5 96.5 83" fill="none" stroke="rgba(0,0,0,0.22)" stroke-width="1.4"/>
    <path d="M66 82.5 68.1 87.3 73.3 87.8 69.3 91.2 70.6 96.2 66 93.5 61.4 96.2 62.7 91.2 58.7 87.8 63.9 87.3Z" fill="#fff7cc" stroke="rgba(0,0,0,0.3)" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M14 101 Q66 113 118 101" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-linecap="round"/>
    ${genesisFront}
  </svg>`;
}
let storageOK = true;
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (err) { storageOK = false; }
}

/* ---- backup / restore / merge (학습 데이터 보존·이동) ---- */
function sessionsAccuracy(sessions) {
  const total = sessions.reduce((a, s) => a + (Number(s && s.total) || 0), 0);
  const correct = sessions.reduce((a, s) => a + (Number(s && s.correct) || 0), 0);
  return total ? Math.round((correct / total) * 100) : 0;
}
function sanitizeState(raw) {
  const st = defaultState();
  if (!raw || typeof raw !== 'object') return st;
  const n = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const safeKey = (id) => id && id !== '__proto__' && id !== 'prototype' && id !== 'constructor';
  if (Array.isArray(raw.sessions)) {
    st.sessions = raw.sessions.filter((s) => s && typeof s === 'object').map((s) => {
      const total = Math.max(0, Math.floor(n(s.total)));
      const correct = Math.max(0, Math.min(total, Math.floor(n(s.correct))));
      return {
        id: typeof s.id === 'string' && s.id ? s.id : 's' + Math.floor(n(s.ts)).toString(36) + Math.random().toString(36).slice(2, 6),
        ts: n(s.ts), mode: typeof s.mode === 'string' ? s.mode : 'mixed', source: typeof s.source === 'string' ? s.source : 'mode',
        total, correct, accuracy: total ? Math.round((correct / total) * 100) : 0, durationMs: Math.max(0, Math.floor(n(s.durationMs))),
      };
    });
  }
  const cleanStats = (src) => {
    const out = {};
    if (src && typeof src === 'object') Object.keys(src).forEach((id) => {
      const r = src[id];
      if (!safeKey(id) || !r || typeof r !== 'object') return;
      const attempts = Math.max(0, Math.floor(n(r.attempts)));
      const correct = Math.max(0, Math.min(attempts, Math.floor(n(r.correct))));
      out[id] = { attempts, correct, lastSeen: n(r.lastSeen) };
    });
    return out;
  };
  const cleanWrong = (src) => {
    const out = {};
    if (src && typeof src === 'object') Object.keys(src).forEach((id) => {
      const r = src[id];
      if (!safeKey(id) || !r || typeof r !== 'object') return;
      const rawCount = Math.floor(n(r.count, NaN));
      const manual = rawCount === 0 && !!r.manual;
      const rec = { count: manual ? 0 : Math.max(1, Number.isFinite(rawCount) ? rawCount : 1), lastAt: n(r.lastAt), needsReview: !!r.needsReview };
      if (manual) rec.manual = true;
      if (typeof r.clearedAt === 'number' && Number.isFinite(r.clearedAt)) rec.clearedAt = r.clearedAt;
      out[id] = rec;
    });
    return out;
  };
  st.wordStats = cleanStats(raw.wordStats);
  st.questionStats = cleanStats(raw.questionStats);
  st.wrongWords = cleanWrong(raw.wrongWords);
  st.wrongQuestions = cleanWrong(raw.wrongQuestions);
  st.mana = Math.max(0, Math.floor(n(raw.mana)));
  st.levelHigh = Math.max(1, Math.floor(n(raw.levelHigh, 1)));
  st.backupAt = Math.max(0, Math.floor(n(raw.backupAt)));
  return normalizeWizardState(st, raw);
}
function buildBackupPayload() {
  return {
    app: 'toeic-lab', kind: BACKUP_KIND, format: 2, appVersion: APP_VERSION,
    exportedAt: new Date().toISOString(),
    state: JSON.parse(JSON.stringify(state)),
    custom: { words: CUSTOM_WORDS.map((w) => ({ ...w })), part5: CUSTOM_P5.map((q) => ({ ...q, options: [...q.options] })) },
  };
}
/* 백업 JSON을 검사·정리해 { state, custom, exportedAt, appVersion }으로 돌려줍니다. */
function readBackupPayload(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('백업 파일 형식이 아니에요.');
  if (obj.kind && obj.kind !== BACKUP_KIND) throw new Error('학습 데이터 백업 파일이 아니에요.');
  const src = obj.kind === BACKUP_KIND ? obj.state : obj; // kind 없는 수동 백업도 허용
  if (!src || typeof src !== 'object' || Array.isArray(src)) throw new Error('백업 파일에 학습 데이터가 없어요.');
  const looksLikeState = ['sessions', 'wordStats', 'questionStats', 'wrongWords', 'wrongQuestions', 'mana'].some((k) => k in src);
  if (!looksLikeState) throw new Error('백업 파일에 학습 데이터가 없어요.');
  const custom = obj.kind === BACKUP_KIND && obj.custom && typeof obj.custom === 'object'
    ? { words: Array.isArray(obj.custom.words) ? obj.custom.words : [], part5: Array.isArray(obj.custom.part5) ? obj.custom.part5 : [] }
    : { words: [], part5: [] };
  // 백업에 담긴 추가 콘텐츠가 지금 앱의 내장/보유 콘텐츠와 같으면, 옛 id로 남은 학습 기록을 현재 id로 옮깁니다.
  const canonW = new Map(WORDS.map((w) => [wordKeyOf(w), w.id]));
  const canonP = new Map(PART5.map((q) => [p5KeyOf(q), q.id]));
  const remap = {};
  custom.words.forEach((raw) => {
    const w = cleanCustomWord(raw);
    const id = w && canonW.get(wordKeyOf(w));
    if (id && raw && typeof raw.id === 'string' && raw.id && raw.id !== id) remap[raw.id] = id;
  });
  custom.part5.forEach((raw) => {
    const q = cleanCustomP5(raw);
    const id = q && canonP.get(p5KeyOf(q));
    if (id && raw && typeof raw.id === 'string' && raw.id && raw.id !== id) remap[raw.id] = id;
  });
  const st = sanitizeState(remapStateIds(JSON.parse(JSON.stringify(src)), remap));
  const empty = !st.sessions.length && !st.mana && st.levelHigh <= 1
    && !Object.keys(st.wordStats).length && !Object.keys(st.questionStats).length
    && !Object.keys(st.wrongWords).length && !Object.keys(st.wrongQuestions).length
    && !custom.words.length && !custom.part5.length;
  if (empty) throw new Error('비어 있는 백업 파일이에요.');
  return { state: st, custom, exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : '', appVersion: typeof obj.appVersion === 'string' ? obj.appVersion : '' };
}
/* 두 학습 상태를 합칩니다.
   · 세션: id 기준 중복 제거 후 시간순
   · 통계: 합산 / 오답함: 큰 횟수·최근 시각, 둘 중 하나라도 복습 필요면 유지
   · 마력: 두 기록 중 '첫 도전에 맞힌' 항목의 합집합(같은 항목은 한 번만) → 부풀리지 않고 다시 계산
   · 최고 등급: 합친 마력으로 계산한 등급과 두 기록의 최고 등급 중 가장 높은 값
     (가져오는 백업의 예전 등급제 기록은 readBackupPayload에서 이미 현재 기준으로 조정된 뒤 합칩니다) */
function mergeStates(cur, imp) {
  const now = Date.now();
  const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const out = defaultState();
  const sMap = new Map();
  [...cur.sessions, ...imp.sessions].forEach((s) => {
    const id = s.id || ('s' + n(s.ts).toString(36) + Math.random().toString(36).slice(2, 6));
    if (!sMap.has(id)) sMap.set(id, { ...s, id });
  });
  out.sessions = [...sMap.values()].sort((a, b) => n(a.ts) - n(b.ts));
  const mergeStats = (a, b) => {
    const res = {};
    const ids = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    ids.forEach((id) => {
      const x = a && a[id], y = b && b[id];
      if (x && y) res[id] = { attempts: x.attempts + y.attempts, correct: x.correct + y.correct, lastSeen: Math.max(x.lastSeen, y.lastSeen) };
      else res[id] = { ...(x || y) };
    });
    return res;
  };
  out.wordStats = mergeStats(cur.wordStats, imp.wordStats);
  out.questionStats = mergeStats(cur.questionStats, imp.questionStats);
  const mergeWrong = (a, b) => {
    const res = {};
    const ids = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    ids.forEach((id) => {
      const x = a && a[id], y = b && b[id];
      res[id] = x && y ? mergeWrongEntry(x, y) : { ...(x || y) };
    });
    return res;
  };
  out.wrongWords = mergeWrong(cur.wrongWords, imp.wrongWords);
  out.wrongQuestions = mergeWrong(cur.wrongQuestions, imp.wrongQuestions);
  const firstOk = (st, statsKey, wrongKey, id) => {
    const rec = st[statsKey] && st[statsKey][id];
    const w = st[wrongKey] && st[wrongKey][id];
    return !!(rec && rec.correct > 0 && (!w || w.manual));
  };
  let mana = 0;
  [['wordStats', 'wrongWords'], ['questionStats', 'wrongQuestions']].forEach(([statsKey, wrongKey]) => {
    const ids = new Set([...Object.keys(cur[statsKey] || {}), ...Object.keys(imp[statsKey] || {})]);
    ids.forEach((id) => { if (firstOk(cur, statsKey, wrongKey, id) || firstOk(imp, statsKey, wrongKey, id)) mana += 1; });
  });
  out.mana = mana;
  const computed = levelFromMana(mana);
  out.levelHigh = Math.min(WIZARD_MAX_LEVEL, Math.max(1, computed, n(cur.levelHigh), n(imp.levelHigh)));
  out.backupAt = Math.max(n(cur.backupAt), n(imp.backupAt), now);
  out.version = STATE_VERSION;
  return out;
}

const ui = {
  view: 'home',
  chartFilter: 'all',
  chartHover: null,
  attendanceMonth: null,
  vaultTab: 'words',
  vaultFilter: 'all',
  quiz: null,
  result: null,
  importPreview: null,
  contentOpen: false,
};

/* ---- helpers ---- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* 홈 화면에 설치한 앱(standalone)으로 실행 중인지 확인합니다. */
function isStandaloneMode() {
  try {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
  } catch (err) { /* noop */ }
  return !!(typeof navigator !== 'undefined' && navigator.standalone === true);
}
function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints) > 1);
}
/* PWA 설치·공유는 https(또는 localhost) 보안 컨텍스트에서만 동작합니다. */
function isSecureWebContext() {
  if (typeof location === 'undefined') return false;
  if (location.protocol === 'https:') return true;
  return location.protocol === 'http:' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function weightedIndex(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}
function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
function calcStreak() {
  const days = new Set(state.sessions.map((s) => dayKey(s.ts)));
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(d.getTime()))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}
function computeStats() {
  const sessions = state.sessions;
  const totalQ = sessions.reduce((a, s) => a + s.total, 0);
  const totalC = sessions.reduce((a, s) => a + s.correct, 0);
  const acc = totalQ ? Math.round((totalC / totalQ) * 100) : 0;
  const wrongWordsAll = Object.keys(state.wrongWords).length;
  const dueWords = Object.values(state.wrongWords).filter((w) => w.needsReview).length;
  const wrongQuestionsAll = Object.keys(state.wrongQuestions).length;
  const dueQuestions = Object.values(state.wrongQuestions).filter((q) => q.needsReview).length;
  return { totalQ, totalC, acc, wrongWordsAll, dueWords, wrongQuestionsAll, dueQuestions, streak: calcStreak(), sessionCount: sessions.length };
}
function fmtDuration(ms) {
  const sec = Math.max(1, Math.round(ms / 1000));
  if (sec < 60) return `${sec}초`;
  const m = Math.floor(sec / 60), s = sec % 60;
  return s ? `${m}분 ${s}초` : `${m}분`;
}
function fmtDateTime(ts) {
  const d = new Date(ts);
  const mm = d.getMonth() + 1, dd = d.getDate();
  const hh = String(d.getHours()).padStart(2, '0'), mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}
function sessionLabel(q) {
  if (!q) return '';
  if (q.source === 'vault-words') return '오답 단어함';
  if (q.source === 'vault-p5') return 'Part 5 오답 복습';
  if (q.source === 'retry' || q.mode === 'review') return '오답 다시 풀기';
  return MODE_META[q.mode] ? MODE_META[q.mode].name : '';
}
function sessionColor(q) {
  if (q.source === 'vault-words') return MODE_META.vocab.color;
  if (q.source === 'vault-p5') return MODE_META.part5.color;
  return (MODE_META[q.mode] || MODE_META.mixed).color;
}

/* ---- question selection ---- */
function pickVocabWords(count) {
  const all = WORDS.filter((w) => w && w.id);
  const due = all
    .filter((w) => state.wrongWords[w.id] && state.wrongWords[w.id].needsReview)
    .sort((a, b) => state.wrongWords[b.id].count - state.wrongWords[a.id].count);
  const chosen = due.slice(0, count);
  const ids = new Set(chosen.map((w) => w.id));
  const rest = all.filter((w) => !ids.has(w.id));
  while (chosen.length < count && rest.length) {
    const now = Date.now();
    const weights = rest.map((w) => {
      const st = state.wordStats[w.id];
      const ww = state.wrongWords[w.id];
      let weight = 1;
      if (!st) weight += 2.5;
      else {
        const accRate = st.attempts ? st.correct / st.attempts : 0;
        weight += (1 - accRate) * 1.5;
        if (now - st.lastSeen < 30 * 60000) weight *= 0.4;
      }
      if (ww) weight += Math.min(ww.count, 5) * 1.2;
      return weight;
    });
    const idx = weightedIndex(weights);
    chosen.push(rest[idx]);
    rest.splice(idx, 1);
  }
  return chosen;
}

function pickPart5(count) {
  const due = PART5
    .filter((q) => state.wrongQuestions[q.id] && state.wrongQuestions[q.id].needsReview)
    .sort((a, b) => state.wrongQuestions[b.id].count - state.wrongQuestions[a.id].count);
  const chosen = due.slice(0, count);
  const ids = new Set(chosen.map((q) => q.id));
  const rest = PART5.filter((q) => !ids.has(q.id));
  while (chosen.length < count && rest.length) {
    const now = Date.now();
    const weights = rest.map((q) => {
      const st = state.questionStats[q.id];
      const wq = state.wrongQuestions[q.id];
      let weight = 1;
      if (!st) weight += 3;
      else {
        const accRate = st.attempts ? st.correct / st.attempts : 0;
        weight += (1 - accRate) * 1.5;
        if (now - st.lastSeen < 30 * 60000) weight *= 0.35;
      }
      if (wq) weight += Math.min(wq.count, 5) * 1.2;
      return weight;
    });
    const idx = weightedIndex(weights);
    chosen.push(rest[idx]);
    rest.splice(idx, 1);
  }
  return chosen;
}

/* ---- question builders ---- */
function buildVocabQuestion(word) {
  const direction = Math.random() < 0.55 ? 'en2ko' : 'ko2en';
  const pool = WORDS.filter((w) => w && w.id && w.id !== word.id && w.meaning !== word.meaning && !(word.group && w.group === word.group));
  const candidates = [...shuffle(pool.filter((w) => w.pos === word.pos)), ...shuffle(pool.filter((w) => w.pos !== word.pos))];
  const correctText = direction === 'en2ko' ? word.meaning : word.word;
  const seen = new Set([correctText]);
  const distractors = [];
  for (const w of candidates) {
    const text = direction === 'en2ko' ? w.meaning : w.word;
    if (!text || seen.has(text)) continue;
    seen.add(text);
    distractors.push(text);
    if (distractors.length === 3) break;
  }
  const options = shuffle([correctText, ...distractors]);
  return {
    id: word.id,
    kind: 'vocab',
    direction,
    point: '어휘',
    prompt: direction === 'en2ko' ? word.word : word.meaning,
    promptSub: `${posLabel(word)} · ${direction === 'en2ko' ? '뜻을 고르세요' : '알맞은 단어를 고르세요'}`,
    speakText: direction === 'en2ko' ? word.word : null,
    options,
    answer: options.indexOf(correctText),
  };
}
function buildPart5Question(q) {
  return {
    id: q.id,
    kind: 'part5',
    point: q.point,
    prompt: q.prompt,
    promptSub: `PART 5 · ${q.point}`,
    speakText: null,
    options: [...q.options],
    answer: q.answer,
  };
}
const prepareVocab = (words) => words.map(buildVocabQuestion);
const preparePart5 = (qs) => qs.map(buildPart5Question);

function buildModeQuestions(mode) {
  if (mode === 'part5') return preparePart5(pickPart5(PART5_PER_SESSION));
  if (mode === 'vocab') return prepareVocab(pickVocabWords(VOCAB_PER_SESSION));
  return shuffle([...prepareVocab(pickVocabWords(MIXED_VOCAB)), ...preparePart5(pickPart5(MIXED_PART5))]);
}

/* ---- quiz flow ---- */
function startQuiz({ mode, source = 'mode', questions, baseMode }) {
  if (!questions || !questions.length) { toast('학습할 문제가 없어요.'); return; }
  ui.quiz = {
    mode, source,
    baseMode: baseMode || (mode === 'review' ? 'review' : mode),
    questions, index: 0, answers: [], locked: false, startedAt: Date.now(),
    startLevel: wizardInfo().level, levelUp: null, manaGained: 0,
  };
  ui.result = null;
  ui.view = 'quiz';
  renderApp();
  window.scrollTo(0, 0);
}
function startMode(mode) {
  startQuiz({ mode, source: 'mode', questions: buildModeQuestions(mode), baseMode: mode });
}
function startVault(kind) {
  if (kind === 'words') {
    const entries = Object.entries(state.wrongWords)
      .map(([id, info]) => ({ w: WORD_MAP[id], info }))
      .filter((x) => x.w)
      .sort((a, b) => (Number(b.info.needsReview) - Number(a.info.needsReview)) || (b.info.count - a.info.count) || (b.info.lastAt - a.info.lastAt));
    if (!entries.length) { toast('오답 단어함이 비어 있어요.'); return; }
    const words = entries.slice(0, VOCAB_PER_SESSION).map((x) => x.w);
    startQuiz({ mode: 'vocab', source: 'vault-words', questions: prepareVocab(shuffle(words)), baseMode: 'vocab' });
  } else {
    const entries = Object.entries(state.wrongQuestions)
      .map(([id, info]) => ({ q: P5_MAP[id], info }))
      .filter((x) => x.q)
      .sort((a, b) => (Number(b.info.needsReview) - Number(a.info.needsReview)) || (b.info.count - a.info.count) || (b.info.lastAt - a.info.lastAt));
    if (!entries.length) { toast('Part 5 오답이 없어요.'); return; }
    const qs = entries.slice(0, PART5_PER_SESSION).map((x) => x.q);
    startQuiz({ mode: 'part5', source: 'vault-p5', questions: preparePart5(shuffle(qs)), baseMode: 'part5' });
  }
}
function recordAnswer(q, correct) {
  const now = Date.now();
  const isVocab = q.kind === 'vocab';
  const st = isVocab
    ? (state.wordStats[q.id] || (state.wordStats[q.id] = { attempts: 0, correct: 0, lastSeen: 0 }))
    : (state.questionStats[q.id] || (state.questionStats[q.id] = { attempts: 0, correct: 0, lastSeen: 0 }));
  const firstTry = st.attempts === 0; // 통계를 갱신하기 전에 '처음 보는 문제'인지 확인
  st.attempts += 1;
  if (correct) st.correct += 1;
  st.lastSeen = now;
  const wrongMap = isVocab ? state.wrongWords : state.wrongQuestions;
  const prevWrong = wrongMap[q.id];
  if (!correct) {
    wrongMap[q.id] = { count: (prevWrong ? prevWrong.count : 0) + 1, lastAt: now, needsReview: true };
  } else if (prevWrong && prevWrong.needsReview) {
    prevWrong.needsReview = false;
    prevWrong.clearedAt = now;
  }
  // 처음 보는 문제를 맞혔을 때만 마력 +1. 이미 풀어본 문제의 정답은 마력을 올리지 않습니다.
  let manaGained = false;
  let leveledUp = null;
  if (correct && firstTry) {
    const before = wizardInfo().level;
    state.mana = Math.max(0, Math.floor(Number(state.mana) || 0)) + 1;
    manaGained = true;
    const newLevel = Math.min(WIZARD_MAX_LEVEL, Math.max(levelFromMana(state.mana), Math.floor(Number(state.levelHigh) || 1)));
    if (newLevel > before) {
      state.levelHigh = newLevel;
      const after = wizardInfo();
      leveledUp = { from: before, to: after.level, tier: after.tier };
    }
  }
  saveState();
  return { manaGained, leveledUp };
}
/* 정답을 맞힌 문제도 복습하고 싶을 때 오답함에 저장합니다.
   실제로 틀린 적이 없는 항목은 count 0 · manual로 저장해 첫 도전 정답(마력) 계산에는 영향을 주지 않습니다. */
function saveForReview(q) {
  if (!q || !q.id) return false;
  const isVocab = q.kind === 'vocab';
  if (isVocab ? !WORD_MAP[q.id] : !P5_MAP[q.id]) return false;
  const map = isVocab ? state.wrongWords : state.wrongQuestions;
  const prev = map[q.id];
  if (prev && prev.needsReview) return false;
  const now = Date.now();
  if (prev) {
    // 예전에 틀려서 '복습 완료'된 항목: 오답 횟수는 유지한 채 다시 '복습 필요'로 되돌립니다.
    prev.needsReview = true;
    prev.lastAt = now;
    delete prev.clearedAt;
    if (!(Number(prev.count) > 0)) { prev.count = 0; prev.manual = true; }
  } else {
    map[q.id] = { count: 0, lastAt: now, needsReview: true, manual: true };
  }
  saveState();
  return true;
}
function handleAnswer(choiceIdx) {
  const quiz = ui.quiz;
  if (!quiz || quiz.locked) return;
  const q = quiz.questions[quiz.index];
  const correct = choiceIdx === q.answer;
  quiz.locked = true;
  const res = recordAnswer(q, correct);
  quiz.answers[quiz.index] = { chosen: choiceIdx, correct, mana: res.manaGained };
  if (res.manaGained) quiz.manaGained = (quiz.manaGained || 0) + 1;
  if (res.leveledUp) quiz.levelUp = { ...res.leveledUp, index: quiz.index };
  renderApp();
  if (res.leveledUp) launchConfetti();
  setTimeout(() => {
    const el = document.querySelector('.explain');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 80);
}
function nextQuestion() {
  const quiz = ui.quiz;
  if (!quiz || !quiz.locked) return;
  if (quiz.index < quiz.questions.length - 1) {
    quiz.index += 1;
    quiz.locked = false;
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    finishQuiz();
  }
}
function finishQuiz() {
  const quiz = ui.quiz;
  if (!quiz) return;
  const total = quiz.questions.length;
  const correct = quiz.answers.filter((a) => a && a.correct).length;
  const accuracy = Math.round((correct / total) * 100);
  const durationMs = Date.now() - quiz.startedAt;
  const rec = {
    id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ts: Date.now(), mode: quiz.mode, source: quiz.source,
    total, correct, accuracy, durationMs,
  };
  state.sessions.push(rec);
  saveState();
  const wrong = [];
  quiz.questions.forEach((q, i) => {
    const a = quiz.answers[i];
    if (!a || !a.correct) wrong.push({ q, chosen: a ? a.chosen : null });
  });
  ui.result = {
    sessionId: rec.id, mode: quiz.mode, source: quiz.source, baseMode: quiz.baseMode,
    total, correct, accuracy, durationMs, wrong,
    startLevel: quiz.startLevel || wizardInfo().level, endLevel: wizardInfo().level, manaEarned: quiz.manaGained || 0,
  };
  ui.quiz = null;
  ui.view = 'result';
  renderApp();
  window.scrollTo(0, 0);
  if (accuracy >= 80) launchConfetti();
}
function retryWrong() {
  if (!ui.result || !ui.result.wrong.length) return;
  startQuiz({
    mode: 'review', source: 'retry',
    questions: ui.result.wrong.map((w) => w.q),
    baseMode: ui.result.baseMode || 'review',
  });
}
function restartSameMode() {
  if (!ui.result) return;
  const src = ui.result.source, base = ui.result.baseMode || ui.result.mode;
  if (src === 'vault-words') startVault('words');
  else if (src === 'vault-p5') startVault('p5');
  else if (['part5', 'vocab', 'mixed'].includes(base)) startMode(base);
  else { ui.view = 'home'; renderApp(); }
}
function exitQuiz() {
  const quiz = ui.quiz;
  if (quiz && quiz.answers.some(Boolean)) {
    if (!confirm('학습을 중단하고 홈으로 돌아갈까요? 이번 세션은 기록에 저장되지 않아요.')) return;
  }
  ui.quiz = null;
  ui.view = 'home';
  renderApp();
  window.scrollTo(0, 0);
}
function removeWrong(kind, id) {
  if (kind === 'words') delete state.wrongWords[id];
  else delete state.wrongQuestions[id];
  saveState();
  renderApp();
  toast('오답 목록에서 삭제했어요.');
}
function clearWrong(kind) {
  const label = kind === 'words' ? '오답 단어함' : 'Part 5 오답';
  if (!confirm(`${label}을 모두 비울까요? 학습 기록과 그래프는 그대로 유지됩니다.`)) return;
  if (kind === 'words') state.wrongWords = {};
  else state.wrongQuestions = {};
  saveState();
  renderApp();
  toast(`${label}을 비웠어요.`);
}
function resetAll() {
  if (!confirm('모든 학습 기록과 오답 단어함, 마법사 등급(마력)을 삭제할까요? 직접 추가한 단어·문제는 유지됩니다. 이 작업은 되돌릴 수 없어요.')) return;
  state = defaultState();
  saveState();
  ui.view = 'home'; ui.quiz = null; ui.result = null; ui.chartHover = null; ui.importPreview = null;
  renderApp();
  window.scrollTo(0, 0);
  toast('학습 데이터를 초기화했어요.');
}

/* ---- toast ---- */
let toastTimer = null;
function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---- confetti ---- */
function launchConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.getElementById('confetti');
  const ctx = canvas && canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = window.innerWidth, H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  canvas.style.display = 'block';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ['#c8ff4d', '#8b7bff', '#ff7eb6', '#ffd166', '#56ccf2'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: W * (0.25 + Math.random() * 0.5), y: H * 0.32 + Math.random() * 30,
    vx: (Math.random() - 0.5) * 11, vy: -6 - Math.random() * 9,
    g: 0.28 + Math.random() * 0.12, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
    rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    color: colors[(Math.random() * colors.length) | 0],
  }));
  const start = performance.now();
  function frame(t) {
    const elapsed = t - start;
    ctx.clearRect(0, 0, W, H);
    pieces.forEach((p) => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.992; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 1900);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (elapsed < 1900) requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; }
  }
  requestAnimationFrame(frame);
}
