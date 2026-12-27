"use strict";
/* 공용 퀴즈/분석 엔진: config를 받아 질문 -> 분석 -> 결과 리포트를 렌더링합니다. */
window.QE = {
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
};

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
      <h1>${QE.esc(config.title)}</h1>
      <p class="lede">${config.introHtml}</p>
      <div class="card">
        <h2>이렇게 진행돼요</h2>
        <ul>${config.introPoints.map((p) => `<li>${p}</li>`).join("")}</ul>
        <div class="meta"><span>질문 ${config.questions.length}개</span><span>약 ${config.minutes}분</span><span>결과는 이 브라우저에만 저장돼요</span></div>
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
      <div class="progress-label">${current + 1} / ${total}번째 질문</div>
      <div class="card">
        ${q.module ? `<span class="tag">${QE.esc(q.module)}</span>` : ""}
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
        <div class="btn-row"><button class="btn" id="nextBtn">${current === total - 1 ? "분석 시작하기" : "다음으로"}</button></div>`;
      document.getElementById("nextBtn").addEventListener("click", () => {
        const text = document.getElementById("freeText").value.trim();
        answers[current] = { type: "text", label: text ? "입력함" : "건너뜀", text, scores: {} };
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
        ${result.strengths?.length ? `<div class="section-title">강점 · 잘 되는 방식</div><ul>${result.strengths.map((s) => `<li>${s}</li>`).join("")}</ul>` : ""}
        ${result.cautions?.length ? `<div class="section-title">${QE.esc(result.cautionTitle || "조심할 점 · 블라인드 스폿")}</div><ul>${result.cautions.map((s) => `<li>${s}</li>`).join("")}</ul>` : ""}
        ${result.extrasHtml || ""}
        ${result.actions?.length ? `<div class="section-title">바로 해볼 행동 (체크해 보세요)</div>
          <ul class="check-actions">${result.actions.map((a, i) => `<li><label><input type="checkbox" data-act="${i}"> ${a}</label></li>`).join("")}</ul>` : ""}
        ${result.details?.length ? `<div class="section-title">근거 · 내 답변 요약</div><div class="detail-list">${result.details.map((d) => `· ${d}`).join("<br>")}</div>` : ""}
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
          await navigator.share({ title: "나 메타인지 분석기 결과", text, url });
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
        document.getElementById("copyMsg").textContent = "복사됐어요! 메모장이나 카카오톡에 붙여넣어 보세요.";
      } catch {
        document.getElementById("copyMsg").textContent = "복사가 막혔어요. 화면을 캡처해서 저장해 보세요.";
      }
    });
  }

  renderIntro();
}
window.mountQuiz = mountQuiz;
