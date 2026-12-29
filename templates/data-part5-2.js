// ── 새 Part 5 문제 파일 템플릿 ────────────────────────────────────────
// 1) 이 파일을 루트 폴더(D:\kw\AI_Tool\ToeicAi)에 data-part5-4.js, data-part5-5.js ... 이름으로 복사
// 2) 아래 예시처럼 문제를 채워 넣으면 index.html 수정 없이 자동으로 추가됩니다. (숫자 순서대로 로드)
//
// · 파일명: data-part5-4.js ~ data-part5-30.js (기존 번호가 비어 있으면 그 번호도 사용 가능)
// · id는 자동 부여됩니다. (생략 가능, 적어도 되지만 중복이면 자동으로 새 id 부여)
// · 필드: point(문법 포인트), prompt(빈칸은 _____ 로 표시), options(보기 4개 배열),
//         answer(정답 index, 0부터 시작), explanation(해설)
// · 여러 파일을 만들어도 const 이름이 겹치지 않도록 PART5.push(...) 방식만 쓰면 됩니다.
// · 아래 예시 문제는 템플릿용이므로 실제 파일에는 지우고 본인 문제로 채우세요.

PART5.push(
  { point: '시제',
    prompt: 'Ms. Park _____ the report before the meeting started.',
    options: ['had reviewed', 'reviews', 'review', 'reviewing'], answer: 0,
    explanation: '과거의 한 시점(meeting started)보다 더 먼저 일어난 일이므로 과거완료 had reviewed가 정답입니다.' },
  { point: '전치사',
    prompt: 'All employees must submit their timesheets _____ Friday afternoon.',
    options: ['by', 'until', 'since', 'during'], answer: 0,
    explanation: 'by + 시점 = ~까지(완료). 제출 마감 시점을 나타내므로 by가 정답입니다.' }
);
