'use strict';
/* ============ TOEIC LAB — home view (hero, modes, chart, vault, history) ============ */

function renderTopbar() {
  const right = document.getElementById('topbar-right');
  if (!right) return;
  const st = computeStats();
  const wi = wizardInfo();
  const txt = st.streak > 0 ? `${st.streak}일 연속` : '첫 학습 도전';
  const tierStyle = `--wc:${wi.tier.color};--wc2:${wi.tier.color2};--wb:${wi.tier.band}`;
  right.innerHTML = `<button class="level-chip" data-action="scroll-to" data-target="wizard-card" style="${tierStyle}" title="마법사 등급 · Lv.${wi.level} ${esc(wi.tier.name)} (마력 ${wi.xp})">${tierArtSVG(wi.tier, { level: wi.level, cls: 'level-chip-hat' })}<span class="lc-lv">Lv.${wi.level}</span><span class="lc-name">${esc(wi.tier.short)} 마법사</span></button><span class="streak-chip" title="연속 학습일">🔥 ${txt}</span>`;
}

/* ---- wizard rank card ---- */
function wizardCardHTML() {
  const wi = wizardInfo();
  const t = wi.tier;
  const next = wi.nextTier;
  const track = WIZARD_TIERS.map((tier, i) => {
    const lv = i + 1;
    const cls = lv < wi.level ? 'done' : lv === wi.level ? 'current' : 'locked';
    return `<span class="wz-seg ${cls}" style="--seg:${tier.color}" title="Lv.${lv} ${esc(tier.name)} · 마력 ${wi.thresholds[i]}"></span>`;
  }).join('');
  const tiersList = WIZARD_TIERS.map((tier, i) => {
    const lv = i + 1;
    const cls = lv < wi.level ? 'done' : lv === wi.level ? 'current' : 'locked';
    const note = lv === 1 ? '시작 등급' : `필요 마력 ${wi.thresholds[i]}`;
    const tag = cls === 'done' ? ' · 달성 ✓' : cls === 'current' ? ' · 현재 등급' : '';
    return `<div class="wz-tier ${cls}" style="--tc:${tier.color};--tc2:${tier.color2}">
      <span class="wz-tier-lv">Lv.${lv}</span>
      ${tierArtSVG(tier, { level: lv, cls: 'wz-tier-hat' })}
      <div class="wz-tier-info"><strong>${esc(tier.name)}</strong><span>${note}${tag}</span></div>
    </div>`;
  }).join('');
  const remainTxt = wi.isMax ? '최고 등급 달성!' : `다음 등급까지 처음 보는 문제 <strong>${wi.remain}</strong>개`;
  const nextTxt = next
    ? `<span class="wz-next">${tierArtSVG(next, { level: wi.level + 1, cls: 'wz-next-hat' })}<span>다음 등급 <strong>Lv.${wi.level + 1} ${esc(next.name)}</strong></span></span>`
    : '<span class="wz-next wz-max">👑 최고 등급 · 창세의 경지에 올랐어요!</span>';
  return `<section class="wizard-card ${wi.level >= 11 ? 'is-high' : ''}" id="wizard-card" style="--wc:${t.color};--wc2:${t.color2};--wb:${t.band}" aria-label="마법사 등급">
    <div class="wz-aura" aria-hidden="true"></div>
    <div class="wz-head">
      <div class="wz-badge">
        ${tierArtSVG(t, { level: wi.level, cls: 'wz-hat-big' })}
        <span class="wz-lv-pill">LV.${wi.level} <em>/ ${WIZARD_MAX_LEVEL}</em></span>
      </div>
      <div class="wz-main">
        <span class="wz-kicker">WIZARD RANK · 마법사 등급</span>
        <h2 class="wz-name">${esc(t.name)}</h2>
        <p class="wz-desc">${esc(t.desc)}</p>
        <div class="wz-bar-meta">
          <span>누적 마력 <strong>${wi.xp}</strong>${wi.isMax ? '' : ` / ${wi.next}`}</span>
          <span>${remainTxt}</span>
        </div>
        <div class="wz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${wi.pct}" aria-label="다음 등급까지 진행률"><div class="wz-bar-fill" style="width:${wi.pct}%"></div></div>
        <div class="wz-foot">
          ${nextTxt}
          <span class="wz-pool">학습 풀 ${wi.pool}문제(단어 ${WORDS.length} + Part 5 ${PART5.length}) 기준 · 처음 보는 문제를 맞히면 마력 +1</span>
        </div>
      </div>
    </div>
    <div class="wz-track" aria-hidden="true">${track}</div>
    <div class="wz-track-meta" aria-hidden="true"><span>Lv.1</span><span>현재 Lv.${wi.level} · ${wi.pct}%</span><span>Lv.${WIZARD_MAX_LEVEL}</span></div>
    <details class="wz-tiers">
      <summary><span>🎩 20단계 마법사 등급표</span><span class="wz-sum-meta">${wi.level}/${WIZARD_MAX_LEVEL} 달성 · 펼쳐 보기</span></summary>
      <div class="wz-tier-grid">${tiersList}</div>
    </details>
  </section>`;
}

function fillBlankHTML(prompt, answerText, filled) {
  const parts = esc(prompt).split('_____');
  if (parts.length < 2) return esc(prompt);
  const blank = filled
    ? `<span class="blank filled">${esc(answerText)}</span>`
    : '<span class="blank">&nbsp;</span>';
  return parts.join(blank);
}

/* ---- hero + stats + mode cards ---- */
function heroHTML(st) {
  const totalWrong = st.dueWords + st.dueQuestions;
  return `
  <section class="hero">
    <div class="hero-copy">
      <div class="eyebrow"><span class="pulse-dot"></span>TOEIC SPRINT · 매일 5분 루틴</div>
      <h1>토익, <span class="grad-text">게임처럼</span> 깨는<br>가장 빠른 습관.</h1>
      <p class="hero-desc">Part 5 문법과 토익 빈출 단어를 퀴즈로 풀고, 틀린 문제는 자동으로 모여 다시 만나요. 학습할수록 쌓이는 성장 그래프까지 한눈에.</p>
      <div class="hero-actions">
        <button class="btn btn-primary btn-lg" data-action="start-mode" data-mode="mixed">혼합 모드로 시작 ${ICONS.arrow}</button>
        <button class="btn btn-ghost btn-lg" data-action="scroll-to" data-target="vault-card">오답 단어함 <span class="count-inline">${st.wrongWordsAll}</span></button>
      </div>
    </div>
    <div class="hero-visual" aria-hidden="true">
      <div class="hv-glow"></div>
      <div class="mock-pill">🔥 오늘도 감각 살리기</div>
      <div class="mock-card mock-q">
        <div class="mock-tag">PART 5 · 전치사</div>
        <p>The report must be completed <span class="blank">by</span> Friday.</p>
        <div class="mock-opts"><span>until</span><span class="right">by</span><span>since</span><span>during</span></div>
      </div>
      <div class="mock-card mock-stat">
        <div class="mock-stat-top"><span>최근 정답률</span><strong>${st.acc}%</strong></div>
        <div class="mock-bars">
          <i style="--h:36%"></i><i style="--h:52%"></i><i style="--h:44%"></i><i style="--h:68%"></i><i style="--h:74%"></i><i style="--h:92%"></i>
        </div>
      </div>
    </div>
  </section>

  <section class="stats-grid" aria-label="학습 통계">
    <div class="stat-card" style="--accent:#c8ff4d">
      <span class="stat-label">총 학습 문제</span>
      <strong class="stat-value">${st.totalQ}<small>문제</small></strong>
      <span class="stat-sub">총 ${st.sessionCount}회 학습</span>
    </div>
    <div class="stat-card" style="--accent:#56ccf2">
      <span class="stat-label">전체 정답률</span>
      <strong class="stat-value">${st.acc}<small>%</small></strong>
      <span class="stat-sub">누적 정답 ${st.totalC}문제</span>
    </div>
    <div class="stat-card" style="--accent:#ff7eb6">
      <span class="stat-label">복습 대기</span>
      <strong class="stat-value">${totalWrong}<small>개</small></strong>
      <span class="stat-sub">단어 ${st.dueWords} · Part 5 ${st.dueQuestions}</span>
    </div>
    <div class="stat-card" style="--accent:#ffd166">
      <span class="stat-label">연속 학습</span>
      <strong class="stat-value">${st.streak}<small>일</small></strong>
      <span class="stat-sub">${st.streak > 0 ? '오늘도 흐름을 이어가세요!' : '첫 학습을 시작해 보세요'}</span>
    </div>
  </section>`;
}

function modesHTML(st) {
  const cards = [
    {
      mode: 'part5', num: '01', accent: '#8b7bff', icon: ICONS.doc, title: 'Part 5 문법', badge: `${PART5_PER_SESSION}문제`,
      desc: '빈칸에 알맞은 문법·어휘를 골라 문장을 완성해요. 틀린 문제는 해설과 함께 다시 나와요.',
      meta: st.dueQuestions > 0 ? `오답 복습 대기 ${st.dueQuestions}문제` : `문법 포인트 ${PART5.length}문항 수록`, alert: st.dueQuestions > 0,
    },
    {
      mode: 'vocab', num: '02', accent: '#c8ff4d', icon: ICONS.cards, title: '단어 암기', badge: `한 번에 ${VOCAB_PER_SESSION}문제`,
      desc: `토익 빈출 ${WORDS.length}단어를 단어→뜻, 뜻→단어 양방향으로 맞히며 익혀요.`,
      meta: st.dueWords > 0 ? `오답 복습 대기 ${st.dueWords}단어` : `매 세션 ${VOCAB_PER_SESSION}문제 랜덤 출제`, alert: st.dueWords > 0,
    },
    {
      mode: 'mixed', num: '03', accent: '#ff7eb6', icon: ICONS.spark, title: '혼합 모드', badge: `${MIXED_VOCAB + MIXED_PART5}문제`,
      desc: '단어 10문제 + Part 5 10문제를 섞어서 풀어요. 실전 감각을 한 번에 기를 수 있어요.',
      meta: `단어 ${MIXED_VOCAB} + Part 5 ${MIXED_PART5}`, alert: false,
    },
  ];
  return `
  <section class="section">
    <div class="section-head">
      <h2>게임 모드</h2>
      <p>원하는 방식으로 바로 시작하세요. 어떤 모드든 학습 기록이 자동으로 쌓여요.</p>
    </div>
    <div class="mode-grid">
      ${cards.map((c) => `
        <article class="mode-card" data-num="${c.num}" style="--accent:${c.accent}">
          <div class="mode-top">
            <span class="mode-icon">${c.icon}</span>
            <span class="mode-badge">${c.badge}</span>
          </div>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="mode-meta ${c.alert ? 'alert' : ''}"><span class="dot"></span>${c.meta}</div>
          <button class="mode-btn" data-action="start-mode" data-mode="${c.mode}">플레이 ${ICONS.arrow}</button>
        </article>`).join('')}
    </div>
  </section>`;
}

/* ---- vault ---- */
function sortedWrongWords() {
  return Object.entries(state.wrongWords)
    .map(([id, info]) => ({ w: WORD_MAP[id], info }))
    .filter((x) => x.w)
    .sort((a, b) => (Number(b.info.needsReview) - Number(a.info.needsReview)) || (b.info.count - a.info.count) || (b.info.lastAt - a.info.lastAt));
}
function sortedWrongQuestions() {
  return Object.entries(state.wrongQuestions)
    .map(([id, info]) => ({ q: P5_MAP[id], info }))
    .filter((x) => x.q)
    .sort((a, b) => (Number(b.info.needsReview) - Number(a.info.needsReview)) || (b.info.count - a.info.count) || (b.info.lastAt - a.info.lastAt));
}
function countBadge(n) {
  if (!(Number(n) > 0)) return '<span class="badge badge-review">복습 지정</span>';
  return `<span class="badge ${n >= 3 ? 'badge-hot' : n >= 2 ? 'badge-warm' : 'badge-cool'}">${n}회 오답</span>`;
}
function statusBadge(info) {
  return info.needsReview
    ? '<span class="badge badge-due">복습 필요</span>'
    : '<span class="badge badge-cleared">복습 완료</span>';
}

function vaultHTML() {
  const words = sortedWrongWords();
  const qs = sortedWrongQuestions();
  const isWords = ui.vaultTab === 'words';
  let body = '';
  if (isWords) {
    const list = words.filter(({ info }) => ui.vaultFilter === 'all' || (ui.vaultFilter === 'due' ? info.needsReview : info.count >= 2));
    body = `
      <div class="vault-tools">
        <div class="chip-row">
          <button class="chip ${ui.vaultFilter === 'all' ? 'active' : ''}" data-action="vault-filter" data-filter="all">전체</button>
          <button class="chip ${ui.vaultFilter === 'due' ? 'active' : ''}" data-action="vault-filter" data-filter="due">복습 필요</button>
          <button class="chip ${ui.vaultFilter === 'freq' ? 'active' : ''}" data-action="vault-filter" data-filter="freq">2회+ 자주 틀림</button>
        </div>
      </div>
      <button class="btn btn-primary vault-cta" data-action="start-vault" data-kind="words" ${words.length ? '' : 'disabled'}>
        ${ICONS.spark} ${words.length ? `복습 단어 학습하기 · ${Math.min(VOCAB_PER_SESSION, words.length)}문제` : '복습할 단어가 없어요'}
      </button>
      ${list.length ? `<div class="vault-list">${list.map(({ w, info }, i) => `
        <div class="vitem">
          <span class="vitem-rank">${i + 1}</span>
          <div class="vitem-main">
            <div class="vitem-title">${esc(w.word)} <span class="pos">${esc(posLabel(w))}</span></div>
            <div class="vitem-sub">${esc(w.meaning)}</div>
          </div>
          <div class="vbadges">${countBadge(info.count)}${statusBadge(info)}</div>
          <button class="vitem-del" data-action="remove-wrong" data-kind="words" data-id="${w.id}" aria-label="${esc(w.word)} 삭제">${ICONS.trash}</button>
        </div>`).join('')}</div>`
      : `<div class="empty-state">
          <span class="empty-ico">${isWords && words.length ? ICONS.chart : ICONS.cards}</span>
          <strong>${words.length ? '조건에 맞는 단어가 없어요.' : '아직 담긴 단어가 없어요.'}</strong>
          <span>${words.length ? '다른 필터를 선택해 보세요.' : '틀린 단어는 자동으로 모이고, 맞힌 단어도 해설의 ‘오답 단어함에 저장’ 버튼으로 담아 복습할 수 있어요.'}</span>
          ${words.length ? '' : '<button class="btn btn-ghost" data-action="start-mode" data-mode="vocab">단어 학습 시작하기</button>'}
        </div>`}
      ${words.length ? `<div class="vault-foot"><button class="link-btn" data-action="clear-vault" data-kind="words">단어함 비우기</button></div>` : ''}`;
  } else {
    body = `
      <button class="btn btn-primary vault-cta" data-action="start-vault" data-kind="p5" ${qs.length ? '' : 'disabled'}>
        ${ICONS.spark} ${qs.length ? `Part 5 복습 학습하기 · ${Math.min(PART5_PER_SESSION, qs.length)}문제` : '복습할 Part 5 문제가 없어요'}
      </button>
      ${qs.length ? `<div class="vault-list">${qs.map(({ q, info }, i) => `
        <div class="vitem vitem-p5">
          <span class="vitem-rank">${i + 1}</span>
          <div class="vitem-main">
            <div class="vitem-title">${fillBlankHTML(q.prompt, q.options[q.answer], true)}</div>
            <div class="vitem-sub">[${esc(q.point)}] ${esc(q.options[q.answer])} · ${esc(q.explanation)}</div>
          </div>
          <div class="vbadges">${countBadge(info.count)}${statusBadge(info)}</div>
          <button class="vitem-del" data-action="remove-wrong" data-kind="p5" data-id="${q.id}" aria-label="문제 삭제">${ICONS.trash}</button>
        </div>`).join('')}</div>`
      : `<div class="empty-state">
          <span class="empty-ico">${ICONS.doc}</span>
          <strong>아직 담긴 Part 5 문제가 없어요.</strong>
          <span>Part 5 문제를 틀리면 자동으로, 맞힌 문제도 해설의 ‘Part 5 오답에 저장’ 버튼으로 담아 복습할 수 있어요.</span>
          <button class="btn btn-ghost" data-action="start-mode" data-mode="part5">Part 5 시작하기</button>
        </div>`}
      ${qs.length ? `<div class="vault-foot"><button class="link-btn" data-action="clear-vault" data-kind="p5">Part 5 오답 비우기</button></div>` : ''}`;
  }
  return `
  <article class="card vault-card" id="vault-card">
    <div class="card-head">
      <div><span class="card-kicker">WRONG BOOK</span><h2>오답 단어함</h2></div>
    </div>
    <p class="section-sub" style="margin:-6px 0 14px">틀린 단어·문제는 자동으로 모이고, 자주 틀릴수록 위로 올라와요. 맞힌 문제도 해설에서 오답함에 저장해 복습할 수 있어요.</p>
    <div class="vault-tabs" role="tablist">
      <button class="vtab ${isWords ? 'active' : ''}" data-action="vault-tab" data-tab="words" role="tab" aria-selected="${isWords}">오답 단어 <span class="n">${words.length}</span></button>
      <button class="vtab ${!isWords ? 'active' : ''}" data-action="vault-tab" data-tab="p5" role="tab" aria-selected="${!isWords}">Part 5 오답 <span class="n">${qs.length}</span></button>
    </div>
    ${body}
  </article>`;
}

/* ---- chart ---- */
function chartData() {
  const all = state.sessions.map((s, i) => ({ ...s, order: i + 1 }));
  const filtered = ui.chartFilter === 'all' ? all : all.filter((s) => s.mode === ui.chartFilter);
  return filtered.slice(-12);
}
function smoothPath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}
function chartInfoHTML(s) {
  if (!s) return '';
  return `<span class="ci-dot" style="--c:${sessionColor(s)}"></span><span><strong>#${s.order}회차</strong> · ${esc(sessionLabel(s))}</span><span>· ${s.correct}/${s.total} 정답</span><span>· <strong>${s.accuracy}%</strong></span><span>· ${fmtDateTime(s.ts)}</span>`;
}
function chartHTML() {
  const data = chartData();
  ui.chartPoints = data;
  if (!data.length) {
    const hasAny = state.sessions.length > 0;
    return `<div class="empty-state" style="padding:46px 16px">
      <span class="empty-ico">${ICONS.chart}</span>
      <strong>${hasAny ? '이 모드의 기록이 아직 없어요.' : '아직 성장 그래프가 비어 있어요.'}</strong>
      <span>${hasAny ? '다른 모드를 선택하거나 첫 학습을 시작해 보세요.' : '첫 학습을 완료하면 정답률 변화가 이곳에 차곡차곡 그려져요.'}</span>
      ${hasAny ? '' : '<button class="btn btn-primary" data-action="start-mode" data-mode="mixed">첫 학습 시작하기</button>'}
    </div>`;
  }
  const W = 680, H = 272, padL = 42, padR = 18, padT = 18, padB = 34;
  const iw = W - padL - padR, ih = H - padT - padB;
  const n = data.length;
  const x = (i) => (n === 1 ? padL + iw / 2 : padL + (iw * i) / (n - 1));
  const y = (v) => padT + ih * (1 - v / 100);
  const pts = data.map((s, i) => ({ x: x(i), y: y(s.accuracy), s }));
  const avg = Math.round(data.reduce((a, s) => a + s.accuracy, 0) / n);
  const line = smoothPath(pts);
  const first = pts[0], last = pts[n - 1];
  const area = n > 1 ? `${line} L${last.x.toFixed(1)},${y(0).toFixed(1)} L${first.x.toFixed(1)},${y(0).toFixed(1)} Z` : '';

  let grid = '';
  [0, 25, 50, 75, 100].forEach((v) => {
    const gy = y(v);
    grid += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="rgba(255,255,255,0.07)" stroke-width="1" stroke-dasharray="${v === 0 ? '0' : '3 5'}"/>`;
    grid += `<text x="${padL - 10}" y="${gy + 4}" text-anchor="end" fill="#626b82" font-size="11" font-family="Space Grotesk, sans-serif">${v}</text>`;
  });
  const avgY = y(avg);
  grid += `<line x1="${padL}" y1="${avgY}" x2="${W - padR}" y2="${avgY}" stroke="rgba(200,255,77,0.4)" stroke-width="1.2" stroke-dasharray="5 6"/>`;
  grid += `<text x="${padL + 6}" y="${avgY - 7}" fill="rgba(200,255,77,0.85)" font-size="11" font-weight="600" font-family="Space Grotesk, sans-serif">평균 ${avg}%</text>`;

  let xlabels = '';
  pts.forEach((p, i) => {
    if (n > 8 && i % 2 === 1 && i !== n - 1) return;
    xlabels += `<text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#7b849b" font-size="11" font-family="Space Grotesk, sans-serif">#${p.s.order}</text>`;
  });

  const dots = pts.map((p) => {
    const c = sessionColor(p.s);
    return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="10" fill="${c}" opacity="0.14"/>
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="${c}" stroke="#0a0d16" stroke-width="3"/>`;
  }).join('');

  const overlay = pts.map((p, i) => `<button class="chart-point" data-idx="${i}" style="left:${((p.x / W) * 100).toFixed(2)}%;top:${((p.y / H) * 100).toFixed(2)}%" aria-label="#${p.s.order}회차 ${p.s.accuracy}%"></button>`).join('');

  const recent = data.slice(-5);
  const recentAvg = Math.round(recent.reduce((a, s) => a + s.accuracy, 0) / recent.length);
  const best = Math.max(...data.map((s) => s.accuracy));
  const delta = n >= 2 ? last.s.accuracy - first.s.accuracy : null;
  const deltaCls = delta > 0 ? 'up' : delta < 0 ? 'down' : '';
  const deltaTxt = delta === null ? '—' : `${delta > 0 ? '+' : ''}${delta}%p`;

  return `
    <div class="chart-info" id="chart-info">${chartInfoHTML(data[n - 1])}</div>
    <div class="chart-wrap">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="회차별 정답률 성장 그래프">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#c8ff4d"/><stop offset="55%" stop-color="#56ccf2"/><stop offset="100%" stop-color="#8b7bff"/>
          </linearGradient>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c8ff4d" stop-opacity="0.3"/><stop offset="100%" stop-color="#c8ff4d" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${grid}
        ${n > 1 ? `<path d="${area}" fill="url(#areaGrad)"/><path d="${line}" fill="none" stroke="url(#lineGrad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dots}
        ${xlabels}
      </svg>
      <div class="chart-overlay">${overlay}</div>
    </div>
    <div class="chart-summary">
      <div class="cs-pill"><span>최근 5회 평균</span><strong>${recentAvg}%</strong></div>
      <div class="cs-pill"><span>최고 정답률</span><strong>${best}%</strong></div>
      <div class="cs-pill"><span>${delta === null ? '학습 횟수' : '첫 기록 대비'}</span><strong class="${deltaCls}">${delta === null ? `${n}회` : deltaTxt}</strong></div>
    </div>`;
}

function chartCardHTML() {
  const filters = [{ id: 'all', label: '전체' }, ...ALL_MODES.map((m) => ({ id: m, label: MODE_META[m].short }))];
  return `
  <article class="card chart-card">
    <div class="card-head">
      <div><span class="card-kicker">GROWTH</span><h2>학습 성장 그래프</h2></div>
      <div class="chip-row" role="tablist" aria-label="모드별 그래프 필터">
        ${filters.map((f) => `<button class="chip ${ui.chartFilter === f.id ? 'active' : ''}" data-action="chart-filter" data-filter="${f.id}" role="tab" aria-selected="${ui.chartFilter === f.id}">${f.label}</button>`).join('')}
      </div>
    </div>
    ${chartHTML()}
  </article>`;
}

function attendanceCalendarHTML() {
  const today = new Date();
  const currentMonth = today.getFullYear() * 12 + today.getMonth();
  const monthIndex = Number.isInteger(ui.attendanceMonth) ? ui.attendanceMonth : currentMonth;
  const year = Math.floor(monthIndex / 12);
  const month = monthIndex - year * 12;
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const attendance = new Map();
  state.sessions.forEach((session) => {
    const ts = Number(session.ts);
    if (!Number.isFinite(ts)) return;
    const date = new Date(ts);
    if (Number.isNaN(date.getTime())) return;
    const key = dayKey(ts);
    attendance.set(key, (attendance.get(key) || 0) + 1);
  });
  let monthAttendance = 0;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push('<span class="attendance-day is-empty" aria-hidden="true"></span>');
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = dayKey(date.getTime());
    const sessions = attendance.get(key) || 0;
    const isToday = key === dayKey(today.getTime());
    if (sessions) monthAttendance++;
    const classes = ['attendance-day'];
    if (sessions) classes.push('is-attended');
    if (isToday) classes.push('is-today');
    const label = `${year}년 ${month + 1}월 ${day}일${sessions ? ` · 학습 ${sessions}회` : ' · 학습 기록 없음'}`;
    cells.push(`<time class="${classes.join(' ')}" datetime="${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}" title="${label}" aria-label="${label}">${day}${sessions ? '<i aria-hidden="true"></i>' : ''}</time>`);
  }
  const remainder = cells.length % 7;
  if (remainder) {
    for (let i = remainder; i < 7; i++) cells.push('<span class="attendance-day is-empty" aria-hidden="true"></span>');
  }
  const nextDisabled = monthIndex >= currentMonth;
  const monthLabel = firstDay.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });
  return `
  <article class="card attendance-card" aria-label="학습 출석 달력">
    <div class="card-head">
      <div><span class="card-kicker">ATTENDANCE</span><h2>출석 달력</h2></div>
      <span class="attendance-count">${monthAttendance}일 출석</span>
    </div>
    <div class="attendance-toolbar">
      <button class="attendance-nav" type="button" data-action="attendance-month" data-offset="-1" aria-label="이전 달 보기">‹</button>
      <strong>${esc(monthLabel)}</strong>
      <button class="attendance-nav" type="button" data-action="attendance-month" data-offset="1" aria-label="다음 달 보기" ${nextDisabled ? 'disabled' : ''}>›</button>
    </div>
    <div class="attendance-grid" aria-label="${esc(monthLabel)} 학습 달력">
      ${['월', '화', '수', '목', '금', '토', '일'].map((day) => `<span class="attendance-weekday">${day}</span>`).join('')}
      ${cells.join('')}
    </div>
    <div class="attendance-legend"><span><i class="is-attended"></i>학습한 날</span><span><i class="is-today"></i>오늘</span></div>
  </article>`;
}

function historyHTML() {
  const list = [...state.sessions].reverse().slice(0, 6);
  return `
  <article class="card history-card">
    <div class="card-head">
      <div><span class="card-kicker">RECENT</span><h2>최근 학습 기록</h2></div>
      <span class="muted" style="font-size:0.8rem">최근 ${list.length}회 · 총 ${state.sessions.length}회</span>
    </div>
    ${list.length ? `<div class="history-list">${list.map((s) => `
      <div class="hrow">
        <span class="hmode" style="--c:${sessionColor(s)}"><i></i>${esc(sessionLabel(s))}</span>
        <span class="hdate">${fmtDateTime(s.ts)} · ${fmtDuration(s.durationMs || 0)}</span>
        <span class="hscore">${s.correct} / ${s.total}</span>
        <span class="hacc ${s.accuracy < 60 ? 'low' : ''}">${s.accuracy}%</span>
      </div>`).join('')}</div>`
    : `<div class="empty-state" style="padding:22px 12px">아직 학습 기록이 없어요. 첫 세션을 완료하면 이곳에 기록이 쌓여요.</div>`}
  </article>`;
}

/* ---- smartphone app (PWA) install card ----
   · Chrome·Edge(Android·PC): beforeinstallprompt 이벤트를 잡아 두었다가 설치 버튼으로 바로 띄웁니다.
   · iPhone·iPad(Safari): 공유 버튼 → 홈 화면에 추가 안내를 보여줍니다.
   · file:// 로 열었을 때는 설치·서비스 워커가 동작하지 않으므로 HTTPS 주소 안내를 보여줍니다. */
function installSlotHTML() {
  const installed = isStandaloneMode() || (typeof pwa !== 'undefined' && pwa.installed);
  if (installed) {
    return `<div class="pi-state is-done"><span class="pi-ico">${ICONS.check}</span><div><strong>홈 화면 앱으로 실행 중이에요</strong><span>주소창 없이 앱처럼 열리고, 한 번 열어 둔 뒤에는 인터넷이 없어도 학습할 수 있어요. 학습 기록은 이 기기에 저장돼요.</span></div></div>`;
  }
  if (typeof pwa !== 'undefined' && pwa.prompt) {
    return `<div class="pi-ready"><button class="btn btn-primary btn-lg" data-action="install-app">${ICONS.smartphone} 홈 화면에 앱으로 설치</button><span class="pi-note">한 번 설치하면 홈 화면 아이콘으로 열리고, 오프라인에서도 내 기록 그대로 이어서 학습할 수 있어요.</span></div>`;
  }
  if (!isSecureWebContext()) {
    return `<div class="pi-state is-guide"><span class="pi-ico">${ICONS.smartphone}</span><div><strong>스마트폰에서는 HTTPS 주소로 열면 앱으로 설치할 수 있어요</strong><span>지금은 <code>${esc(typeof location !== 'undefined' ? location.protocol : '')}//</code> 방식으로 열려 있어 설치·오프라인 기능이 꺼져 있어요. 이 폴더를 GitHub Pages·Netlify Drop 같은 무료 HTTPS 주소에 그대로 올린 뒤 스마트폰에서 열고 <b>홈 화면에 추가</b>를 선택하세요. PC에서는 <code>serve.bat</code>을 실행해 <code>localhost</code> 주소로 열면 설치 버튼과 오프라인 동작을 미리 확인할 수 있어요. 자세한 방법은 README의 ‘스마트폰 앱으로 설치하기’를 참고하세요.</span></div></div>`;
  }
  if (isIOSDevice()) {
    return `<div class="pi-state is-guide"><span class="pi-ico">${ICONS.share}</span><div><strong>iPhone · iPad: 공유 버튼으로 홈 화면에 추가</strong><span>Safari의 <b>공유</b> 버튼을 누르고 <b>홈 화면에 추가</b>를 선택하면 TOEIC LAB 아이콘이 생겨요. 홈 화면에서 열면 주소창 없는 앱처럼 동작하고, 오프라인에서도 학습할 수 있어요.</span></div></div>`;
  }
  return `<div class="pi-state is-guide"><span class="pi-ico">${ICONS.smartphone}</span><div><strong>브라우저 메뉴에서 앱으로 설치하세요</strong><span>Chrome·Edge 메뉴(⋮)의 <b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 선택하면 주소창 없이 앱처럼 열려요. 설치 버튼이 곧바로 보이지 않으면 잠시 뒤 다시 확인하거나 브라우저 메뉴를 이용하세요.</span></div></div>`;
}
function installCardHTML() {
  return `<section class="card install-card" id="install-card" aria-label="스마트폰 앱 설치">
    <div class="card-head">
      <div><span class="card-kicker">MOBILE APP</span><h2>스마트폰 앱으로 사용하기</h2></div>
      <span class="ic-chip">${ICONS.smartphone} 홈 화면 앱 · 오프라인</span>
    </div>
    <p class="section-sub">홈 화면에 설치하면 주소창 없이 앱처럼 열리고, 한 번 열어 둔 뒤에는 인터넷 없이도 학습할 수 있어요. PC와 스마트폰의 학습 기록은 백업 파일 공유·가져오기로 이어서 사용하세요.</p>
    <div class="install-slot" data-install-slot>${installSlotHTML()}</div>
  </section>`;
}

/* ---- update & data management card ---- */
function fileTimeText(iso) {
  const ts = Date.parse(iso || '');
  return Number.isFinite(ts) ? fmtDateTime(ts) : '';
}
function importPreviewHTML() {
  const p = ui.importPreview;
  if (!p) return '';
  if (p.kind === 'backup' && p.backup) {
    const b = p.backup;
    const st = b.state;
    const importedLv = Math.min(WIZARD_MAX_LEVEL, Math.max(1, Math.floor(Number(st.levelHigh) || 1), levelFromMana(st.mana)));
    const merged = mergeStates(state, st);
    const mergedLv = Math.min(WIZARD_MAX_LEVEL, Math.max(1, merged.levelHigh, levelFromMana(merged.mana)));
    const when = fileTimeText(b.exportedAt);
    const wrong = Object.keys(st.wrongWords).length + Object.keys(st.wrongQuestions).length;
    const meta = [when ? `내보낸 시각 ${when}` : '', b.appVersion ? `TOEIC LAB v${esc(b.appVersion)}` : ''].filter(Boolean).join(' · ');
    return `<div class="import-panel" id="import-preview" role="region" aria-label="백업 가져오기 미리보기">
      <div class="ip-head">
        <span class="ip-ico">${ICONS.upload}</span>
        <div class="ip-title">
          <strong>학습 데이터 백업 · ${esc(p.fileName || 'backup.json')}</strong>
          <span>${meta || 'TOEIC LAB 백업 파일'}${p.customNew ? ` · 추가 콘텐츠 ${p.customNew}개 동봉` : ''}</span>
        </div>
      </div>
      <div class="ip-stats">
        <span>등급 <strong>Lv.${importedLv}</strong></span>
        <span>마력 <strong>${st.mana}</strong></span>
        <span>학습 기록 <strong>${st.sessions.length}회</strong></span>
        <span>오답 <strong>${wrong}개</strong></span>
      </div>
      <div class="ip-options">
        <div class="ip-opt">
          <div><strong>기록 합치기</strong><span>지금 기록과 합쳐요. 같은 문제는 한 번만 마력에 들어가고, 합친 뒤 <b>Lv.${mergedLv} · 마력 ${merged.mana}</b>가 돼요.</span></div>
          <button class="btn btn-primary" data-action="backup-merge">합치기</button>
        </div>
        <div class="ip-opt">
          <div><strong>백업으로 덮어쓰기</strong><span>지금 학습 기록을 지우고 백업 시점 상태(<b>Lv.${importedLv} · 마력 ${st.mana}</b>)로 되돌려요. 직접 추가한 단어·문제는 남아요.</span></div>
          <button class="btn btn-ghost" data-action="backup-replace">덮어쓰기</button>
        </div>
      </div>
      <div class="ip-foot"><button class="link-btn" data-action="import-cancel">취소</button></div>
    </div>`;
  }
  if (p.kind === 'content' && p.items) {
    const it = p.items;
    const skipped = [];
    if (it.dupWords) skipped.push(`이미 있는 단어 ${it.dupWords}개`);
    if (it.dupP5) skipped.push(`이미 있는 문제 ${it.dupP5}개`);
    if (it.invalid) skipped.push(`형식이 맞지 않는 항목 ${it.invalid}개`);
    const hasNew = it.words.length + it.part5.length > 0;
    const sampleW = it.words.slice(0, 4);
    const sampleP = it.part5.slice(0, 2);
    return `<div class="import-panel" id="import-preview" role="region" aria-label="콘텐츠 팩 가져오기 미리보기">
      <div class="ip-head">
        <span class="ip-ico">${ICONS.upload}</span>
        <div class="ip-title">
          <strong>콘텐츠 팩 · ${esc(p.fileName || 'content.json')}</strong>
          <span>새 단어 <b>${it.words.length}</b>개 · 새 Part 5 <b>${it.part5.length}</b>문제${skipped.length ? ` · 건너뜀: ${skipped.join(', ')}` : ''}</span>
        </div>
      </div>
      ${hasNew ? `<div class="ip-sample">
        ${sampleW.map((w) => `<span class="ip-chip"><b>${esc(w.word)}</b> ${esc(w.meaning)}</span>`).join('')}
        ${sampleP.map((q) => `<span class="ip-chip is-p5">${esc(q.point)} · ${esc(q.options[q.answer])}</span>`).join('')}
        ${it.words.length + it.part5.length > sampleW.length + sampleP.length ? `<span class="ip-more">외 ${it.words.length + it.part5.length - sampleW.length - sampleP.length}개</span>` : ''}
      </div>` : ''}
      <div class="ip-foot">
        <button class="btn btn-primary" data-action="content-apply" ${hasNew ? '' : 'disabled'}>학습 풀에 추가</button>
        <button class="link-btn" data-action="import-cancel">취소</button>
      </div>
    </div>`;
  }
  return '';
}
function dataCardHTML() {
  const backupAt = state.backupAt ? fmtDateTime(state.backupAt) : '';
  const customCount = CUSTOM_WORDS.length + CUSTOM_P5.length;
  // 스마트폰(Web Share API 지원 브라우저)에서는 파일을 공유 시트로 바로 보낼 수 있습니다.
  const shareOK = typeof canShareFiles === 'function' && canShareFiles();
  const customList = [
    ...CUSTOM_WORDS.map((w) => `<li class="cc-item">
        <span class="cc-tag">단어</span>
        <span class="cc-main"><strong>${esc(w.word)}</strong><em>${esc(posLabel(w))}</em> ${esc(w.meaning)}</span>
        <button class="vitem-del" data-action="content-remove" data-kind="words" data-id="${esc(w.id)}" aria-label="${esc(w.word)} 삭제">${ICONS.trash}</button>
      </li>`),
    ...CUSTOM_P5.map((q) => `<li class="cc-item">
        <span class="cc-tag is-p5">Part 5</span>
        <span class="cc-main">${fillBlankHTML(q.prompt, q.options[q.answer], true)}<small> ${esc(q.point)} · 정답 ${esc(q.options[q.answer])}</small></span>
        <button class="vitem-del" data-action="content-remove" data-kind="p5" data-id="${esc(q.id)}" aria-label="Part 5 문제 삭제">${ICONS.trash}</button>
      </li>`),
  ].join('');
  return `<article class="card data-card" id="data-card" aria-label="업데이트와 데이터 관리">
    <div class="card-head">
      <div><span class="card-kicker">UPDATE &amp; DATA</span><h2>업데이트 · 데이터 관리</h2></div>
      <span class="dc-ver">TOEIC LAB v${esc(APP_VERSION)}</span>
    </div>
    <p class="section-sub dc-desc">앱은 폴더에 새 파일을 덮어쓰기만 하면 최신 버전으로 올라가고, 학습 기록은 이 브라우저에 그대로 남아요. 기기를 옮기거나 친구와 나눌 때는 파일로 주고받아요.${shareOK ? ' 스마트폰에서는 공유 시트로 카카오톡·메일 등에 바로 보낼 수 있어요.' : ''}</p>
    ${importPreviewHTML()}
    <div class="dc-grid">
      <div class="dc-box">
        <div class="dc-box-head"><span class="dc-ico">${ICONS.download}</span><div><strong>학습 데이터 백업</strong><span>학습 기록·오답·등급·추가 콘텐츠를 JSON 파일 하나로 저장해요.</span></div></div>
        <div class="dc-actions">
          <button class="btn btn-ghost" data-action="backup-export">${ICONS.download} 백업 내보내기</button>
          ${shareOK ? `<button class="btn btn-ghost" data-action="backup-share">${ICONS.share} 백업 공유</button>` : ''}
          <button class="btn btn-ghost" data-action="backup-pick">${ICONS.upload} 백업 가져오기</button>
        </div>
        <p class="dc-note">${backupAt ? `마지막 백업 ${backupAt} · ` : ''}다른 브라우저·기기로 옮기거나 초기화하기 전에 남겨 두세요. 가져올 때 합치기 / 덮어쓰기를 고를 수 있어요.${shareOK ? ' <b>백업 공유</b>는 파일을 바로 공유 시트로 넘겨요.' : ''}</p>
        <input type="file" id="backup-file" class="dc-file" accept=".json,application/json" hidden />
      </div>
      <div class="dc-box">
        <div class="dc-box-head"><span class="dc-ico">${ICONS.cards}</span><div><strong>콘텐츠 팩 · 친구와 공유</strong><span>직접 추가한 단어·Part 5만 따로 묶어 주고받아요. 받는 쪽은 중복을 빼고 합쳐요.</span></div></div>
        <div class="dc-actions">
          <button class="btn btn-ghost" data-action="content-export">${ICONS.download} 콘텐츠 팩 내보내기 <em class="dc-count">${customCount}</em></button>
          ${shareOK ? `<button class="btn btn-ghost" data-action="content-share">${ICONS.share} 콘텐츠 공유</button>` : ''}
          <button class="btn btn-ghost" data-action="content-pick">${ICONS.upload} 콘텐츠 팩 가져오기</button>
        </div>
        <p class="dc-note">내가 추가한 콘텐츠는 학습 데이터 초기화 후에도 남아요. 앱 폴더째 복사해 전달하면 함께 넘어가고, 콘텐츠 팩 파일로는 필요한 것만 주고받을 수 있어요.${shareOK ? ' <b>콘텐츠 공유</b>로 친구에게 바로 보낼 수 있어요.' : ''}</p>
        <input type="file" id="content-file" class="dc-file" accept=".json,application/json" hidden />
      </div>
    </div>
    <details class="content-add" ${ui.contentOpen ? 'open' : ''}>
      <summary>＋ 새 단어 · Part 5 문제 직접 추가하기</summary>
      <div class="ca-grid">
        <form class="ca-form" data-form="add-word">
          <h4>단어 추가</h4>
          <label><span>영어 단어 *</span><input name="word" maxlength="80" placeholder="예: lucrative" autocomplete="off" required /></label>
          <label><span>뜻 *</span><input name="meaning" maxlength="200" placeholder="예: 수익이 나는" autocomplete="off" required /></label>
          <label><span>품사</span><select name="pos"><option value="v">동사 (v)</option><option value="n">명사 (n)</option><option value="adj">형용사 (adj)</option><option value="adv">부사 (adv)</option><option value="phr">구/표현 (phr)</option><option value="prep">전치사 (prep)</option></select></label>
          <label><span>예문 <em>선택</em></span><input name="example" maxlength="400" autocomplete="off" /></label>
          <label><span>예문 해석 <em>선택</em></span><input name="exampleKo" maxlength="400" autocomplete="off" /></label>
          <label><span>암기 팁 <em>선택</em></span><input name="tip" maxlength="400" autocomplete="off" /></label>
          <button class="btn btn-primary" type="submit">단어 추가</button>
        </form>
        <form class="ca-form" data-form="add-p5">
          <h4>Part 5 문제 추가</h4>
          <label><span>문법 포인트</span><input name="point" maxlength="40" placeholder="예: 전치사" autocomplete="off" /></label>
          <label><span>문제 문장 * <em>빈칸은 _____ (밑줄 2개 이상)</em></span><textarea name="prompt" rows="3" maxlength="500" placeholder="The report must be submitted _____ Friday." required></textarea></label>
          <div class="ca-opts">
            <label><span>A *</span><input name="opt0" maxlength="120" autocomplete="off" required /></label>
            <label><span>B *</span><input name="opt1" maxlength="120" autocomplete="off" required /></label>
            <label><span>C *</span><input name="opt2" maxlength="120" autocomplete="off" required /></label>
            <label><span>D *</span><input name="opt3" maxlength="120" autocomplete="off" required /></label>
          </div>
          <label><span>정답</span><select name="answer"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></label>
          <label><span>해설 <em>선택</em></span><textarea name="explanation" rows="2" maxlength="1000"></textarea></label>
          <button class="btn btn-primary" type="submit">문제 추가</button>
        </form>
      </div>
      <p class="dc-note">추가한 항목은 학습 풀(문제 수·등급 기준)에 바로 반영되고 단어 암기·Part 5·혼합 모드에 함께 출제돼요. 나중에 새 버전 앱에 같은 단어·문제가 내장되면 학습 기록을 그대로 이어받아요.</p>
    </details>
    ${customCount ? `<div class="dc-custom">
      <div class="dc-custom-head"><strong>내가 추가한 콘텐츠</strong><span>단어 ${CUSTOM_WORDS.length} · Part 5 ${CUSTOM_P5.length}</span></div>
      <ul class="cc-list">${customList}</ul>
    </div>` : ''}
  </article>`;
}

function homeHTML() {
  const st = computeStats();
  return `<div class="home">
    ${heroHTML(st)}
    ${wizardCardHTML()}
    ${modesHTML(st)}
    <section class="bento" aria-label="성장 그래프, 출석 달력과 오답 단어함">
      <div class="bento-col">${chartCardHTML()}${historyHTML()}</div>
      <div class="bento-col">${attendanceCalendarHTML()}${vaultHTML()}</div>
    </section>
    ${installCardHTML()}
    ${dataCardHTML()}
  </div>`;
}

/* ---- chart hover info ---- */
function setChartInfo(idx) {
  const pts = ui.chartPoints || [];
  const info = document.getElementById('chart-info');
  if (!info || !pts.length) return;
  const s = pts[Math.max(0, Math.min(pts.length - 1, idx))];
  info.innerHTML = chartInfoHTML(s);
}
function bindChartEvents(view) {
  if (view.dataset.chartBound) return;
  view.dataset.chartBound = '1';
  const pick = (e) => {
    const pt = e.target.closest && e.target.closest('.chart-point');
    return pt ? Number(pt.dataset.idx) : -1;
  };
  view.addEventListener('mouseover', (e) => { const i = pick(e); if (i >= 0) setChartInfo(i); });
  view.addEventListener('mouseout', (e) => {
    const i = pick(e);
    if (i >= 0 && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.chart-point'))) {
      setChartInfo((ui.chartPoints || []).length - 1);
    }
  });
  view.addEventListener('focusin', (e) => { const i = pick(e); if (i >= 0) setChartInfo(i); });
  view.addEventListener('focusout', (e) => { if (pick(e) >= 0) setChartInfo((ui.chartPoints || []).length - 1); });
}
