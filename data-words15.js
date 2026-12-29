/* ═══════════════════════════════════════════════════
   TOEIC 추가 단어 데이터 (data-words15.js)
   Day 30 나머지 (2장)
   총 2장의 단어장 이미지에서 추출
   ═══════════════════════════════════════════════════ */

const WORDS_15 = [
  // ── 이미지 1: Day 30 800점 완성 단어 (Part 5, 6 계속 · Part 7)
  { word: 'maximize', pos: 'v', meaning: '극대화하다', example: 'Regular stretching helps maximize flexibility before exercise.', exampleKo: '규칙적인 스트레칭은 운동 전 유연성을 극대화하는 데 도움이 된다.', tip: '반대어 minimize(최소화하다). maximum(최대의).' },
  { word: 'medicinal', pos: 'adj', meaning: '약용의, 치유력이 있는', example: 'Research teams evaluate medicinal plants for new treatments.', exampleKo: '연구팀은 새 치료제를 찾기 위해 약용 식물을 평가한다.', tip: 'medicine(약), medical(의학의)와 구분.' },
  { word: 'patiently', pos: 'adv', meaning: '끈기 있게, 참을성 있게', example: 'Visitors waited patiently while technicians restarted the scanner.', exampleKo: '방문객들은 기술자들이 스캐너를 재시작하는 동안 참을성 있게 기다렸다.', tip: 'patient는 형용사(인내심 있는)와 명사(환자) 모두 가능.' },
  { word: 'recover', pos: 'v', meaning: '(건강이) 회복되다', example: 'Most patients recover quickly after minor outpatient surgery.', exampleKo: '대부분의 환자는 간단한 외래 수술 후 빠르게 회복된다.', tip: 'recover from(~에서 회복되다). 명사형 recovery.' },
  { word: 'resemble', pos: 'v', meaning: '~을 닮다, ~과 공통점이 있다', example: 'Early flu symptoms closely resemble those of a common cold.', exampleKo: '초기 독감 증상은 일반 감기 증상과 매우 닮았다.', tip: '타동사여서 전치사 with/to 없이 목적어를 바로 취함.' },
  { word: 'ultimately', pos: 'adv', meaning: '마침내, 결국', example: 'Preventive care ultimately lowers long-term hospital expenses.', exampleKo: '예방 진료는 결국 장기적인 병원 비용을 낮춰 준다.', tip: 'eventually, finally와 유사. ultimate(궁극적인).' },
  { word: 'urgently', pos: 'adv', meaning: '급히', example: 'The clinic urgently needs additional vaccines before winter.', exampleKo: '그 의원은 겨울 전에 추가 백신이 급히 필요하다.', tip: 'urgent(긴급한), urgency(긴급성).' },
  { word: 'visualize', pos: 'v', meaning: '시각화하다', example: 'Charts help doctors visualize patient recovery trends clearly.', exampleKo: '차트는 의사들이 환자 회복 추세를 명확히 시각화하도록 돕는다.', tip: 'visual(시각적인), visualization(시각화).' },
  { word: 'antibiotic', pos: 'n', meaning: '항생제', example: 'Doctors prescribe an antibiotic only for bacterial infections.', exampleKo: '의사들은 세균성 감염에만 항생제를 처방한다.', tip: 'prescription(처방전), bacterial(세균의).' },
  { word: 'asthma', pos: 'n', meaning: '천식', example: 'Cleaner indoor air eases symptoms for employees with asthma.', exampleKo: '깨끗한 실내 공기는 천식이 있는 직원들의 증상을 완화한다.', tip: 'inhaler(흡입기), respiratory(호흡기의).' },
  { word: 'athletic skill', pos: 'phr', meaning: '운동 능력', example: 'Balanced training improves strength, stamina, and athletic skill.', exampleKo: '균형 잡힌 훈련은 근력, 지구력, 운동 능력을 향상한다.', tip: 'athlete(운동선수), athletic(운동의, 체육의).' },
  { word: 'chronic', pos: 'adj', meaning: '만성의', example: 'Lifestyle adjustments help manage chronic back pain effectively.', exampleKo: '생활 습관 개선은 만성 요통을 효과적으로 관리하는 데 도움이 된다.', tip: '반대어 acute(급성의, 통증이 심한).' },
  { word: 'contagious', pos: 'adj', meaning: '전염성의', example: 'Staff with contagious illnesses should remain at home.', exampleKo: '전염성 질환이 있는 직원은 집에 머물러야 한다.', tip: 'infectious(전염성의)와 유사. quarantine(격리).' },
  { word: 'diabetes', pos: 'n', meaning: '당뇨병', example: 'Annual screenings check blood sugar levels for early diabetes.', exampleKo: '연례 검진은 초기 당뇨병 여부를 확인하기 위해 혈당을 검사한다.', tip: '형태는 복수형 같지만 단수 취급하는 질병명.' },
  { word: 'donor', pos: 'n', meaning: '기증자', example: 'Every blood donor receives refreshments after the drive.', exampleKo: '모든 헌혈 기증자는 행사 후 다과를 제공받는다.', tip: 'donate(기부하다, 기증하다), donation(기부, 기증).' },
  { word: 'dosage', pos: 'n', meaning: '1회분 복용량', example: 'Consult a pharmacist before adjusting your daily dosage.', exampleKo: '일일 복용량을 조정하기 전에 약사와 상의하세요.', tip: 'dose(1회 복용량)와 유사하며 처방·지침에 자주 등장.' },
  { word: 'dose', pos: 'n', meaning: '(약의) 1회 복용량', example: 'Take the prescribed dose with a full glass of water.', exampleKo: '처방된 1회 복용량을 물 한 컵 가득히 함께 드세요.', tip: 'single dose(1회분), booster dose(추가 접종).' },
  { word: 'eradicate', pos: 'v', meaning: '근절하다, 뿌리 뽑다', example: 'Global campaigns aim to eradicate preventable childhood diseases.', exampleKo: '국제 캠페인은 예방 가능한 소아 질병을 근절하는 것을 목표로 한다.', tip: 'eliminate(제거하다), wipe out과 유사.' },
  { word: 'exhale', pos: 'v', meaning: '숨을 내쉬다', example: 'Exhale slowly through your mouth during each stretch.', exampleKo: '각 스트레칭 동작 중 입으로 천천히 숨을 내쉬세요.', tip: '반대어 inhale(숨을 들이마시다).' },
  { word: 'first aid', pos: 'phr', meaning: '응급 처치', example: 'Every warehouse floor keeps a stocked first aid kit.', exampleKo: '모든 창고 층에는 비품이 채워진 구급상자가 비치되어 있다.', tip: 'first aid kit(구급상자), emergency response(응급 대응).' },
  { word: 'food poisoning', pos: 'phr', meaning: '식중독', example: 'Strict refrigeration rules prevent restaurant food poisoning.', exampleKo: '엄격한 냉장 규정은 식당 식중독을 예방한다.', tip: 'food safety(식품 안전), hygiene(위생).' },
  { word: 'forbid', pos: 'v', meaning: '금지하다', example: 'Hospital signs forbid mobile phone use inside imaging rooms.', exampleKo: '병원 안내판은 촬영실 내 휴대전화 사용을 금지한다.', tip: '과거 forbade, 과거분사 forbidden. prohibit와 동의어.' },
  { word: 'genetic research', pos: 'phr', meaning: '유전학 연구', example: 'The grant funds genetic research into rare disorders.', exampleKo: '그 보조금은 희귀 질환에 관한 유전학 연구를 지원한다.', tip: 'gene(유전자), genetic(유전의).' },
  { word: 'germ', pos: 'n', meaning: '세균', example: 'Frequent handwashing stops germs from spreading indoors.', exampleKo: '자주 손을 씻으면 실내에서 세균이 퍼지는 것을 막을 수 있다.', tip: 'bacteria(박테리아), sanitize(소독하다).' },
  { word: 'hiccup', pos: 'n', meaning: '딸꾹질', example: 'Sipping cold water quickly stopped the harmless hiccup.', exampleKo: '찬물을 조금씩 마시자 무해한 딸꾹질이 금방 멈췄다.', tip: '보통 복수형 hiccups로도 자주 쓰임.' },
  { word: 'hygiene', pos: 'n', meaning: '위생', example: 'Kitchen staff follow strict personal hygiene standards.', exampleKo: '주방 직원들은 엄격한 개인 위생 기준을 따른다.', tip: 'hygienic(위생적인), sanitation(위생 설비).' },
  { word: 'immune', pos: 'adj', meaning: '면역의', example: 'Adequate sleep supports a healthy immune system.', exampleKo: '충분한 수면은 건강한 면역 체계를 지원한다.', tip: 'immune to(~에 면역이 있는), immunity(면역력).' },
  { word: 'infection', pos: 'n', meaning: '감염', example: 'Clean bandages protect open scrapes against infection.', exampleKo: '깨끗한 붕대는 열린 찰과상을 감염으로부터 보호한다.', tip: 'infect(감염시키다), infectious(전염성의).' },
  { word: 'infectious disease', pos: 'phr', meaning: '전염병', example: 'Clinics report every confirmed infectious disease promptly.', exampleKo: '병원들은 확인된 모든 전염병을 신속히 보고한다.', tip: 'contagious disease(전염병)와 거의 동의어.' },
  { word: 'inhale', pos: 'v', meaning: '숨을 들이마시다', example: 'Inhale deeply before testing lung capacity on the device.', exampleKo: '기기에서 폐활량을 측정하기 전에 숨을 깊게 들이마시세요.', tip: '반대어 exhale(숨을 내쉬다).' },
  { word: 'overdose', pos: 'n', meaning: '과다 복용', example: 'Clear warning labels reduce the risk of accidental overdose.', exampleKo: '명확한 경고 라벨은 실수로 인한 과다 복용 위험을 줄여 준다.', tip: 'dosage(복용량), over-(과도한) 접두어.' },
  { word: 'painkiller', pos: 'n', meaning: '진통제', example: 'The pharmacist suggested a mild over-the-counter painkiller.', exampleKo: '약사는 처방전 없이 살 수 있는 순한 진통제를 권했다.', tip: 'pain reliever(진통제)와 동의어.' },
  { word: 'paralysis', pos: 'n', meaning: '마비', example: 'Prompt therapy improved mobility after temporary paralysis.', exampleKo: '신속한 치료가 일시적인 마비 이후 운동 능력을 향상시켰다.', tip: 'paralyze(마비시키다), paralyzed(마비된).' },
  { word: 'pulse', pos: 'n', meaning: '맥박', example: 'The nurse checked his pulse and blood pressure quickly.', exampleKo: '간호사는 그의 맥박과 혈압을 빠르게 확인했다.', tip: 'take a pulse(맥박을 재다), heartbeat(심장 박동).' },
  { word: 'robust', pos: 'adj', meaning: '튼튼한, 강건한', example: 'Daily exercise maintains a robust heart and steady energy.', exampleKo: '매일 하는 운동은 튼튼한 심장과 꾸준한 활력을 유지해 준다.', tip: '비즈니스에서 견고한 성장(robust growth)으로도 최빈출.' },

  // ── 이미지 2: Day 30 900점 완성 단어 (LC · Part 5, 6 · Part 7)
  { word: 'be on medication', pos: 'phr', meaning: '약물치료 중이다', example: 'Tell the dentist if you are currently on medication.', exampleKo: '현재 약물치료 중이라면 치과의사에게 말씀하세요.', tip: 'take medication(약을 복용하다)와 함께 기억.' },
  { word: 'blurry', pos: 'adj', meaning: '흐릿한', example: 'Schedule an eye exam if your vision feels blurry.', exampleKo: '시야가 흐릿하게 느껴지면 안과 검진을 예약하세요.', tip: 'blur(흐리게 하다; 흐림). clear(선명한)와 대비.' },
  { word: 'compressed', pos: 'adj', meaning: '압축된, 압착된, 간결한', example: 'Staff reviewed a compressed summary of the safety report.', exampleKo: '직원들은 안전 보고서의 간결한 요약본을 검토했다.', tip: 'compress(압축하다), concise(간결한).' },
  { word: 'get a prescription filled', pos: 'phr', meaning: '처방전을 조제 받다', example: 'You can get a prescription filled at the lobby pharmacy.', exampleKo: '로비 약국에서 처방전을 조제 받을 수 있다.', tip: 'LC 병원/약국 대화에서 최빈출 사역 표현.' },
  { word: "have one's vision tested", pos: 'phr', meaning: '시력을 측정하다', example: 'Employees should have their vision tested every two years.', exampleKo: '직원들은 2년마다 시력을 측정받아야 한다.', tip: 'have + 목적어 + p.p.(~을 ...되게 하다) 구문.' },
  { word: 'milestone', pos: 'n', meaning: '획기적인 사건, 중요한 단계', example: 'Opening the rehabilitation center marks a major milestone.', exampleKo: '재활 센터 개원은 중요한 이정표가 된다.', tip: '프로젝트·건강 회복 과정의 핵심 단계를 뜻함.' },
  { word: 'on an empty stomach', pos: 'phr', meaning: '공복에', example: 'Avoid taking strong painkillers on an empty stomach.', exampleKo: '공복에 강한 진통제를 복용하는 것은 피하세요.', tip: '복약 안내문 빈출 표현.' },
  { word: 'outpatient clinic', pos: 'phr', meaning: '외래 환자 진료소', example: 'The outpatient clinic handles checkups without overnight stays.', exampleKo: '외래 환자 진료소는 입원 없이 검진을 처리한다.', tip: '반대 개념 inpatient(입원 환자).' },
  { word: 'practitioner', pos: 'n', meaning: '전문의', example: 'Consult a licensed practitioner before starting the regimen.', exampleKo: '요법을 시작하기 전에 면허를 소지한 전문의와 상의하세요.', tip: 'general practitioner(일반의/주치의).' },
  { word: 'recurring', pos: 'adj', meaning: '되풀이하여 반복하는', example: 'Track any recurring headaches in a brief daily log.', exampleKo: '반복되는 두통이 있으면 매일 간단한 일지에 기록하세요.', tip: 'recur(재발하다). chronic(만성의)과 관련.' },
  { word: 'refill', pos: 'v', posLabel: '동사·명사', meaning: '(약을) 재조제하다; (약의) 재조제', example: 'Use the mobile portal to refill your monthly prescription.', exampleKo: '모바일 포털을 이용해 월간 처방약을 재조제하세요.', tip: 'refillable(리필/재조제 가능한).' },
  { word: 'wing', pos: 'n', meaning: '별관, 부속 건물', example: 'Radiology moved to the newly expanded east wing.', exampleKo: '영상의학과는 새로 확장된 동관으로 이전했다.', tip: 'annex(별관)와 유사. 병원·호텔 지문 빈출.' },
  { word: 'elderly', pos: 'adj', meaning: '나이 든', example: 'Low-impact classes are ideal for elderly community members.', exampleKo: '충격이 적은 수업은 나이 든 지역 주민들에게 이상적이다.', tip: 'the elderly(노인층), senior citizen(고령자).' },
  { word: 'insistent', pos: 'adj', meaning: '끈질긴, 강요하는', example: 'The doctor was insistent about completing the full course.', exampleKo: '의사는 전체 복용 과정을 끝까지 마치라고 단호히 강조했다.', tip: 'insist on(~을 고집하다, 주장하다).' },
  { word: 'intuitively', pos: 'adv', meaning: '직관적으로', example: 'Nurses navigated the updated chart layout intuitively.', exampleKo: '간호사들은 새로 바뀐 차트 화면을 직관적으로 다루었다.', tip: 'intuitive(직관적인), intuition(직관).' },
  { word: 'plausible', pos: 'adj', meaning: '그럴듯한', example: 'Dehydration offered a plausible explanation for her dizziness.', exampleKo: '탈수가 그녀의 어지러움에 대한 그럴듯한 설명이었다.', tip: 'implausible(믿기 어려운), credible(신뢰할 만한).' },
  { word: 'prolonged', pos: 'adj', meaning: '장기의, 오래 끄는', example: 'Prolonged sitting increases strain on the lower back.', exampleKo: '오래 앉아 있는 것은 허리 부담을 키운다.', tip: 'prolong(연장하다, 오래 끌다).' },
  { word: 'vocation', pos: 'n', meaning: '직업, 천직, 사명감', example: 'Many caregivers view nursing as a lifelong vocation.', exampleKo: '많은 돌봄 인력이 간호를 평생의 천직으로 여긴다.', tip: 'vacation(휴가)과 철자 혼동 주의!' },
  { word: 'acute', pos: 'adj', meaning: '(통증이) 심한', example: 'Seek emergency care immediately for acute chest discomfort.', exampleKo: '심한 가슴 불편감이 있으면 즉시 응급 진료를 받으세요.', tip: '반대어 chronic(만성의).' },
  { word: 'dehydration', pos: 'n', meaning: '탈수(증)', example: 'Drink plenty of fluids to prevent summer dehydration.', exampleKo: '여름철 탈수를 예방하기 위해 수분을 충분히 섭취하세요.', tip: 'dehydrate(탈수시키다), hydrate(수분을 공급하다).' },
  { word: 'deter', pos: 'v', meaning: '단념시키다, 막다', example: 'Higher fines help deter unsafe waste dumping near clinics.', exampleKo: '더 높은 벌금은 병원 근처의 위험한 폐기물 투기를 막는 데 도움이 된다.', tip: 'deter A from -ing(A가 ~하지 못하게 막다). 명사 deterrent.' },
  { word: 'epidemic', pos: 'adj', posLabel: '형용사·명사', meaning: '전염성의; (전염병의) 유행', example: 'Health agencies responded swiftly to the regional epidemic.', exampleKo: '보건 당국은 지역 전염병 유행에 신속히 대응했다.', tip: 'outbreak(발발), pandemic(범유행)과 구분.' },
  { word: 'life expectancy', pos: 'phr', meaning: '평균 수명', example: 'Better medical access has steadily raised life expectancy.', exampleKo: '더 나은 의료 접근성이 평균 수명을 꾸준히 높여 왔다.', tip: 'life span(수명)과 함께 출제되는 통계 표현.' },
  { word: 'life span', pos: 'phr', meaning: '수명', example: 'Regular upkeep also extends the life span of lab gear.', exampleKo: '정기적인 관리는 실험실 장비의 수명도 연장한다.', tip: 'lifespan 한 단어로도 자주 쓰임.' },
  { word: 'over-the-counter medicine', pos: 'phr', meaning: '처방전 없이 살 수 있는 약', example: 'Over-the-counter medicine treats mild colds conveniently.', exampleKo: '처방전 없이 살 수 있는 약은 가벼운 감기를 간편하게 다룬다.', tip: '줄임말 OTC. prescription medicine(처방약)과 대비.' },
  { word: 'palpitations', pos: 'n', meaning: '비정상적으로 빠른 심장 박동', example: 'Excess caffeine can trigger brief heart palpitations.', exampleKo: '과도한 카페인은 일시적인 심장 두근거림을 유발할 수 있다.', tip: '대부분 복수형 palpitations로 사용.' },
  { word: 'perspire', pos: 'v', meaning: '땀을 흘리다', example: 'Athletes perspire heavily during humid outdoor drills.', exampleKo: '선수들은 습한 야외 훈련 중 땀을 많이 흘린다.', tip: 'sweat의 격식 있는 표현. 명사 perspiration.' },
  { word: 'quarantine', pos: 'n', posLabel: '명사·동사', meaning: '격리; 격리시키다', example: 'Health officials ordered a brief quarantine for exposed staff.', exampleKo: '보건 당국은 노출된 직원들에게 짧은 격리를 명령했다.', tip: 'isolation(격리)과 유사.' },
  { word: 'recuperate', pos: 'v', meaning: '회복하다, 건강을 되찾다', example: 'She took two weeks off to recuperate after surgery.', exampleKo: '그녀는 수술 후 건강을 회복하기 위해 2주간 휴가를 냈다.', tip: 'recover(회복하다)의 격식어. 명사 recuperation.' },
  { word: 'respiratory system', pos: 'phr', meaning: '호흡 기관', example: 'Clean ventilation protects every worker’s respiratory system.', exampleKo: '깨끗한 환기 설비는 모든 직원의 호흡 기관을 보호한다.', tip: 'respire(호흡하다), respiration(호흡).' },
  { word: 'respire', pos: 'v', meaning: '호흡하다', example: 'Healthy lungs allow the body to respire effortlessly.', exampleKo: '건강한 폐는 신체가 무리 없이 호흡할 수 있게 한다.', tip: 'breathe의 격식 있는 표현.' },
  { word: 'sterilize', pos: 'v', meaning: '살균하다', example: 'Technicians sterilize all reusable tools after each appointment.', exampleKo: '기술자들은 모든 재사용 도구를 진료 후 살균한다.', tip: 'sterile(무균의), sterilization(멸균).' },
];

WORDS_15.forEach((w) => {
  w.id = 'w' + String(WORDS.length + 1).padStart(3, '0');
  WORDS.push(w);
});