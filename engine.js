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
      
      <div><span class="eyebrow">${QE.esc(config.eyebrow)}</span></div>
      <div class="q-char intro-char">${faceSvg("happy")}</div>
      <h1>${QE.esc(config.title)}</h1>
      <p class="lede">${config.introHtml}</p>
      <div class="card">
        <h2>해야 하는 이유</h2>
        <ul>${config.introPoints.map((p) => `<li>${p}</li>`).join("")}</ul>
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
        ${q.module ? `<span class="tag">${QE.esc(q.module)}</span>` : ""}
        <div class="q-char">${faceSvg(faceForModule(q.module))}</div>
        <div class="q-text">${q.text}</div>
        ${q.sub ? `<p class="q-sub">${q.sub}</p>` : ""}
        <div id="qBody"></div>
        <div class="nav-row">
          <button class="linkbtn" id="prevBtn" ${current === 0 ? "disabled style='visibility:hidden'" : ""}>← 이전</button>
          <span class="notice">언제든 이전으로 돌아갈 수 있어요</span>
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
        <span class="eyebrow">${QE.esc(config.eyebrow)} 결과</span>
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
          <p class="notice">카카오톡 버튼을 누르면 내 결과가 복사돼요. 대화창에 붙여넣으면 보내기 끝이에요!</p>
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
      try { await navigator.clipboard.writeText(`${text}\n${url}`); } catch { /* 복사 실패 무시 */ }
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
      document.getElementById("copyMsg").textContent = "결과 문장과 링크를 복사했어요. 카카오톡 대화창에 붙여넣어 보내세요!";
      window.open(`https://sharer.kakao.com/toggle/share?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`, "_blank");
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
