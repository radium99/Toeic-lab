// ── 새 단어 파일 템플릿 ──────────────────────────────────────────────
// 1) 이 파일을 루트 폴더(D:\kw\AI_Tool\ToeicAi)에 data-words6.js, data-words7.js ... 이름으로 복사
// 2) 아래 예시처럼 단어를 채워 넣으면 index.html 수정 없이 자동으로 추가됩니다. (숫자 순서대로 로드)
//
// · 파일명: data-words6.js ~ data-words99.js
// · id는 자동 부여됩니다. (생략 가능, 적어도 되지만 중복이면 자동으로 새 id 부여)
// · 필수 필드: word, meaning / 권장: pos (v·n·adj·adv·phr·prep)
// · 선택 필드: posLabel(복수 품사 표시, 예: '명사·동사'), example, exampleKo, tip
//   → example/exampleKo/tip 이 있으면 퀴즈 해설에 함께 표시됩니다.
// · 여러 파일을 만들어도 const 이름이 겹치지 않도록 WORDS.push(...) 방식만 쓰면 됩니다.
// · 아래 예시 단어들은 템플릿용이므로 실제 파일에는 지우고 본인 단어로 채우세요.

WORDS.push(
  { word: 'example', pos: 'n', meaning: '예시, 사례',
    example: 'This is an example sentence for the new word.',
    exampleKo: '이것은 새 단어를 위한 예문입니다.',
    tip: '원하는 암기 팁을 자유롭게 적어 보세요.' },
  { word: 'look into', pos: 'phr', meaning: '~을 조사하다',
    example: 'The manager promised to look into the billing error right away.',
    exampleKo: '매니저는 청구 오류를 즉시 조사하겠다고 약속했다.',
    tip: 'look into + 명사 = ~을 조사하다. look for(~을 찾다)와 구분하세요.' }
);
