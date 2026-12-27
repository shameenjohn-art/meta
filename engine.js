"use strict";
/* 공용 퀴즈/분석 엔진: config를 받아 질문 -> 분석 -> 결과 리포트를 렌더링합니다. */
window.QE = {
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
};

/* 질문마다 바뀌는 표정 캐릭터 (원본 SVG 얼굴) */
function faceSvg(kind) {
  const F = "#FFC93C", S = "#191F28";
  const base =
    `<circle cx="28" cy="34" r="11" fill="${F}" stroke="${S}" stroke-width="3"/>` +
    `<circle cx="92" cy="34" r="11" fill="${F}" stroke="${S}" stroke-width="3"/>` +
    `<circle cx="60" cy="62" r="42" fill="${F}" stroke="${S}" stroke-width="3"/>`;
  const cheek = `<ellipse cx="37" cy="74" rx="7" ry="4.5" fill="#FF9DB0" opacity=".85"/><ellipse cx="83" cy="74" rx="7" ry="4.5" fill="#FF9DB0" opacity=".85"/>`;
  const arc = (x) => `<path d="M${x - 6} 56 Q${x} 47 ${x + 6} 56" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${S}"/>`;
  const smile = `<path d="M49 67 Q60 81 71 67 Z" fill="${S}"/><ellipse cx="60" cy="72.5" rx="5" ry="2.8" fill="#FF8FB8"/>`;
  const heart = (x, y) => `<path d="M${x} ${y + 5} C ${x - 8} ${y - 4}, ${x - 3} ${y - 11}, ${x} ${y - 5} C ${x + 3} ${y - 11}, ${x + 8} ${y - 4}, ${x} ${y + 5} Z" fill="#FF4D7E"/>`;
  let inner = "";
  switch (kind) {
    case "curious":
      inner = dot(46, 54) + dot(74, 57) + `<path d="M38 43 Q46 38 55 43" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="72" r="4.5" fill="none" stroke="${S}" stroke-width="3"/>`;
      break;
    case "thinking":
      inner = dot(49, 56) + dot(77, 56) + `<path d="M50 74 Q55 70 60 74 Q65 78 70 74" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="94" cy="28" r="6" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="104" cy="16" r="4" fill="#fff" stroke="${S}" stroke-width="2.5"/>`;
      break;
    case "confident":
      inner = dot(46, 56) + dot(74, 56) + `<rect x="35" y="47" width="22" height="16" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><rect x="63" y="47" width="22" height="16" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><path d="M57 53 L63 53" stroke="${S}" stroke-width="3.5"/><path d="M49 68 Q60 79 71 68" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
      break;
    case "calm":
      inner = `<path d="M40 56 Q46 61 52 56" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M68 56 Q74 61 80 56" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M52 70 Q60 76 68 70" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
      break;
    case "shield":
      inner = dot(46, 58) + dot(74, 58) + `<path d="M38 46 L54 51" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M82 46 L66 51" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M52 74 L68 74" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M90 78 l13 -5 v14 c0 9 -6 15 -13 19 c-7 -4 -13 -10 -13 -19 v-14 Z" fill="#3182F6" stroke="${S}" stroke-width="2.5"/><path d="M83 89 l5 5 8 -9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
      break;
    case "love":
      inner = heart(46, 57) + heart(74, 57) + smile;
      break;
    case "sleepy":
      inner = `<path d="M40 57 L52 57" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M68 57 L80 57" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="72" r="4" fill="none" stroke="${S}" stroke-width="3"/><text x="88" y="32" font-size="17" font-weight="800" fill="#3182F6">Z</text><text x="99" y="19" font-size="12" font-weight="800" fill="#3182F6">z</text>`;
      break;
    case "speech":
      inner = dot(46, 56) + dot(74, 56) + smile + `<rect x="76" y="6" width="36" height="23" rx="11" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="86" cy="17.5" r="2.6" fill="${S}"/><circle cx="94" cy="17.5" r="2.6" fill="${S}"/><circle cx="102" cy="17.5" r="2.6" fill="${S}"/>`;
      break;
    case "mirror":
      inner = dot(46, 56) + dot(74, 56) + `<path d="M50 69 Q60 78 70 69" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="98" cy="22" r="13" fill="#E8F3FF" stroke="#3182F6" stroke-width="3"/><path d="M93 26 l4 -8" stroke="#3182F6" stroke-width="2.5" stroke-linecap="round"/>`;
      break;
    case "star":
      inner = arc(46) + arc(74) + smile + `<path d="M97 12 l3.4 6.9 7.6 1.1 -5.5 5.3 1.3 7.5 -6.8-3.5 -6.8 3.5 1.3-7.5 -5.5-5.3 7.6-1.1 Z" fill="#FFD23C" stroke="${S}" stroke-width="2"/>`;
      break;
    default: // happy
      inner = arc(46) + arc(74) + smile;
  }
  return `<svg viewBox="0 0 120 120" role="img" aria-label="표정 캐릭터">${base}${cheek}${inner}</svg>`;
}
function faceForModule(module) {
  const map = {
    "내 성격": "curious",
    "좋아하는 일": "star",
    "내가 잘하는 것": "confident",
    "마음이 나를 지키는 방식": "shield",
    "힘나는 것": "love",
    "생각 문제": "thinking",
    "내가 보는 나": "mirror",
    "내 이야기 쓰기": "speech",
  };
  return map[module] || "happy";
}

/* 새 캐릭터: 흰 동체에 노란 귀와 손, 초록 발을 가진 둥근 친구 (표정만 바뀝니다) */
function faceSvgNew(kind) {
  const S = "#191F28";
  const feet =
    `<ellipse cx="50" cy="124" rx="13" ry="8" fill="#35C26E" stroke="${S}" stroke-width="3"/>` +
    `<path d="M42 120 v6 M47 119 v7" stroke="${S}" stroke-width="2.5" stroke-linecap="round"/>` +
    `<ellipse cx="90" cy="124" rx="13" ry="8" fill="#FFD23C" stroke="${S}" stroke-width="3"/>`;
  const body =
    `<path d="M70 14 C95 14 110 38 110 68 C110 98 94 120 70 120 C46 120 30 98 30 68 C30 38 45 14 70 14 Z" fill="#fff" stroke="${S}" stroke-width="3.5"/>` +
    `<ellipse cx="70" cy="99" rx="19" ry="15" fill="#FFE89A" opacity=".85"/>` +
    `<ellipse cx="40" cy="52" rx="10" ry="24" fill="#FFD23C" stroke="${S}" stroke-width="3" transform="rotate(12 40 52)"/>` +
    `<ellipse cx="100" cy="52" rx="10" ry="24" fill="#FFD23C" stroke="${S}" stroke-width="3" transform="rotate(-12 100 52)"/>` +
    `<circle cx="34" cy="96" r="9" fill="#FFD23C" stroke="${S}" stroke-width="3"/><circle cx="106" cy="96" r="9" fill="#FFD23C" stroke="${S}" stroke-width="3"/>` +
    `<path d="M29 89 l-2 -6 M34 87 v-7 M39 89 l2 -6" stroke="${S}" stroke-width="2.5" stroke-linecap="round"/><path d="M101 89 l-2 -6 M106 87 v-7 M111 89 l2 -6" stroke="${S}" stroke-width="2.5" stroke-linecap="round"/>`;
  const cheek = `<ellipse cx="47" cy="76" rx="6" ry="4" fill="#FF9DB0" opacity=".85"/><ellipse cx="93" cy="76" rx="6" ry="4" fill="#FF9DB0" opacity=".85"/>`;
  const arc = (x) => `<path d="M${x - 6} 62 Q${x} 53 ${x + 6} 62" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${S}"/>`;
  const smile = `<path d="M62 76 Q70 89 78 76 Z" fill="${S}"/><ellipse cx="70" cy="82" rx="4.5" ry="2.6" fill="#FF8FB8"/>`;
  const heart = (x, y) => `<path d="M${x} ${y + 5} C ${x - 8} ${y - 4}, ${x - 3} ${y - 11}, ${x} ${y - 5} C ${x + 3} ${y - 11}, ${x + 8} ${y - 4}, ${x} ${y + 5} Z" fill="#FF4D7E"/>`;
  let inner = "";
  switch (kind) {
    case "curious":
      inner = dot(58, 60) + dot(82, 63) + `<path d="M50 50 Q58 45 66 50" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="70" cy="80" r="4.5" fill="none" stroke="${S}" stroke-width="3"/>`;
      break;
    case "thinking":
      inner = dot(61, 62) + dot(85, 62) + `<path d="M62 82 Q66 78 70 82 Q74 86 78 82" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="112" cy="34" r="6" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="122" cy="22" r="4" fill="#fff" stroke="${S}" stroke-width="2.5"/>`;
      break;
    case "confident":
      inner = dot(58, 62) + dot(82, 62) + `<rect x="47" y="53" width="20" height="15" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><rect x="73" y="53" width="20" height="15" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><path d="M67 59 L73 59" stroke="${S}" stroke-width="3.5"/><path d="M61 76 Q70 86 79 76" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
      break;
    case "calm":
      inner = `<path d="M52 62 Q58 67 64 62" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M76 62 Q82 67 88 62" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M64 78 Q70 84 76 78" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
      break;
    case "shield":
      inner = dot(58, 64) + dot(82, 64) + `<path d="M50 52 L64 57" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M90 52 L76 57" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M63 82 L77 82" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M107 86 l12 -5 v13 c0 9 -5.5 14 -12 18 c-6.5 -4 -12 -9 -12 -18 v-13 Z" fill="#3182F6" stroke="${S}" stroke-width="2.5"/><path d="M101 98 l4.5 4.5 7 -8" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`;
      break;
    case "love":
      inner = heart(58, 63) + heart(82, 63) + smile;
      break;
    case "sleepy":
      inner = `<path d="M52 62 L64 62" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M76 62 L88 62" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="70" cy="79" r="3.8" fill="none" stroke="${S}" stroke-width="3"/><text x="108" y="34" font-size="17" font-weight="800" fill="#3182F6">Z</text><text x="119" y="21" font-size="12" font-weight="800" fill="#3182F6">z</text>`;
      break;
    case "speech":
      inner = dot(58, 62) + dot(82, 62) + smile + `<rect x="96" y="8" width="36" height="23" rx="11" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="106" cy="19.5" r="2.6" fill="${S}"/><circle cx="114" cy="19.5" r="2.6" fill="${S}"/><circle cx="122" cy="19.5" r="2.6" fill="${S}"/>`;
      break;
    case "mirror":
      inner = dot(58, 62) + dot(82, 62) + `<path d="M62 77 Q70 85 78 77" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><circle cx="112" cy="28" r="13" fill="#E8F3FF" stroke="#3182F6" stroke-width="3"/><path d="M107 32 l4 -8" stroke="#3182F6" stroke-width="2.5" stroke-linecap="round"/>`;
      break;
    case "star":
      inner = arc(58) + arc(82) + smile + `<path d="M114 14 l3.2 6.5 7.2 1 -5.2 5 1.2 7.1 -6.4 -3.3 -6.4 3.3 1.2 -7.1 -5.2 -5 7.2 -1 Z" fill="#FFD23C" stroke="${S}" stroke-width="2"/>`;
      break;
    default:
      inner = arc(58) + arc(82) + smile;
  }
  return `<svg viewBox="0 0 140 140" role="img" aria-label="표정 캐릭터">${feet}${body}${cheek}${inner}</svg>`;
}

/* 새 캐릭터2: 점쟁이 옷을 입은 새 (갓 + 색동 조끼 + 부리). 표정과 소품만 질문마다 바뀝니다. */
function faceSvgBird(kind) {
  const S = "#191F28";
  const tail =
    `<ellipse cx="38" cy="116" rx="9" ry="16" fill="#BFE0FF" stroke="${S}" stroke-width="3" transform="rotate(24 38 116)"/>` +
    `<ellipse cx="102" cy="116" rx="9" ry="16" fill="#BFE0FF" stroke="${S}" stroke-width="3" transform="rotate(-24 102 116)"/>`;
  const feet =
    `<ellipse cx="54" cy="134" rx="12" ry="7" fill="#FF8A3C" stroke="${S}" stroke-width="3"/>` +
    `<ellipse cx="86" cy="134" rx="12" ry="7" fill="#FF8A3C" stroke="${S}" stroke-width="3"/>` +
    `<path d="M47 131 v6 M54 130 v7 M61 131 v6" stroke="${S}" stroke-width="2.2" stroke-linecap="round"/><path d="M79 131 v6 M86 130 v7 M93 131 v6" stroke="${S}" stroke-width="2.2" stroke-linecap="round"/>`;
  const body =
    `<path d="M70 30 C92 30 104 52 104 82 C104 108 90 126 70 126 C50 126 36 108 36 82 C36 52 48 30 70 30 Z" fill="#FFF7E6" stroke="${S}" stroke-width="3.5"/>` +
    `<path d="M43 92 Q70 105 97 92 L101 108 Q93 125 70 125 Q47 125 39 108 Z" fill="#E14B4B"/>` +
    `<path d="M58 86 L70 100 L82 86 L82 93 L70 107 L58 93 Z" fill="#fff" stroke="${S}" stroke-width="2.5"/>` +
    `<circle cx="70" cy="110" r="3" fill="#FFD23C" stroke="${S}" stroke-width="2"/><circle cx="70" cy="119" r="3" fill="#FFD23C" stroke="${S}" stroke-width="2"/>` +
    `<circle cx="50" cy="108" r="6" fill="#3182F6" stroke="${S}" stroke-width="2.5"/>` +
    `<rect x="84" y="103" width="12" height="9" rx="2" fill="#FFD23C" stroke="${S}" stroke-width="2.5" transform="rotate(14 90 107)"/>`;
  const wings =
    `<ellipse cx="33" cy="84" rx="10" ry="21" fill="#FFE1A8" stroke="${S}" stroke-width="3" transform="rotate(18 33 84)"/>` +
    `<ellipse cx="107" cy="84" rx="10" ry="21" fill="#FFE1A8" stroke="${S}" stroke-width="3" transform="rotate(-18 107 84)"/>` +
    `<ellipse cx="42" cy="34" rx="7" ry="12" fill="#FFD23C" stroke="${S}" stroke-width="2.5" transform="rotate(18 42 34)"/>` +
    `<ellipse cx="98" cy="34" rx="7" ry="12" fill="#FFD23C" stroke="${S}" stroke-width="2.5" transform="rotate(-18 98 34)"/>`;
  const hat =
    `<ellipse cx="70" cy="29" rx="39" ry="8.5" fill="#2B2B2B" stroke="${S}" stroke-width="3"/>` +
    `<path d="M53 28 L56 7 Q70 1 84 7 L87 28 Z" fill="#2B2B2B" stroke="${S}" stroke-width="3"/>` +
    `<rect x="54.5" y="19" width="31" height="7" fill="#E14B4B"/>`;
  const cheek = `<ellipse cx="45" cy="78" rx="6.5" ry="4.2" fill="#FF9DB0" opacity=".85"/><ellipse cx="95" cy="78" rx="6.5" ry="4.2" fill="#FF9DB0" opacity=".85"/>`;
  const arc = (x) => `<path d="M${x - 6} 66 Q${x} 57 ${x + 6} 66" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${S}"/>`;
  const beak = `<path d="M61 75 L79 75 L70 86 Z" fill="#FF8A3C" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>`;
  const beakOpen = `<path d="M61 74 L79 74 L70 82 Z" fill="#FF8A3C" stroke="${S}" stroke-width="3" stroke-linejoin="round"/><path d="M64 84 L76 84 L70 90 Z" fill="#FF8A3C" stroke="${S}" stroke-width="3" stroke-linejoin="round"/>`;
  const heart = (x, y) => `<path d="M${x} ${y + 5} C ${x - 8} ${y - 4}, ${x - 3} ${y - 11}, ${x} ${y - 5} C ${x + 3} ${y - 11}, ${x + 8} ${y - 4}, ${x} ${y + 5} Z" fill="#FF4D7E"/>`;
  let inner = "";
  switch (kind) {
    case "curious":
      inner = dot(56, 64) + dot(84, 67) + `<path d="M48 54 Q56 49 64 54" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="70" cy="81" rx="5" ry="4" fill="#FF8A3C" stroke="${S}" stroke-width="3"/>`;
      break;
    case "thinking":
      inner = dot(59, 66) + dot(87, 66) + beak + `<circle cx="114" cy="42" r="6" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="124" cy="30" r="4" fill="#fff" stroke="${S}" stroke-width="2.5"/>`;
      break;
    case "confident":
      inner = dot(56, 66) + dot(84, 66) + beak + `<rect x="45" y="57" width="20" height="15" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><rect x="75" y="57" width="20" height="15" rx="5" fill="none" stroke="${S}" stroke-width="3.5"/><path d="M65 63 L75 63" stroke="${S}" stroke-width="3.5"/>`;
      break;
    case "calm":
      inner = `<path d="M50 66 Q56 71 62 66" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M78 66 Q84 71 90 66" fill="none" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/>` + beak;
      break;
    case "shield":
      inner = dot(56, 68) + dot(84, 68) + `<path d="M48 56 L62 61" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M92 56 L78 61" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M62 79 L78 79 L70 86 Z" fill="#FF8A3C" stroke="${S}" stroke-width="3" stroke-linejoin="round"/><path d="M104 100 l11 -4.5 v12 c0 8 -5 13 -11 16.5 c-6 -3.5 -11 -8.5 -11 -16.5 v-12 Z" fill="#3182F6" stroke="${S}" stroke-width="2.5"/><path d="M98 108 l4 4 6.5 -7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
      break;
    case "love":
      inner = heart(56, 67) + heart(84, 67) + beakOpen;
      break;
    case "sleepy":
      inner = `<path d="M50 66 L62 66" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><path d="M78 66 L90 66" stroke="${S}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="70" cy="81" rx="4.5" ry="3.6" fill="#FF8A3C" stroke="${S}" stroke-width="3"/><text x="106" y="42" font-size="17" font-weight="800" fill="#3182F6">Z</text><text x="117" y="29" font-size="12" font-weight="800" fill="#3182F6">z</text>`;
      break;
    case "speech":
      inner = dot(56, 66) + dot(84, 66) + beakOpen + `<rect x="98" y="6" width="36" height="23" rx="11" fill="#fff" stroke="${S}" stroke-width="3"/><circle cx="108" cy="17.5" r="2.6" fill="${S}"/><circle cx="116" cy="17.5" r="2.6" fill="${S}"/><circle cx="124" cy="17.5" r="2.6" fill="${S}"/>`;
      break;
    case "mirror":
      inner = dot(56, 66) + dot(84, 66) + beak + `<circle cx="114" cy="34" r="13" fill="#E8F3FF" stroke="#3182F6" stroke-width="3"/><path d="M109 38 l4 -8" stroke="#3182F6" stroke-width="2.5" stroke-linecap="round"/>`;
      break;
    case "star":
      inner = arc(56) + arc(84) + beakOpen + `<path d="M118 16 l3.2 6.5 7.2 1 -5.2 5 1.2 7.1 -6.4 -3.3 -6.4 3.3 1.2 -7.1 -5.2 -5 7.2 -1 Z" fill="#FFD23C" stroke="${S}" stroke-width="2"/>`;
      break;
    default:
      inner = arc(56) + arc(84) + beakOpen;
  }
  return `<svg viewBox="0 0 140 144" role="img" aria-label="표정 캐릭터">${tail}${feet}${body}${wings}${hat}${cheek}${inner}</svg>`;
}

/* 캐릭터 최종안: 공공앱 로고처럼 단순한 도형 마크 (새 + 갓 + 조끼 띠) */
function faceSvgLogo(kind) {
  const N = "#191F28";
  const body =
    `<circle cx="60" cy="68" r="40" fill="#fff" stroke="${N}" stroke-width="4"/>` +
    `<path d="M38 88 Q60 101 82 88 L86 99 Q60 113 34 99 Z" fill="#E14B4B"/>` +
    `<circle cx="60" cy="100" r="2.6" fill="#fff"/>` +
    `<path d="M79 70 Q93 82 83 97" fill="none" stroke="${N}" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="50" cy="110" rx="7" ry="4" fill="#FF8A3C"/><ellipse cx="70" cy="110" rx="7" ry="4" fill="#FF8A3C"/>`;
  const hat =
    `<path d="M42 36 A19 19 0 0 1 78 36 Z" fill="${N}"/>` +
    `<rect x="48" y="29" width="24" height="5" rx="2.5" fill="#E14B4B"/>` +
    `<ellipse cx="60" cy="37" rx="30" ry="6" fill="${N}"/>`;
  const arc = (x) => `<path d="M${x - 6} 64 Q${x} 56 ${x + 6} 64" fill="none" stroke="${N}" stroke-width="3.5" stroke-linecap="round"/>`;
  const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${N}"/>`;
  const beak = `<path d="M52 72 L68 72 L60 82 Z" fill="#FF8A3C"/>`;
  const beakOpen = `<path d="M52 71 L68 71 L60 79 Z" fill="#FF8A3C"/><path d="M55 81 L65 81 L60 87 Z" fill="#FF8A3C"/>`;
  const heart = (x, y) => `<path d="M${x} ${y + 5} C ${x - 8} ${y - 4}, ${x - 3} ${y - 11}, ${x} ${y - 5} C ${x + 3} ${y - 11}, ${x + 8} ${y - 4}, ${x} ${y + 5} Z" fill="#E14B4B"/>`;
  let inner = "";
  switch (kind) {
    case "curious":
      inner = dot(48, 62) + dot(72, 64) + `<path d="M42 54 Q48 50 55 53" fill="none" stroke="${N}" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="60" cy="79" rx="5" ry="4" fill="#FF8A3C"/>`;
      break;
    case "thinking":
      inner = dot(51, 64) + dot(75, 64) + beak + `<circle cx="92" cy="40" r="5" fill="none" stroke="${N}" stroke-width="3"/><circle cx="101" cy="30" r="3.4" fill="none" stroke="${N}" stroke-width="2.6"/>`;
      break;
    case "confident":
      inner = dot(48, 64) + dot(72, 64) + beak + `<circle cx="48" cy="64" r="9" fill="none" stroke="${N}" stroke-width="3.2"/><circle cx="72" cy="64" r="9" fill="none" stroke="${N}" stroke-width="3.2"/><path d="M57 63 L63 63" stroke="${N}" stroke-width="3.2"/>`;
      break;
    case "calm":
      inner = `<path d="M42 64 Q48 68 54 64" fill="none" stroke="${N}" stroke-width="3.5" stroke-linecap="round"/><path d="M66 64 Q72 68 78 64" fill="none" stroke="${N}" stroke-width="3.5" stroke-linecap="round"/>` + beak;
      break;
    case "shield":
      inner = dot(48, 66) + dot(72, 66) + `<path d="M42 56 L54 60" stroke="${N}" stroke-width="3.2" stroke-linecap="round"/><path d="M78 56 L66 60" stroke="${N}" stroke-width="3.2" stroke-linecap="round"/><path d="M52 76 L68 76 L60 83 Z" fill="#FF8A3C"/><path d="M88 92 l9 -3.5 v10 c0 6.5 -4 10.5 -9 13.5 c-5 -3 -9 -7 -9 -13.5 v-10 Z" fill="#3182F6"/>`;
      break;
    case "love":
      inner = heart(48, 65) + heart(72, 65) + beakOpen;
      break;
    case "sleepy":
      inner = `<path d="M42 64 L54 64" stroke="${N}" stroke-width="3.5" stroke-linecap="round"/><path d="M66 64 L78 64" stroke="${N}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="60" cy="79" rx="4.4" ry="3.6" fill="#FF8A3C"/><text x="90" y="42" font-size="15" font-weight="800" fill="#3182F6">Z</text><text x="100" y="31" font-size="11" font-weight="800" fill="#3182F6">z</text>`;
      break;
    case "speech":
      inner = dot(48, 64) + dot(72, 64) + beakOpen + `<rect x="86" y="14" width="30" height="19" rx="9" fill="#fff" stroke="${N}" stroke-width="3"/><circle cx="95" cy="23.5" r="2.2" fill="${N}"/><circle cx="101" cy="23.5" r="2.2" fill="${N}"/><circle cx="107" cy="23.5" r="2.2" fill="${N}"/>`;
      break;
    case "mirror":
      inner = dot(48, 64) + dot(72, 64) + beak + `<circle cx="94" cy="38" r="11" fill="#E8F3FF" stroke="#3182F6" stroke-width="3"/><path d="M90 42 l3.5 -7" stroke="#3182F6" stroke-width="2.4" stroke-linecap="round"/>`;
      break;
    case "star":
      inner = arc(48) + arc(72) + beakOpen + `<path d="M100 16 L103 23 L110 24 L104.5 28.5 L106 35.5 L100 32 L94 35.5 L95.5 28.5 L90 24 L97 23 Z" fill="#FFD23C"/>`;
      break;
    default:
      inner = arc(48) + arc(72) + beakOpen;
  }
  return `<svg viewBox="0 0 120 120" role="img" aria-label="표정 캐릭터">${body}${hat}${inner}</svg>`;
}

function mountQuiz(config) {
  const root = document.getElementById("app");
  const dims = config.dimensions; // [{id,label}]
  let answers = []; // index별 {type, label, scores, text}
  let current = 0;
  let lastResult = null;

  const sumScores = () => {
    const s = {};
    dims.forEach((d) => (s[d.id] = 0));
    answers.forEach((a) => {
      if (!a) return;
      Object.entries(a.scores || {}).forEach(([k, v]) => { s[k] = (s[k] || 0) + v; });
      if (a.extraScores) Object.entries(a.extraScores).forEach(([k, v]) => { s[k] = (s[k] || 0) + v; });
    });
    return s;
  };

  function renderIntro() {
    root.innerHTML = `
      
      <div class="q-char intro-char">${faceSvgLogo("happy")}</div>
      <h1>${QE.esc(config.title)}</h1>
      <p class="lede">${config.introHtml}</p>
      <div class="card">
        <h2>해야 하는 이유</h2>
        <ul class="reason-list">${config.introPoints.map((p) => `<li>${p}</li>`).join("")}</ul>
        <div class="btn-row"><button class="btn" id="startBtn">시작하기</button></div>
        ${config.introNotice ? `<p class="notice" style="margin-top:14px">${config.introNotice}</p>` : ""}
      </div>
      `;
    document.getElementById("startBtn").addEventListener("click", () => { current = 0; answers = []; renderQuestion(); });
  }

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(config.storageKey) || "null"); } catch { return null; }
  }

  function renderQuestion() {
    const q = config.questions[current];
    const total = config.questions.length;
    const pct = Math.round((current / total) * 100);
    root.innerHTML = `
      
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="card">
        <div class="q-head">
          <div class="q-char">${faceSvgLogo(faceForModule(q.module))}</div>
          <div class="q-head-text">
            ${q.module ? `<span class="tag">${QE.esc(q.module)}</span>` : ""}
            <div class="q-text">${q.text}</div>
          </div>
        </div>
        ${q.sub ? `<p class="q-sub">${q.sub}</p>` : ""}
        <div id="qBody"></div>
        <div class="nav-row">
          <span></span>
          <button class="linkbtn" id="prevBtn" ${current === 0 ? "disabled" : ""}>이전</button>
        </div>
      </div>`;
    const body = document.getElementById("qBody");
    document.getElementById("prevBtn").addEventListener("click", () => { if (current > 0) { current--; renderQuestion(); } });

    if (q.type === "text") {
      body.innerHTML = `
        <textarea class="free" id="freeText" placeholder="${QE.esc(q.placeholder || "솔직하게 써 보세요. 짧아도 괜찮아요.")}">${QE.esc(answers[current]?.text || "")}</textarea>
        <div class="btn-row"><button class="btn secondary" id="skipBtn">쓰지 않고 넘어가기</button><button class="btn" id="nextBtn">${current === total - 1 ? "분석 시작하기" : "다음으로"}</button></div>`;
      document.getElementById("nextBtn").addEventListener("click", () => {
        const text = document.getElementById("freeText").value.trim();
        answers[current] = { type: "text", label: text ? "입력함" : "건너뜀", text, scores: {} };
        advance();
      });
      document.getElementById("skipBtn").addEventListener("click", () => {
        answers[current] = { type: "text", label: "건너뜀", text: "", scores: {} };
        advance();
      });
      document.getElementById("freeText").focus();
    } else {
      const box = document.createElement("div");
      box.className = "options";
      q.options.forEach((opt, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt" + (answers[current]?.choiceIdx === i ? " selected" : "");
        b.innerHTML = opt.t;
        b.addEventListener("click", () => {
          answers[current] = { type: "choice", choiceIdx: i, label: opt.t.replace(/<[^>]+>/g, ""), scores: opt.s || {}, extraScores: opt.extra || null };
          box.querySelectorAll(".opt").forEach((x) => x.classList.remove("selected"));
          b.classList.add("selected");
          setTimeout(advance, 220);
        });
        box.appendChild(b);
      });
      body.appendChild(box);
    }
  }

  function advance() {
    if (current === config.questions.length - 1) renderAnalyzing();
    else { current++; renderQuestion(); }
  }

  function renderAnalyzing() {
    root.innerHTML = `
      <div class="card analyze-box">
        <div class="spinner"></div>
        <h2>분석 중이에요…</h2>
        <p class="detail-list" id="analyzeMsg">${config.analyzingMessages?.[0] || "답변을 차분히 읽고 있어요."}</p>
      </div>`;
    const msgs = config.analyzingMessages?.length ? config.analyzingMessages : ["분석 중…"];
    let i = 0;
    const iv = setInterval(() => {
      i = (i + 1) % msgs.length;
      const el = document.getElementById("analyzeMsg");
      if (el) el.textContent = msgs[i];
    }, 650);
    setTimeout(() => { clearInterval(iv); renderResult(); }, 1900);
  }

  function renderResult() {
    const scores = sumScores();
    const result = config.compute(answers, scores, QE);
    lastResult = result;
    try {
      localStorage.setItem(config.storageKey, JSON.stringify({
        date: new Date().toLocaleString("ko-KR"), title: result.title, scoreLabel: result.scoreLabel, resultTitle: result.title,
      }));
    } catch { /* 저장 실패 무시 */ }

    const maxBar = Math.max(1, ...result.bars.map((b) => b.value));
    root.innerHTML = `
      
      <div class="card">
        ${config.eyebrow ? `<span class="eyebrow">${QE.esc(config.eyebrow)} 결과</span>` : ""}
        <div class="result-title">${result.titleHtml || QE.esc(result.title)}</div>
        <p class="lede" style="margin-bottom:4px">${result.subtitle || ""}</p>
        <div class="score-big">${QE.esc(result.scoreLabel)}</div>
        <div class="score-label">${QE.esc(result.scoreCaption || "")}</div>
        <div style="margin-top:18px">
          ${result.bars.map((b, i) => `
            <div class="bar-row">
              <div class="bar-head"><span>${QE.esc(b.label)}</span><span>${b.value}점</span></div>
              <div class="bar-track"><div class="bar-fill" data-w="${Math.round((b.value / maxBar) * 100)}" data-i="${i}"></div></div>
            </div>`).join("")}
        </div>
        ${result.strengths?.length ? `<div class="section-title">내 강점</div><ul>${result.strengths.map((s) => `<li>${s}</li>`).join("")}</ul>` : ""}
        ${result.cautions?.length ? `<div class="section-title">${QE.esc(result.cautionTitle || "조심할 점")}</div><ul>${result.cautions.map((s) => `<li>${s}</li>`).join("")}</ul>` : ""}
        ${result.extrasHtml || ""}
        ${result.actions?.length ? `<div class="section-title">바로 해볼 행동 (체크해 보세요)</div>
          <ul class="check-actions">${result.actions.map((a, i) => `<li><label><input type="checkbox" data-act="${i}"> ${a}</label></li>`).join("")}</ul>` : ""}
        ${result.details?.length ? `<div class="section-title">내 답 요약</div><div class="detail-list">${result.details.map((d) => `· ${d}`).join("<br>")}</div>` : ""}
        <p class="notice" style="margin-top:18px">${config.resultNotice || ""}</p>
        <div class="share-box">
          <div class="share-title">결과 공유하기</div>
          <button class="btn kakao-btn" id="kakaoBtn">카카오톡으로 보내기</button>
          <div class="share-row">
            <button class="btn secondary" id="linkCopyBtn">링크 복사</button>
            <button class="btn secondary" id="copyBtn">결과 복사하기</button>
          </div>
          <p class="notice">휴대폰에서는 공유 목록이 열려요. 목록이 안 열리면 결과와 링크가 복사돼요.</p>
        </div>
        <div class="btn-row">
          <button class="btn secondary" id="retryBtn">다시 검사하기</button>
        </div>
        <p class="notice" id="copyMsg"></p>
      </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.querySelectorAll(".bar-fill").forEach((f) => (f.style.width = f.dataset.w + "%"));
    }));
    root.querySelectorAll(".check-actions input").forEach((cb) =>
      cb.addEventListener("change", () => cb.closest("li").classList.toggle("done", cb.checked)));
    document.getElementById("retryBtn").addEventListener("click", renderIntro);
    document.getElementById("linkCopyBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        document.getElementById("copyMsg").textContent = "링크가 복사됐어요. 어디에나 붙여넣어 공유하세요.";
      } catch {
        document.getElementById("copyMsg").textContent = "링크 복사가 막혔어요. 주소창의 주소를 복사해 주세요.";
      }
    });
    document.getElementById("kakaoBtn").addEventListener("click", async () => {
      const text = `[${config.title}] ${result.title} (점수 ${result.scoreLabel})`;
      const url = location.href;
      // 1) 휴대폰이면 공유 목록이 열려요. 거기서 카카오톡을 고르면 바로 보낼 수 있어요.
      if (navigator.share) {
        try {
          await navigator.share({ title: "내팔자24 결과", text, url });
          return;
        } catch (e) {
          if (e && e.name === "AbortError") return;
        }
      }
      // 2) 카카오 앱 키가 있으면 정식 카카오톡 공유창을 열어요.
      const key = window.KAKAO_JS_KEY || "";
      if (key && window.Kakao && window.Kakao.isInitialized && window.Kakao.isInitialized()) {
        try {
          await window.Kakao.Share.sendDefault({
            objectType: "feed",
            content: {
              title: result.title,
              description: `${config.title} · ${result.scoreLabel}`,
              link: { mobileWebUrl: url, webUrl: url },
            },
            buttons: [{ title: "나도 검사하기", link: { mobileWebUrl: url, webUrl: url } }],
          });
          document.getElementById("copyMsg").textContent = "카카오톡 공유창을 열었어요.";
          return;
        } catch (e) { /* 아래 방식으로 폴백 */ }
      }
      // 3) 마지막 방법: 결과와 링크를 복사해요. 카카오톡 대화창에 붙여넣으면 보내기 끝!
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        document.getElementById("copyMsg").textContent = "결과와 링크를 복사했어요. 카카오톡 대화창에 붙여넣어 보내세요!";
      } catch {
        document.getElementById("copyMsg").textContent = `링크: ${url} — 이걸 복사해서 카카오톡에 보내세요!`;
      }
    });
    document.getElementById("copyBtn").addEventListener("click", async () => {
      const lines = [
        `[${config.title}] ${result.title}`,
        result.scoreCaption ? `${result.scoreCaption}: ${result.scoreLabel}` : "",
        "",
        ...result.bars.map((b) => `${b.label}: ${b.value}점`),
        "",
        ...(result.strengths || []).map((s) => `- 강점: ${s.replace(/<[^>]+>/g, "")}`),
        ...(result.cautions || []).map((s) => `- 조심할 점: ${s.replace(/<[^>]+>/g, "")}`),
        "",
        ...(result.actions || []).map((a, i) => `${i + 1}. ${a.replace(/<[^>]+>/g, "")}`),
      ].filter(Boolean).join("\n");
      try {
        await navigator.clipboard.writeText(lines);
        document.getElementById("copyMsg").textContent = "복사했어요! 메모장에 붙여넣어 보세요.";
      } catch {
        document.getElementById("copyMsg").textContent = "복사가 막혔어요. 화면을 캡처해서 저장해 보세요.";
      }
    });
  }

  renderIntro();
}
window.mountQuiz = mountQuiz;
