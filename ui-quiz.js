'use strict';
/* ============ TOEIC LAB — quiz + result views, events, init ============ */

/* ---- PWA(홈 화면 앱 설치) 상태 ---- */
const pwa = { prompt: null, installed: false };
function refreshInstallSlot() {
  document.querySelectorAll('[data-install-slot]').forEach((el) => { el.innerHTML = installSlotHTML(); });
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pwa.prompt = e;
  refreshInstallSlot();
});
window.addEventListener('appinstalled', () => {
  pwa.installed = true;
  pwa.prompt = null;
  refreshInstallSlot();
  toast('홈 화면에 앱으로 설치했어요!');
});
function installPWA() {
  const ev = pwa.prompt;
  if (!ev) { refreshInstallSlot(); return; }
  pwa.prompt = null;
  try {
    ev.prompt();
    const choice = ev.userChoice;
    if (choice && typeof choice.then === 'function') {
      choice.then((res) => {
        if (res && res.outcome === 'accepted') toast('홈 화면에 추가하는 중이에요…');
        else toast('설치를 취소했어요. 브라우저 메뉴에서 언제든 다시 설치할 수 있어요.');
        refreshInstallSlot();
      }).catch(() => refreshInstallSlot());
    } else refreshInstallSlot();
  } catch (err) { refreshInstallSlot(); }
}

function optionHTML(q, opt, i, a) {
  let cls = 'option';
  if (a) {
    if (i === q.answer) cls += ' correct';
    else if (i === a.chosen) cls += ' wrong';
    else cls += ' dim';
  }
  const letter = 'ABCD'[i] || String(i + 1);
  let mark = '';
  if (a) mark = i === q.answer ? ICONS.check : (i === a.chosen ? ICONS.cross : '');
  return `<button class="${cls}" data-action="answer" data-index="${i}" ${a ? 'disabled' : ''}>
    <span class="opt-letter">${letter}</span>
    <span class="opt-text">${esc(opt)}</span>
    <span class="opt-mark">${mark}</span>
  </button>`;
}

function levelUpBannerHTML(lu) {
  const t = lu.tier;
  return `<div class="levelup-banner" style="--wc:${t.color};--wc2:${t.color2};--wb:${t.band}" role="status">
    <span class="lu-hat">${tierArtSVG(t, { level: lu.to, cls: 'lu-hat-svg' })}</span>
    <div class="lu-text">
      <strong>🎉 레벨 업! Lv.${lu.to} ${esc(t.name)}</strong>
      <span>${lu.from}단계에서 ${lu.to}단계로 승급했어요. ${t.robe ? '새 로브가 어울리나요?' : '새 모자가 어울리나요?'}</span>
    </div>
  </div>`;
}

function explanationHTML(q, a, isLast, levelUp) {
  const isVocab = q.kind === 'vocab';
  const w = isVocab ? WORD_MAP[q.id] : null;
  const p5 = isVocab ? null : P5_MAP[q.id];
  let content = '';
  if (isVocab && w) {
    content = `<div class="vocab-explain">
      <p class="ve-line"><strong>${esc(w.word)}</strong> <span class="pos-tag">${esc(posLabel(w))}</span> ${esc(w.meaning)}</p>
      ${w.example ? `<p class="ve-example">“${esc(w.example)}”</p>` : ''}
      ${w.exampleKo ? `<p class="ve-example-ko">${esc(w.exampleKo)}</p>` : ''}
      ${w.tip ? `<p class="ve-tip">💡 ${esc(w.tip)}</p>` : ''}
    </div>`;
  } else {
    content = `<p class="explain-text">${esc(p5 ? p5.explanation : '')}</p>`;
  }
  const vaultRec = (isVocab ? state.wrongWords : state.wrongQuestions)[q.id];
  const inVault = !!(vaultRec && vaultRec.needsReview);
  const savedChip = `<span class="explain-saved">${isVocab ? '오답 단어함에 저장됨' : 'Part 5 오답에 저장됨'}</span>`;
  let headChip = '';
  if (!a.correct) {
    headChip = savedChip;
  } else {
    const manaChip = a.mana
      ? `<span class="explain-mana" title="처음 보는 문제 정답 = 마력 +1">${ICONS.spark} 마력 +1</span>`
      : '<span class="explain-mana is-replay" title="이미 풀어본 문제는 다시 맞혀도 마력이 오르지 않아요">이미 본 문제 · 마력 0</span>';
    headChip = manaChip + (inVault ? savedChip : '');
  }
  /* 정답을 맞혔어도 복습하고 싶으면 오답함에 저장할 수 있습니다. (이미 저장된 문제는 버튼 대신 저장됨 칩 표시) */
  const saveLabel = isVocab ? '오답 단어함에 저장' : 'Part 5 오답에 저장';
  const saveBtn = a.correct && !inVault
    ? `<button class="btn btn-ghost btn-save" data-action="save-review">${ICONS.bookmark} ${saveLabel}</button>`
    : '';
  return `<div class="explain ${a.correct ? 'ok' : 'no'}" role="status">
    <div class="explain-head">
      <span class="explain-badge">${a.correct ? '정답!' : '아쉬워요'}</span>
      <span class="explain-answer">${a.correct ? '정확하게 골랐어요.' : `정답은 <strong>${esc(q.options[q.answer])}</strong>`}</span>
      <span class="explain-status">${headChip}</span>
    </div>
    ${levelUp ? levelUpBannerHTML(levelUp) : ''}
    ${content}
    <div class="explain-actions">
      ${saveBtn}
      <button class="btn btn-primary btn-next" data-action="next">${isLast ? '결과 보기' : '다음 문제'} ${ICONS.arrow}</button>
    </div>
  </div>`;
}

function quizHTML() {
  const quiz = ui.quiz;
  const q = quiz.questions[quiz.index];
  const total = quiz.questions.length;
  const idx = quiz.index;
  const a = quiz.answers[idx];
  const answered = !!a;
  const correctCount = quiz.answers.filter((x) => x && x.correct).length;
  const wrongCount = quiz.answers.filter((x) => x && !x.correct).length;
  const color = sessionColor(quiz);
  const progress = ((idx + (answered ? 1 : 0)) / total) * 100;
  const isLast = idx === total - 1;
  const isVocab = q.kind === 'vocab';
  const touchUI = typeof window.matchMedia === 'function' && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const pointLabel = isVocab
    ? (q.direction === 'en2ko' ? '단어 → 뜻' : '뜻 → 단어')
    : `문법 · ${q.point}`;

  let promptBlock = '';
  if (isVocab) {
    promptBlock = q.direction === 'en2ko'
      ? `<h1 class="q-word">${esc(q.prompt)}</h1><p class="q-sub">${esc(q.promptSub)}</p>`
      : `<p class="q-sub q-sub-top">${esc(q.promptSub)}</p><h1 class="q-meaning">${esc(q.prompt)}</h1>`;
  } else {
    promptBlock = `<p class="q-sentence">${fillBlankHTML(q.prompt, q.options[q.answer], answered)}</p>`;
  }

  return `<section class="quiz-shell">
    <div class="quiz-top">
      <button class="icon-btn" data-action="exit-quiz" aria-label="학습 종료">${ICONS.close}</button>
      <div class="quiz-progress-wrap">
        <div class="quiz-progress-meta">
          <span class="mode-chip" style="--c:${color}">${esc(sessionLabel(quiz))}</span>
          <span class="quiz-count"><strong>${idx + 1}</strong> / ${total}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${progress}%;--c:${color}"></div></div>
      </div>
      <div class="quiz-score"><span class="s-correct">✓ ${correctCount}</span><span class="s-wrong">✗ ${wrongCount}</span></div>
    </div>
    <article class="q-card ${answered ? (a.correct ? 'is-correct' : 'is-wrong') : ''}" data-kind="${q.kind}">
      <div class="q-head">
        <span class="q-type">${isVocab ? 'VOCAB' : 'PART 5'}</span>
        <span class="q-point">${esc(pointLabel)}</span>
        ${q.speakText ? `<button class="speak-btn" data-action="speak" data-text="${esc(q.speakText)}" aria-label="발음 듣기">${ICONS.speaker}</button>` : ''}
      </div>
      ${promptBlock}
      <div class="options" role="group" aria-label="선택지">
        ${q.options.map((opt, i) => optionHTML(q, opt, i, a)).join('')}
      </div>
      ${answered
        ? explanationHTML(q, a, isLast, quiz.levelUp && quiz.levelUp.index === idx ? quiz.levelUp : null)
        : `<p class="q-hint">${touchUI ? '선택지를 누르면 바로 채점되고 해설이 나와요' : '번호 키 1–4 로도 선택할 수 있어요 · Enter로 다음 문제'}</p>`}
    </article>
  </section>`;
}

/* ---- result ---- */
function resultMessage(acc) {
  if (acc >= 90) return { title: '완벽에 가까워요! 🔥', desc: '이 감각 그대로 다음 세션도 이어가 볼까요?' };
  if (acc >= 70) return { title: '좋아요, 감각이 살아나고 있어요!', desc: '틀린 문제만 다시 풀면 오늘의 약점이 바로 메워져요.' };
  if (acc >= 50) return { title: '괜찮아요, 성장 재료를 얻었어요.', desc: '틀린 문제는 자동으로 모아 뒀어요. 다시 만나면 더 쉬워져요.' };
  return { title: '오늘 틀린 문제는 내일의 실력이 돼요.', desc: '틀린 문제만 콕 집어 다시 풀어 보며 감각을 잡아 봐요.' };
}

function wrongReviewCard(item) {
  const q = item.q;
  const chosenTxt = (item.chosen === null || item.chosen === undefined) ? '미응답' : q.options[item.chosen];
  if (q.kind === 'vocab') {
    const w = WORD_MAP[q.id];
    if (!w) return '';
    const ask = q.direction === 'en2ko' ? `${w.word} — 뜻은?` : `‘${w.meaning}’ — 알맞은 단어는?`;
    return `<article class="wrong-item">
      <div class="wi-tags">
        <span class="q-type">VOCAB</span>
        <span class="q-point">${q.direction === 'en2ko' ? '단어 → 뜻' : '뜻 → 단어'}</span>
        <span class="badge badge-due">오답 단어함 저장</span>
      </div>
      <div class="wi-q">${esc(ask)}</div>
      <div class="wi-ans"><span class="wi-wrong">내 답: ${esc(chosenTxt)}</span><span class="wi-right">정답: ${esc(q.options[q.answer])}</span></div>
      <div class="wi-exp">
        <div class="en">${esc(w.word)} <span class="pos-tag">${esc(posLabel(w))}</span> ${esc(w.meaning)}</div>
        ${w.example ? `<div class="en">“${esc(w.example)}”</div>` : ''}
        ${w.exampleKo ? `<div class="ko">${esc(w.exampleKo)}</div>` : ''}
        ${w.tip ? `<div class="tip">💡 ${esc(w.tip)}</div>` : ''}
      </div>
    </article>`;
  }
  const p5 = P5_MAP[q.id];
  return `<article class="wrong-item">
    <div class="wi-tags">
      <span class="q-type">PART 5</span>
      <span class="q-point">${esc(q.point)}</span>
      <span class="badge badge-due">Part 5 오답에 저장</span>
    </div>
    <div class="wi-q">${fillBlankHTML(q.prompt, q.options[q.answer], true)}</div>
    <div class="wi-ans"><span class="wi-wrong">내 답: ${esc(chosenTxt)}</span><span class="wi-right">정답: ${esc(q.options[q.answer])}</span></div>
    <div class="wi-exp">${esc(p5 ? p5.explanation : '')}</div>
  </article>`;
}

function resultWizardHTML(r) {
  const wi = wizardInfo();
  const t = wi.tier;
  const gained = r.manaEarned === undefined ? 0 : r.manaEarned;
  const startLv = r.startLevel || wi.level;
  const endLv = r.endLevel || wi.level;
  const promoted = endLv > startLv;
  return `<div class="rw-strip ${promoted ? 'is-up' : ''}" style="--wc:${t.color};--wc2:${t.color2};--wb:${t.band}">
    <div class="rw-hat">${tierArtSVG(t, { level: wi.level, cls: 'rw-hat-svg' })}</div>
    <div class="rw-body">
      <div class="rw-top">
        <strong>Lv.${wi.level} ${esc(t.name)}</strong>
        <span class="rw-gain ${gained ? '' : 'is-zero'}" title="처음 보는 문제 정답 1개 = 마력 +1">+${gained} 마력</span>
      </div>
      ${promoted ? `<span class="rw-up">🎉 이번 학습에서 Lv.${startLv} → Lv.${endLv} 승급!</span>` : ''}
      <div class="rw-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${wi.pct}" aria-label="다음 등급까지 진행률"><div class="rw-bar-fill" style="width:${wi.pct}%"></div></div>
      <div class="rw-sub">누적 마력 ${wi.xp}${wi.isMax ? ' · 최고 등급 달성!' : ` · 다음 등급까지 처음 보는 문제 <strong>${wi.remain}</strong>개`}</div>
    </div>
  </div>`;
}

function resultHTML() {
  const r = ui.result;
  const wrongCount = r.total - r.correct;
  const color = sessionColor(r);
  const msg = resultMessage(r.accuracy);
  const circ = 2 * Math.PI * 56;
  const targetOffset = circ * (1 - r.accuracy / 100);
  const ringColor = r.accuracy >= 80 ? '#c8ff4d' : r.accuracy >= 60 ? '#56ccf2' : '#ff7eb6';
  return `<section class="result-shell">
    <article class="card result-hero">
      <div class="ring-wrap">
        <svg viewBox="0 0 140 140" class="ring-svg" aria-hidden="true">
          <circle cx="70" cy="70" r="56" class="ring-bg"/>
          <circle cx="70" cy="70" r="56" class="ring-fill" id="ring-fill" style="stroke-dasharray:${circ.toFixed(1)};stroke-dashoffset:${circ.toFixed(1)};--ring-color:${ringColor}" data-target="${targetOffset.toFixed(1)}"/>
        </svg>
        <div class="ring-center"><strong>${r.accuracy}<small>%</small></strong><span>정답률</span></div>
      </div>
      <div class="result-copy">
        <span class="mode-chip" style="--c:${color}">${esc(sessionLabel(r))}</span>
        <h1>${msg.title}</h1>
        <p>${msg.desc}</p>
        <div class="result-stats">
          <div><span>정답</span><strong>${r.correct}</strong></div>
          <div><span>오답</span><strong>${wrongCount}</strong></div>
          <div><span>총 문제</span><strong>${r.total}</strong></div>
          <div><span>소요 시간</span><strong>${fmtDuration(r.durationMs)}</strong></div>
        </div>
        ${resultWizardHTML(r)}
        <div class="result-actions">
          ${wrongCount > 0 ? `<button class="btn btn-primary" data-action="retry-wrong">틀린 ${wrongCount}문제 다시 풀기 ${ICONS.arrow}</button>` : ''}
          <button class="btn ${wrongCount === 0 ? 'btn-primary' : 'btn-ghost'}" data-action="restart-mode">${wrongCount === 0 ? `한 번 더 학습 ${ICONS.arrow}` : '같은 모드로 계속'}</button>
          <button class="btn btn-ghost" data-action="go-home">홈으로</button>
        </div>
      </div>
    </article>
    ${r.wrong.length ? `<section class="wrong-review">
      <h2>이번에 틀린 문제 <span>${r.wrong.length}</span></h2>
      <p class="section-sub">틀린 문제는 오답함에 자동 저장되어 다음 학습에 다시 나와요.</p>
      <div class="wrong-list">${r.wrong.map(wrongReviewCard).join('')}</div>
    </section>` : ''}
  </section>`;
}

function animateRing() {
  const el = document.getElementById('ring-fill');
  if (!el) return;
  const target = el.dataset.target;
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.strokeDashoffset = target; }));
}

/* ---- render ---- */
function renderApp() {
  const view = document.getElementById('view');
  if (!view) return;
  if (ui.view === 'quiz' && ui.quiz) view.innerHTML = quizHTML();
  else if (ui.view === 'result' && ui.result) view.innerHTML = resultHTML();
  else { ui.view = 'home'; view.innerHTML = homeHTML(); }
  renderTopbar();
  if (ui.view === 'result') animateRing();
}

/* ---- speech ---- */
function speak(text) {
  if (!text || !('speechSynthesis' in window)) { toast('이 브라우저에서는 발음 듣기를 지원하지 않아요.'); return; }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  } catch (err) { /* noop */ }
}

/* ---- backup & content pack (파일 내보내기 / 가져오기) ---- */
function downloadJSONFile(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function fileStamp(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}
function syncFooterCounts() {
  const fw = document.getElementById('foot-word-count');
  const fp = document.getElementById('foot-p5-count');
  const fv = document.getElementById('foot-ver');
  if (fw) fw.textContent = WORDS.length;
  if (fp) fp.textContent = PART5.length;
  if (fv) fv.textContent = 'v' + APP_VERSION;
}
function exportBackup() {
  const now = Date.now();
  state.backupAt = now;
  saveState();
  downloadJSONFile(`toeic-lab-backup-${fileStamp(new Date(now))}.json`, buildBackupPayload());
  renderApp();
  toast('학습 데이터 백업 파일을 내보냈어요.');
}
function exportContentPack() {
  if (!CUSTOM_WORDS.length && !CUSTOM_P5.length) { toast('먼저 새 단어나 Part 5 문제를 추가해 주세요.'); return; }
  downloadJSONFile(`toeic-lab-content-${fileStamp(new Date())}.json`, buildContentPack());
  toast(`콘텐츠 팩(단어 ${CUSTOM_WORDS.length} · 문제 ${CUSTOM_P5.length})을 내보냈어요.`);
}
/* 스마트폰에서는 파일을 내려받는 대신 공유 시트(카카오톡·메일·에어드롭 등)로 다른 기기에 바로 보낼 수 있습니다. */
function canShareFiles() {
  try {
    if (typeof navigator === 'undefined' || !navigator.canShare || typeof File !== 'function') return false;
    const probe = new File(['{}'], 'probe.json', { type: 'application/json' });
    return !!navigator.canShare({ files: [probe] });
  } catch (err) { return false; }
}
function shareOrDownloadJSON(filename, obj, title, text) {
  // 클릭(사용자 제스처) 안에서 곧바로 공유 시트를 열어야 하므로 여기서는 동기로 호출합니다.
  if (canShareFiles()) {
    try {
      const file = new File([JSON.stringify(obj, null, 2)], filename, { type: 'application/json' });
      navigator.share({ files: [file], title, text }).catch((err) => {
        if (err && err.name === 'AbortError') return;
        downloadJSONFile(filename, obj);
        toast('공유를 열지 못해 파일로 내려받았어요.');
      });
      return true;
    } catch (err) { /* 아래 내보내기로 대체 */ }
  }
  downloadJSONFile(filename, obj);
  return false;
}
function shareBackup() {
  const now = Date.now();
  state.backupAt = now;
  saveState();
  const filename = `toeic-lab-backup-${fileStamp(new Date(now))}.json`;
  const shared = shareOrDownloadJSON(filename, buildBackupPayload(), 'TOEIC LAB 학습 데이터 백업', '다른 기기의 TOEIC LAB에서 백업 가져오기로 불러오세요.');
  renderApp();
  toast(shared ? '백업 파일을 공유할 수 있게 준비했어요.' : '파일 공유를 지원하지 않아 백업 파일을 내려받았어요.');
}
function shareContentPack() {
  if (!CUSTOM_WORDS.length && !CUSTOM_P5.length) { toast('먼저 새 단어나 Part 5 문제를 추가해 주세요.'); return; }
  const filename = `toeic-lab-content-${fileStamp(new Date())}.json`;
  const shared = shareOrDownloadJSON(filename, buildContentPack(), 'TOEIC LAB 콘텐츠 팩', 'TOEIC LAB의 콘텐츠 팩 가져오기로 불러오세요.');
  toast(shared ? '콘텐츠 팩을 공유할 수 있게 준비했어요.' : `콘텐츠 팩(단어 ${CUSTOM_WORDS.length} · 문제 ${CUSTOM_P5.length})을 내보냈어요.`);
}
function pickImportFile(id) {
  const inp = document.getElementById(id);
  if (inp) { inp.value = ''; inp.click(); }
}
function openImportPreview(kind, fileName, obj) {
  const preview = { kind, fileName };
  try {
    if (kind === 'backup') {
      if (obj && obj.kind === CONTENT_KIND) throw new Error('콘텐츠 팩이에요. ‘콘텐츠 팩 가져오기’로 불러와 주세요.');
      const b = readBackupPayload(obj);
      preview.backup = b;
      const cc = collectNewContent(b.custom.words, b.custom.part5);
      preview.customNew = cc.words.length + cc.part5.length;
    } else {
      if (obj && obj.kind === BACKUP_KIND) throw new Error('학습 데이터 백업이에요. ‘백업 가져오기’로 불러와 주세요.');
      const pack = readContentPack(obj);
      preview.items = collectNewContent(pack.words, pack.part5);
      if (!preview.items.words.length && !preview.items.part5.length && !preview.items.dupWords && !preview.items.dupP5 && !preview.items.invalid) {
        throw new Error('콘텐츠 팩에 담긴 내용이 없어요.');
      }
    }
  } catch (err) {
    toast(err && err.message ? err.message : '파일을 확인하지 못했어요.');
    return;
  }
  ui.importPreview = preview;
  renderApp();
  const box = document.getElementById('import-preview');
  if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function handleImportFile(e) {
  const inp = e.target;
  if (!inp || (inp.id !== 'backup-file' && inp.id !== 'content-file')) return;
  const kind = inp.id === 'backup-file' ? 'backup' : 'content';
  const file = inp.files && inp.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let obj;
    try { obj = JSON.parse(String(reader.result || '')); }
    catch (err) { toast('JSON 파일을 읽지 못했어요. 백업·콘텐츠 팩 파일이 맞는지 확인해 주세요.'); return; }
    openImportPreview(kind, file.name, obj);
  };
  reader.onerror = () => toast('파일을 읽지 못했어요.');
  reader.readAsText(file, 'utf-8');
  inp.value = '';
}
function applyBackupImport(mode) {
  const p = ui.importPreview;
  if (!p || p.kind !== 'backup' || !p.backup) return;
  const b = p.backup;
  if (mode === 'replace') {
    state = b.state;
    state.backupAt = Math.max(Math.floor(Number(state.backupAt) || 0), Date.now());
  } else {
    state = mergeStates(state, b.state);
  }
  saveState();
  // 백업에 들어 있던 추가 콘텐츠(단어·Part 5)는 학습 기록과 별개로 항상 합칩니다.
  const cc = collectNewContent(b.custom.words, b.custom.part5);
  const addedCustom = applyNewContent(cc) ? cc.words.length + cc.part5.length : 0;
  ui.importPreview = null;
  ui.view = 'home'; ui.quiz = null; ui.result = null; ui.chartHover = null;
  syncFooterCounts();
  renderApp();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast(`${mode === 'replace' ? '백업으로 복원했어요' : '백업 기록을 합쳤어요'} · Lv.${wizardInfo().level}${addedCustom ? ` · 추가 콘텐츠 ${addedCustom}개` : ''}`);
}
function applyContentImport() {
  const p = ui.importPreview;
  if (!p || p.kind !== 'content' || !p.items) return;
  // 미리보기 이후 학습 풀이 바뀌었을 수 있으니 반영 직전에 한 번 더 중복을 걸러냅니다.
  const fresh = collectNewContent(p.items.words, p.items.part5);
  if (!applyNewContent(fresh)) { toast('새로 추가할 내용이 없어요.'); ui.importPreview = null; renderApp(); return; }
  ui.importPreview = null;
  syncFooterCounts();
  renderApp();
  toast(`학습 풀에 단어 ${fresh.words.length}개 · Part 5 ${fresh.part5.length}문제를 추가했어요.`);
}
function removeCustomFromUI(kind, id) {
  const label = kind === 'p5' ? '이 Part 5 문제' : '이 단어';
  if (!confirm(`${label}를 학습 풀에서 뺄까요? 이 항목의 학습 기록(통계·오답)도 함께 지워지고, 등급 기준은 남은 학습 풀 크기에 맞춰 다시 계산돼요.`)) return;
  const removed = removeCustomContent(kind, id);
  if (!removed) return;
  ui.importPreview = null;
  syncFooterCounts();
  renderApp();
  toast('추가한 콘텐츠를 학습 풀에서 뺐어요.');
}
function handleContentSubmit(e) {
  const form = e.target && e.target.closest ? e.target.closest('form[data-form]') : null;
  if (!form) return;
  e.preventDefault();
  const fd = new FormData(form);
  let res;
  if (form.dataset.form === 'add-word') {
    res = addCustomWord({
      word: fd.get('word'), meaning: fd.get('meaning'), pos: fd.get('pos'),
      example: fd.get('example'), exampleKo: fd.get('exampleKo'), tip: fd.get('tip'),
    });
  } else if (form.dataset.form === 'add-p5') {
    res = addCustomP5({
      point: fd.get('point'), prompt: fd.get('prompt'),
      options: [fd.get('opt0'), fd.get('opt1'), fd.get('opt2'), fd.get('opt3')],
      answer: Number(fd.get('answer')), explanation: fd.get('explanation'),
    });
  } else return;
  if (!res || !res.ok) { toast(res && res.msg ? res.msg : '추가하지 못했어요.'); return; }
  ui.contentOpen = true;
  syncFooterCounts();
  renderApp();
  const det = document.querySelector('.content-add');
  if (det) det.scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast(form.dataset.form === 'add-word' ? `‘${res.item.word}’ 단어를 학습 풀에 추가했어요.` : 'Part 5 문제를 학습 풀에 추가했어요.');
}
function handleDetailsToggle(e) {
  const det = e.target;
  if (det && det.classList && det.classList.contains('content-add')) ui.contentOpen = !!det.open;
}
/* 정답을 맞힌 현재 문제를 복습용으로 오답함에 저장합니다. */
function saveCurrentForReview() {
  const quiz = ui.quiz;
  if (!quiz || !quiz.locked) return;
  const q = quiz.questions[quiz.index];
  if (!q || !saveForReview(q)) return;
  renderApp();
  toast('오답함에 저장했어요. 복습할 때 다시 풀 수 있어요.');
}

/* ---- events ---- */
function handleClick(e) {
  const el = e.target.closest ? e.target.closest('[data-action]') : null;
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  switch (action) {
    case 'start-mode': startMode(el.dataset.mode); break;
    case 'start-vault': startVault(el.dataset.kind); break;
    case 'go-home':
      if (ui.view === 'quiz') exitQuiz();
      else { ui.result = null; ui.view = 'home'; renderApp(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      break;
    case 'exit-quiz': exitQuiz(); break;
    case 'answer': handleAnswer(Number(el.dataset.index)); break;
    case 'save-review': saveCurrentForReview(); break;
    case 'next': nextQuestion(); break;
    case 'install-app': installPWA(); break;
    case 'retry-wrong': retryWrong(); break;
    case 'restart-mode': restartSameMode(); break;
    case 'reset-all': resetAll(); break;
    case 'clear-vault': clearWrong(el.dataset.kind); break;
    case 'remove-wrong': removeWrong(el.dataset.kind, el.dataset.id); break;
    case 'backup-export': exportBackup(); break;
    case 'backup-share': shareBackup(); break;
    case 'backup-pick': pickImportFile('backup-file'); break;
    case 'backup-merge': applyBackupImport('merge'); break;
    case 'backup-replace': applyBackupImport('replace'); break;
    case 'content-export': exportContentPack(); break;
    case 'content-share': shareContentPack(); break;
    case 'content-pick': pickImportFile('content-file'); break;
    case 'content-apply': applyContentImport(); break;
    case 'content-remove': removeCustomFromUI(el.dataset.kind, el.dataset.id); break;
    case 'import-cancel': ui.importPreview = null; renderApp(); break;
    case 'chart-filter': ui.chartFilter = el.dataset.filter; renderApp(); break;
    case 'attendance-month': {
      const current = new Date();
      const currentMonth = current.getFullYear() * 12 + current.getMonth();
      const month = Number.isInteger(ui.attendanceMonth) ? ui.attendanceMonth : currentMonth;
      const offset = Number(el.dataset.offset);
      const nextMonth = month + offset;
      if (Number.isInteger(offset) && Math.abs(offset) === 1 && nextMonth <= currentMonth) {
        ui.attendanceMonth = nextMonth;
        renderApp();
      }
      break;
    }
    case 'vault-tab': ui.vaultTab = el.dataset.tab; ui.vaultFilter = 'all'; renderApp(); break;
    case 'vault-filter': ui.vaultFilter = el.dataset.filter; renderApp(); break;
    case 'scroll-to': {
      const targetId = el.dataset.target;
      const target = document.getElementById(targetId);
      if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      // 상단 등급 칩은 퀴즈·결과 화면에서도 보이므로, 홈에 없는 카드면 홈으로 이동해 찾아갑니다.
      if (targetId === 'wizard-card') {
        if (ui.view === 'quiz') { exitQuiz(); if (ui.view === 'quiz') break; }
        else { ui.result = null; ui.view = 'home'; renderApp(); }
        const card = document.getElementById('wizard-card');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      break;
    }
    case 'speak': speak(el.dataset.text); break;
    default: break;
  }
}

function handleKeydown(e) {
  if (ui.view !== 'quiz' || !ui.quiz) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  const quiz = ui.quiz;
  const q = quiz.questions[quiz.index];
  if (!quiz.locked) {
    let idx = -1;
    if (/^[1-4]$/.test(e.key)) idx = Number(e.key) - 1;
    else if (/^[a-dA-D]$/.test(e.key)) idx = e.key.toLowerCase().charCodeAt(0) - 97;
    if (idx >= 0 && idx < q.options.length) {
      e.preventDefault();
      handleAnswer(idx);
    }
  } else if (e.key === 'Enter' || e.key === ' ') {
    if (tag === 'BUTTON' || tag === 'A') return;
    e.preventDefault();
    nextQuestion();
  }
}

/* 오프라인·홈 화면 앱 설치를 위한 서비스 워커 (https 또는 localhost에서만 동작) */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !isSecureWebContext()) return;
  const doRegister = () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); };
  if (document.readyState === 'complete') doRegister();
  else window.addEventListener('load', doRegister, { once: true });
}
/* 홈 화면 앱 바로가기(?start=vocab|part5|mixed)로 실행하면 해당 모드를 바로 시작합니다. */
function handleStartParam() {
  let mode = '';
  try { mode = new URLSearchParams(location.search).get('start') || ''; } catch (err) { return; }
  if (!['vocab', 'part5', 'mixed'].includes(mode)) return;
  startMode(mode);
  // 주소창에서 ?start=... 를 지워 새로고침해도 같은 모드가 다시 시작되지 않게 합니다. (file://에서는 실패할 수 있음)
  try { history.replaceState(null, '', location.pathname + location.hash); } catch (err) { /* noop */ }
}
function initApp() {
  const view = document.getElementById('view');
  if (!view) return;
  syncFooterCounts();
  bindChartEvents(view);
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('change', handleImportFile);
  document.addEventListener('submit', handleContentSubmit);
  document.addEventListener('toggle', handleDetailsToggle, true);
  registerServiceWorker();
  renderApp();
  handleStartParam();
  if (pendingLevelNotice) {
    const notice = pendingLevelNotice;
    pendingLevelNotice = null;
    setTimeout(() => {
      toast(`등급 제도가 개편되어 마력에 맞는 등급으로 조정했어요 · Lv.${notice.from} → Lv.${notice.to}`);
    }, 700);
  }
}
// data-loader.js가 동적으로 불러오는 경우 DOMContentLoaded가 이미 지나갔을 수 있으므로 readyState를 확인합니다.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
