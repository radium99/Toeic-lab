/* ============ TOEIC LAB — data auto-loader ============ */
/* 같은 폴더에 아래 이름 규칙으로 JS 파일을 추가하면 index.html을 고치지 않아도 자동으로 읽어옵니다.
   · 단어 파일  : data-words6.js, data-words7.js, ... data-words99.js  (숫자 오름차순)
   · Part 5 파일: data-part5-1.js, data-part5-2.js, ... data-part5-30.js (숫자 오름차순)
   데이터 파일을 모두 읽은 뒤 app-core.js → ui-home.js → ui-quiz.js 순서로 앱을 실행합니다.
   (파일이 없는 번호는 조용히 건너뜁니다. 범위를 바꾸려면 아래 상수만 수정하면 됩니다.) */
(function () {
  'use strict';
  const WORD_FILE_FROM = 6, WORD_FILE_TO = 99;
  const PART5_FILE_FROM = 1, PART5_FILE_TO = 30;
  const dataFiles = [];
  for (let n = WORD_FILE_FROM; n <= WORD_FILE_TO; n++) dataFiles.push('data-words' + n + '.js');
  for (let n = PART5_FILE_FROM; n <= PART5_FILE_TO; n++) dataFiles.push('data-part5-' + n + '.js');
  const appFiles = ['app-core.js', 'ui-home.js', 'ui-quiz.js'];

  function loadScript(src, onDone) {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = onDone;
    s.onerror = onDone; // 없는 파일은 건너뜀
    document.head.appendChild(s);
  }
  function loadInOrder(list, i, done) {
    if (i >= list.length) { done(); return; }
    loadScript(list[i], function () { loadInOrder(list, i + 1, done); });
  }
  loadInOrder(dataFiles, 0, function () {
    loadInOrder(appFiles, 0, function () {});
  });
})();
