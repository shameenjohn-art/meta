"use strict";
/* 내팔자24: 쉬운 말로 쓰는 나의 메타인지 분석기 (질문 31개) */

const LIKERT = [
  { t: "매우 그렇다", v: 3 },
  { t: "그런 편이다", v: 2 },
  { t: "아니다", v: 1 },
  { t: "전혀 아니다", v: 0 },
];
const likert = (dim, stmt, rev = false, module = "내 성격") => ({
  module,
  text: stmt,
  sub: "지금 내 모습과 가까운 것을 골라주세요.",
  options: LIKERT.map((o) => ({ t: o.t, s: { [dim]: rev ? 3 - o.v : o.v } })),
});
const ch = (module, text, opts, sub) => ({
  module,
  text,
  sub: sub || "가장 가까운 것을 골라주세요.",
  options: opts.map(([t, s]) => ({ t, s })),
});
const COG_SUB = "정답이 있는 문제예요. 천천히 생각해 보세요.";

const questions = [
  // 내 성격 다섯 가지: 상황 질문 하나로 두 가지 마음을 동시에 봅니다.
  ch("내 성격", "새로운 취미를 고른다면?", [
    ["완전히 새로운 것 (춤·코딩·그림처럼)", { open: 3, extra: 1 }],
    ["하던 것에서 조금 새롭고 재미있는 것", { open: 2 }],
    ["익숙하고 편한 것", { open: 1, cons: 1 }],
    ["새로운 건 귀찮아요. 하던 대로 할래요", { cons: 2 }],
  ]),
  ch("내 성격", "해야 할 일이 밀렸다. 나는?", [
    ["바로 쪼개서 오늘 끝낸다", { cons: 3 }],
    ["순서를 정해 하나씩 한다", { cons: 2, stable: 1 }],
    ["마음 내킬 때까지 미룬다", { cons: 1, open: 1 }],
    ["대충 넘기고 딴짓한다", { open: 1 }],
  ]),
  ch("내 성격", "쉬는 날 가장 끌리는 것은?", [
    ["친구들과 왁자하게 노는 것", { extra: 3, agree: 1 }],
    ["가까운 사람 한두 명과 조용히 노는 것", { extra: 2, agree: 2 }],
    ["혼자 할 취미 하기", { extra: 1, stable: 1 }],
    ["아무도 안 만나고 혼자 푹 쉬기", { stable: 2 }],
  ]),
  ch("내 성격", "친구가 속상해 보인다. 나는?", [
    ["무슨 일인지 먼저 묻고 도와준다", { agree: 3, mi_대인: 1 }],
    ["내가 해줄 수 있는 걸 먼저 챙긴다", { agree: 2, cons: 1 }],
    ["조용히 옆에 있어 준다", { agree: 2, stable: 1 }],
    ["내 일이 먼저라 신경 못 쓴다", {}],
  ]),
  ch("내 성격", "시험을 망쳤다. 그날 밤 나는?", [
    ["자고 일어나면 괜찮아진다", { stable: 3 }],
    ["조금 속상하지만 내일 다시 한다", { stable: 2, cons: 1 }],
    ["계속 생각나서 잠이 안 온다", { stable: 1 }],
    ["며칠 동안 기분이 가라앉는다", {}],
  ]),

  // 좋아하는 일 + 내가 잘하는 것
  ch("좋아하는 일", "이런 일을 하면 오히려 즐겁다.", [
    ["기계를 고치고 만드는 일", { hol_R: 1 }],
    ["문제를 풀고 연구하는 일", { hol_I: 1 }],
    ["생각을 그림·글로 표현하는 일", { hol_A: 1 }],
    ["사람을 돕고 가르치는 일", { hol_S: 1 }],
  ]),
  ch("좋아하는 일", "이런 역할이 더 잘 맞는다.", [
    ["책임을 지고 이끄는 사람", { hol_E: 1 }],
    ["자료를 정리하고 정확히 챙기는 사람", { hol_C: 1 }],
    ["좋아하는 분야를 깊게 파는 사람", { hol_I: 1 }],
    ["사람들 사이를 이어주는 사람", { hol_S: 1 }],
  ]),
  ch("내가 잘하는 것", "남들이 나에게 자주 하는 말은?", [
    ["말을 잘하고 글을 잘 쓴다", { mi_언어: 1 }],
    ["계산과 생각을 잘한다", { mi_논리: 1 }],
    ["그림을 잘 그리고 방향 감각이 좋다", { mi_공간: 1 }],
    ["사람 마음을 잘 읽는다", { mi_대인: 1 }],
  ]),
  ch("내가 잘하는 것", "가장 자신 있는 힘은?", [
    ["운동 · 몸으로 하는 일", { mi_운동: 1 }],
    ["음악 · 소리의 느낌", { mi_음악: 1 }],
    ["혼자 생각하고 정리하기", { mi_자기성찰: 1 }],
    ["자연을 관찰하고 나누어 보기", { mi_자연: 1 }],
  ]),

  // 마음이 나를 지키는 방식
  ch("마음이 나를 지키는 방식", "내 일을 고치고 조언을 들었을 때 가장 먼저 드는 생각은?",
    [
      ["'내 탓인가?' 하고 속으로 눌러 버린다", { def_억압: 1 }],
      ["'저 사람이 나를 싫어하나?' 상대 탓이 먼저 떠오른다", { def_투사: 1 }],
      ["그럴 만한 이유를 찾아 본다", { def_합리화: 1 }],
      ["농담으로 넘기려 한다", { def_유머: 1 }],
    ],
    "솔직한 첫 생각이 힌트예요. 정답은 없어요.",
  ),
  ch("마음이 나를 지키는 방식", "실패했을 때 스스로에게 가장 자주 하는 말은?",
    [
      ["\"애초에 무리였던 거야\" 하고 포기한다", { def_부정: 1 }],
      ["\"이 실패로 배웠다\"고 생각한다", { def_승화: 1 }],
      ["자꾸 남과 비교하며 나를 탓한다", { def_자기비난: 1 }],
      ["아무렇지 않은 척 딴생각을 한다", { def_회피: 1 }],
    ],
  ),
  // 힘나는 보상과 장소
  ch("힘나는 것", "내가 가장 힘을 얻는 때는?",
    [
      ["칭찬받을 때", { rew_인정: 1 }],
      ["목표를 다 끝냈을 때", { rew_완성: 1 }],
      ["새로운 걸 배웠을 때", { rew_배움: 1 }],
      ["아무도 방해하지 않을 때", { rew_평온: 1 }],
    ],
  ),
  ch("힘나는 것", "집중이 가장 잘 되는 곳은?",
    [
      ["사람들이 있는 카페·도서관", { env_함께: 1 }],
      ["혼자만 있는 집", { env_혼자: 1 }],
      ["장소를 옮겨 다니며", { env_이동: 1 }],
      ["음악을 들으며", { env_음악: 1 }],
    ],
  ),

  // 생각 잘하는지 보는 작은 문제 6개
  ch("생각 문제", "빈칸에 알맞은 수는? 2, 4, 8, 16, ?", [["20", {}], ["24", {}], ["32", { logic: 50 }], ["18", {}]], COG_SUB),
  ch("생각 문제", "빈칸에 알맞은 글자는? A, C, F, J, ?", [["M", {}], ["N", {}], ["O", { logic: 50 }], ["P", {}]], COG_SUB),
  ch("생각 문제", "‘빠르다’와 뜻이 가장 가까운 말은?", [["재빠르다", { verbal: 50 }], ["느리다", {}], ["무겁다", {}], ["조용하다", {}]], COG_SUB),
  ch("생각 문제", "철수는 영희보다 키가 크고, 영희는 민수보다 크다. 가장 큰 사람은?", [["철수", { verbal: 50 }], ["영희", {}], ["민수", {}], ["알 수 없다", {}]], COG_SUB),
  ch("생각 문제", "어떤 수의 2배에 6을 더하면 20이다. 그 수는?", [["6", {}], ["7", { numeric: 50 }], ["8", {}], ["14", {}]], COG_SUB),
  ch("생각 문제", "20,000원을 30% 깎으면 얼마인가?", [["14,000원", { numeric: 50 }], ["16,000원", {}], ["6,000원", {}], ["17,000원", {}]], COG_SUB),

  // 내가 보는 나
  ch("내가 보는 나", "내 실력은 친구들보다 얼마나 잘한다고 생각해요?",
    [
      ["아주 잘하는 편이에요 (상위 10%)", { self_est: 90 }],
      ["잘하는 편이에요 (상위 30%)", { self_est: 70 }],
      ["비슷한 편이에요 (중간쯤)", { self_est: 50 }],
      ["못하는 편이에요", { self_est: 30 }],
    ],
    "솔직하게 골라요. 나중에 생각 문제 점수와 비교해요.",
  ),

  // 내 이야기 쓰기
  {
    type: "text",
    module: "내 이야기 쓰기",
    text: "나에 대해 편하게 써 보세요",
    sub: "어릴 때 좋아하던 것, 잘했던 일, 요즘 고민을 떠오르는 대로 써요. 쓴 글에서 자주 나온 말을 찾아 결과에 넣어드려요.",
    placeholder: "예: 어릴 때 소설을 많이 읽었어요. 혼자 무언가 만드는 걸 좋아해요. 지금은 새로운 일을 시작하는 게 조금 무서워요…",
  },
];

const BIG5 = [
  { id: "open", label: "새로운 걸 좋아하는 마음" },
  { id: "cons", label: "끝까지 해내는 마음" },
  { id: "extra", label: "사람들과 있으면 힘이 나는 마음" },
  { id: "agree", label: "남을 잘 생각하는 마음" },
  { id: "stable", label: "마음이 빨리 가라앉는 정도" },
];
const TYPE_NAME = {
  open: "새로운 걸 좋아하는 탐험가형",
  cons: "끝까지 해내는 실행가형",
  extra: "사람들과 있으면 힘이 나는 사교형",
  agree: "남을 잘 생각하는 따뜻한형",
  stable: "마음이 빨리 가라앉는 차분형",
};
const BIG5_TIP = {
  open: "새로운 걸 해보는 힘이 커요. 다만 시작만 많으면 다 못 끝낼 수 있어요. 일주일만 해보는 작은 약속을 만들어 보세요.",
  cons: "끝까지 해내는 힘이 커요. 다만 너무 완벽하게 하려다 지칠 수 있어요. 70점짜리 완성본을 먼저 내는 연습이 도움이 돼요.",
  extra: "사람들과 함께할 때 힘이 나요. 혼자 하기보다 함께 만들고 보여주는 게 잘 맞아요.",
  agree: "남의 마음을 잘 생각해요. 다만 남을 챙기느라 내 마음을 잃지 않게 내 선을 정해 두세요.",
  stable: "마음이 흔들려도 빨리 돌아와요. 대신 위험한 신호를 가볍게 볼 수 있으니 중요한 결정은 하루 생각해 보세요.",
};
const BIG5_LOW = {
  open: "익숙한 것만 계속하면 새로운 게 안เข้าม을 수 있어요. 일주일에 한 번은 새로운 이야기를 접해 보세요.",
  cons: "마무리가 약해질 수 있어요. 할 일이 보이면 바로 적고, 작은 조각으로 나눠 끝내 보세요.",
  extra: "사람 앞에서는 힘이 빠질 수 있어요. 중요한 말은 짧게 준비하고 혼자 쉴 시간을 꼭 넣으세요.",
  agree: "내 말이 세게 들릴 수 있어요. 말할 때 '내가 하려는 말은' 하고 이유를 먼저 말해 보세요.",
  stable: "걱정이 오래갈 수 있어요. 걱정되는 일을 10분만 적고, 자기 전에는 걱정 목록을 덮어 두세요.",
};
const HOLLAND = {
  R: ["고치고 만드는 일", "손으로 만지고 고치는 일에서 힘이 나요."],
  I: ["연구하고 탐구하는 일", "문제를 풀고 답을 찾는 일에서 힘이 나요."],
  A: ["마음껏 표현하는 일", "그림·글·생각을 표현하는 일에서 힘이 나요."],
  S: ["사람을 돕는 일", "남을 돕고 가르치는 일에서 힘이 나요."],
  E: ["이끄는 일", "책임을 지고 이끄는 일에서 힘이 나요."],
  C: ["정리하고 챙기는 일", "자료를 정리하고 정확히 챙기는 일에서 힘이 나요."],
};
const MI_TIP = {
  언어: "말하고 글로 쓰면 잘 기억해요. 배운 것은 글로 정리해 보세요.",
  논리: "왜 그런지 이유를 알면 잘해요. 공부할 때 이유를 꼭 붙여 보세요.",
  공간: "그림으로 그리면 잘 기억해요. 머릿속 지도를 그려 보세요.",
  대인: "친구와 함께 배우면 잘해요. 함께 묻고 답하는 게 최고예요.",
  운동: "몸을 움직이며 배우면 잘해요. 걸으면서 외우는 게 맞아요.",
  음악: "노래로 만들면 잘 외워요. 외울 말을 가사로 바꿔 불러 보세요.",
  자기성찰: "혼자 생각하는 시간이 힘이 돼요. 공부 끝나고 5분만 돌아보는 일기를 써 보세요.",
  자연: "관찰하고 나누는 눈이 강해요. 본 것을 모아 규칙을 찾아 보세요.",
};
const DEFENSE = {
  억압: ["참고 넘기기", "마음을 속에 넣고 참는 편이에요. 몸이 먼저 피곤해질 수 있어요. 힘들 때는 글로 10분만 꺼내 적어 보세요."],
  투사: ["남 탓 먼저 하기", "내 불편한 마음을 남 탓으로 돌리기 쉬워요. '정말 저 때문일까?' 한 번 더 물어보면 마음이 풀려요."],
  합리화: ["이유 찾기", "이유를 찾는 건 좋은 힘인데, 이유가 책임을 가릴 때도 있어요. 이유와 다음 행동을 나누어 생각해 보세요."],
  유머: ["농담으로 넘기기", "분위기를 밝게 하는 힘이에요. 다만 진짜 할 말을 미룰 때도 있어요. 웃긴 뒤에 핵심 한 문장을 꼭 말해 보세요."],
  부정: ["아닌 척하기", "힘든 사실을 인정하지 않고 지나갈 수 있어요. 작은 사실부터 '맞는 말'로 적어 보는 연습이 필요해요."],
  승화: ["좋은 쪽으로 바꾸기", "힘든 마음을 운동이나 만들기로 바꾸는 건강한 방식이에요. 이 힘을 계속 쓰면 강점이 돼요."],
  자기비난: ["나를 탓하기", "나를 너무 탓할 수 있어요. '내가 못해서' 대신 '무엇이 부족했나'로 바꿔 말해 보세요."],
  회피: ["피하고 미루기", "피하고 싶은 마음이 시작을 늦춰요. 딱 5분만 해보는 습관이 미루기를 뚫어요."],
};

function topKey(scores, prefix, keys) {
  let best = keys[0], bv = -1;
  keys.forEach((k) => { const v = scores[prefix + k] || 0; if (v > bv) { bv = v; best = k; } });
  return { key: best, value: bv };
}

mountQuiz({
  eyebrow: "3분 만에 끝나는 내 마음 검사",
  title: "내팔자24",
  introHtml: "사주풀이가 아니에요. 질문에 답하면 <b>내가 어떤 사람인지, 뭘 잘하는지, 뭘 조심해야 하는지</b>를 쉬운 말로 알려줘요.",
  introPoints: [
    "<b>안 하면</b> 내가 뭘 잘하는지 몰라 엉뚱한 일을 붙잡아요. <b>하면</b> 잘하는 일을 빨리 찾아요. <b>해결:</b> 진로 고민이 줄어요.",
    "<b>안 하면</b> 내 실력을 너무 크게 또는 작게 봐요. <b>하면</b> 내 실력을 맞게 알아요. <b>해결:</b> 자신감 문제가 풀려요.",
    "<b>안 하면</b> 같은 실수를 자꾸 반복해요. <b>하면</b> 고칠 것 2가지를 바로 알아요. <b>해결:</b> 공부·습관 문제가 줄어요.",
  ],
  minutes: 4,
  introNotice: "재미로 해보는 검사예요. 진짜 중요한 일은 경험과 믿는 어른의 말을 함께 생각하세요. 적은 답은 이 기기 안에만 있어요.",
  storageKey: "me-analyzer-result-v1",
  dimensions: [...BIG5.map((b) => ({ id: b.id, label: b.label })), { id: "logic", label: "규칙 찾기" }, { id: "verbal", label: "말의 뜻 알기" }, { id: "numeric", label: "수 계산" }],
  questions,
  analyzingMessages: ["내 답을 읽고 있어요…", "여러 검사를 함께 보고 있어요…", "쉬운 말로 결과를 쓰고 있어요…"],
  resultNotice: "이 검사는 내 답으로 보는 가벼운 검사예요. 큰 결정은 경험과 믿는 어른의 말을 함께 생각하세요. 한 달 뒤 다시 하면 달라진 점도 볼 수 있어요.",
  compute(answers, scores, QE) {
    const maxOf = (id) => questions.reduce((s, q) => s + Math.max(0, ...((q.options || []).map((o) => o.s?.[id] || 0))), 0);
    const bars = [
      ...BIG5.map((b) => ({ label: b.label, value: Math.round(((scores[b.id] || 0) / (maxOf(b.id) || 1)) * 100) })),
      { label: "규칙 찾기", value: scores.logic || 0 },
      { label: "말의 뜻 알기", value: scores.verbal || 0 },
      { label: "수 계산", value: scores.numeric || 0 },
    ];
    const cogAvg = Math.round(((scores.logic || 0) + (scores.verbal || 0) + (scores.numeric || 0)) / 3);

    const hol = topKey(scores, "hol_", ["R", "I", "A", "S", "E", "C"]);
    const mi = topKey(scores, "mi_", ["언어", "논리", "공간", "대인", "운동", "음악", "자기성찰", "자연"]);
    const def = topKey(scores, "def_", Object.keys(DEFENSE));
    const topBig = BIG5.reduce((a, b) => ((scores[b.id] || 0) > (scores[a.id] || 0) ? b : a), BIG5[0]);
    const lowBig = BIG5.reduce((a, b) => ((scores[b.id] || 0) < (scores[a.id] || 0) ? b : a), BIG5[0]);

    const selfEst = scores.self_est || 50;
    let metaMsg;
    if (selfEst >= 70 && cogAvg < 45) metaMsg = `스스로는 잘한다고 봤는데 생각 문제에서는 ${cogAvg}점이에요. 자신감은 좋지만 실력을 크게 볼 때 조심하세요. 남이 나를 어떻게 보는지 먼저 확인해 보세요.`;
    else if (selfEst <= 50 && cogAvg >= 65) metaMsg = `스스로는 낮게 봤는데 생각 문제에서는 ${cogAvg}점이 나왔어요. 실력보다 나를 낮게 보는 편이에요. 기회가 오면 겁내지 말고 일단 해 보세요.`;
    else metaMsg = `내가 본 나와 검사 결과가 비교적 잘 맞아요(${cogAvg}점). 이 감각이 강점이니, 큰 결정일 때도 믿되 근거도 꼭 확인하세요.`;

    const labels = answers.map((a) => a?.label || "");
    const reward = labels.find((l) => l.includes("칭찬받을") || l.includes("다 끝냈을") || l.includes("새로운 걸 배웠") || l.includes("방해하지 않을")) || "";
    const envLabel = labels.find((l) => l.includes("사람들이 있는") || l.includes("혼자만 있는") || l.includes("장소를 옮") || l.includes("음악을 들")) || "";

    let envTip = "집중이 잘 되는 곳을 내 생활에 고정해 보세요.";
    if (envLabel.includes("사람들이 있는")) envTip = "사람이 있는 곳(카페·도서관)에서 읽고 일하는 게 잘 맞아요. 집에서 혼자 하다가 흐트러졌다면 장소를 바꾸는 것만으로 집중이 달라질 수 있어요.";
    if (envLabel.includes("혼자만 있는")) envTip = "혼자만 있는 곳이 집중에 좋아요. 방해받지 않는 시간을 정하고 그 시간은 혼자만의 공간으로 지켜 보세요.";
    if (envLabel.includes("장소를 옮")) envTip = "장소를 옮길 때마다 새 힘이 나는 타입이에요. 카페·도서관·공원을 번갈아 써 보세요.";
    if (envLabel.includes("음악을 들")) envTip = "음악이 집중을 켜는 스위치예요. 공부할 때 듣는 노래 목록을 정해 두면 시작이 빨라져요.";

    const textAns = answers.find((a) => a?.type === "text");
    const txt = textAns?.text || "";
    let tags = [];
    let emotionNote = "";
    if (txt) {
      const words = txt.replace(/[^\w가-힣\s]/g, " ").split(/\s+/).filter((w) => w.length >= 2);
      const freq = {};
      words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));
      tags = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w);
      const emo = [["불안", "걱정"], ["우울", "우울한 마음"], ["힘들", "힘든 때"], ["좋아", "좋아하는 것"], ["꿈", "꿈"], ["겁", "무서움"], ["행복", "행복"], ["스트레스", "스트레스"]];
      const found = emo.filter(([k]) => txt.includes(k)).map(([, v]) => v);
      if (found.length) emotionNote = `내 이야기에서 '${found.join(", ")}' 이야기가 보여요. 이런 마음은 혼자 끙끙 앓기보다 글로 꺼내 정리하면 방향이 보이기 시작해요.`;
    }

    const strengths = [
      `<b>${QE.esc(topBig.label)}</b> — ${BIG5_TIP[topBig.id]}`,
      `<b>좋아하는 일: ${QE.esc(HOLLAND[hol.key][0])}</b> — ${HOLLAND[hol.key][1]} 맞지 않는 일을 오래 잡으면 힘이 빠져요. 이쪽 일을 먼저 찾아보세요.`,
      `<b>내가 잘하는 재능: ${QE.esc(mi.key)}</b> — ${MI_TIP[mi.key]}`,
      `<b>집중이 잘 되는 곳</b> — ${envTip}`,
    ];
    const cautions = [
      `<b>마음이 나를 지키는 방식: ${QE.esc(DEFENSE[def.key][0])}</b> — ${DEFENSE[def.key][1]}`,
      `<b>약한 부분: ${QE.esc(lowBig.label)}</b> — ${BIG5_LOW[lowBig.id]}`,
      `<b>내가 나를 보는 눈</b> — ${metaMsg}`,
    ];

    const extrasHtml = `
      <div class="section-title">쉬운 설명 한눈에 보기</div>
      <div class="detail-list">
        <span class="tag">${QE.esc(TYPE_NAME[topBig.id])}</span><span class="tag">좋아하는 일 ${QE.esc(HOLLAND[hol.key][0])}</span><span class="tag">잘하는 재능 ${QE.esc(mi.key)}</span><span class="tag">마음 지키기 ${QE.esc(DEFENSE[def.key][0])}</span>
        <p style="margin:12px 0 0">당신은 <b>${QE.esc(topBig.label)}</b>이 가장 커요. <b>${QE.esc(HOLLAND[hol.key][0])}</b> 할 때 힘이 나고, 배우는 방식은 <b>${QE.esc(mi.key)}</b> 쪽이 강해요. 생각 문제는 ${cogAvg}점이었고, 내가 본 나와 맞는지 비교한 내용은 위 ‘조심할 점’에 적었어요.</p>
        ${tags.length ? `<p>내 이야기에서 자주 나온 말: ${tags.map((t) => `<span class="tag">${QE.esc(t)}</span>`).join("")}</p>` : `<p>내 이야기를 쓰지 않아 자주 나온 말은 건너뛰었어요. 다시 할 때 써 보세요.</p>`}
        ${emotionNote ? `<p>${QE.esc(emotionNote)}</p>` : ""}
      </div>
      <div class="section-title">내가 지킬 3가지 약속</div>
      <ul>
        <li>나는 <b>${QE.esc(HOLLAND[hol.key][0])}</b> 할 때 힘이 난다. 맞는 일을 먼저 찾는다.</li>
        <li>내 마음 지키는 방식 ‘${QE.esc(DEFENSE[def.key][0])}’이 올라오면, 바로 말하지 말고 한 번 쉬었다 말한다.</li>
        <li>배울 땐 ${QE.esc(mi.key)} 방식으로 배우고, ${reward.includes("칭찬") ? "결과를 자주 보여주며 칭찬받을 때 힘이 난다" : reward.includes("끝냈") ? "끝내는 것을 가장 중요하게 여긴다" : reward.includes("배웠") ? "새로 배우는 것을 보상으로 삼는다" : "방해받지 않는 시간을 지킨다"}.</li>
      </ul>`;

    const firstSentence = (s) => s.split(". ")[0];
    const actions = [
      `고칠 것 하나: ${firstSentence(DEFENSE[def.key][1])}. 오늘부터 반응하기 전에 10초만 멈추는 연습을 해 보세요.`,
      `고칠 것 둘: ${firstSentence(BIG5_LOW[lowBig.id])}. 일주일 동안 이 한 가지만 생각하며 연습해 보세요.`,
      `7일 해보기: ${firstSentence(envTip)}. 이번 주 공부·일 장소를 그 방식으로 고정해 보세요.`,
      `한 달 뒤에 같은 검사를 다시 하고, 바뀐 점이 있는지 비교해 보세요.`,
    ];

    const details = [
      `내 성격에서 가장 큰 것: ${topBig.label} / 가장 작은 것: ${lowBig.label}`,
      `좋아하는 일: ${HOLLAND[hol.key][0]} · 잘하는 재능: ${mi.key}`,
      `생각 문제 점수: 규칙 찾기 ${scores.logic || 0}점 · 말의 뜻 ${scores.verbal || 0}점 · 수 계산 ${scores.numeric || 0}점`,
      txt ? `내 이야기: ${QE.esc(txt.slice(0, 90))}${txt.length > 90 ? "…" : ""}` : "내 이야기: (쓰지 않음 - 다시 할 때 써 보세요)",
    ];

    return {
      title: `${TYPE_NAME[topBig.id]} · 내팔자24 결과`,
      subtitle: "여러 검사를 함께 보고 쉬운 말로 풀어낸 결과예요.",
      scoreLabel: `${cogAvg}점`,
      scoreCaption: "생각 문제 점수 (6문제)",
      bars,
      strengths,
      cautions,
      extrasHtml,
      actions,
      details,
      cautionTitle: "조심할 점",
    };
  },
});
