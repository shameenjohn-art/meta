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
          <button class="btn jpg-btn" id="jpgBtn">결과 이미지(JPG) 다운로드</button>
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
        <div id="copyFallback" class="copy-fallback" hidden>
          <p>자동 복사가 막혔어요. 아래 글을 길게 눌러 복사해 주세요.</p>
          <textarea id="copyFallbackText" readonly></textarea>
        </div>
      </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.querySelectorAll(".bar-fill").forEach((f) => (f.style.width = f.dataset.w + "%"));
    }));
    root.querySelectorAll(".check-actions input").forEach((cb) =>
      cb.addEventListener("change", () => cb.closest("li").classList.toggle("done", cb.checked)));
    document.getElementById("retryBtn").addEventListener("click", renderIntro);
    const copyMsgEl = document.getElementById("copyMsg");
    const fallbackBox = document.getElementById("copyFallback");
    const fallbackText = document.getElementById("copyFallbackText");
    function showFallback(text) {
      fallbackText.value = text;
      fallbackBox.hidden = false;
      fallbackText.focus();
      fallbackText.select();
    }
    async function copyText(text) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* 아래 방법 시도 */ }
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, text.length);
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (e) { return false; }
    }
    async function copyWithFallback(text, okMsg) {
      if (await copyText(text)) {
        copyMsgEl.textContent = okMsg;
      } else {
        copyMsgEl.textContent = "자동 복사가 막혔어요. 아래 글을 꾹 눌러 복사해 주세요.";
        showFallback(text);
      }
    }

    function drawResultImage() {
      const W = 1080, H = 2150;
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const x = cv.getContext("2d");
      const plain = (s) => String(s || "").replace(/<[^>]+>/g, "");
      const rr = (a, b, w, h, r) => {
        x.beginPath();
        x.moveTo(a + r, b);
        x.arcTo(a + w, b, a + w, b + h, r);
        x.arcTo(a + w, b + h, a, b + h, r);
        x.arcTo(a, b + h, a, b, r);
        x.arcTo(a, b, a + w, b, r);
        x.closePath();
      };
      const wrap = (text, maxW, maxLines) => {
        const words = String(text).split(/\s+/).filter(Boolean);
        const lines = [];
        let line = "";
        const flushWord = (w) => {
          while (x.measureText(w).width > maxW && w.length > 1) {
            let cut = 1;
            while (cut < w.length && x.measureText(w.slice(0, cut + 1)).width <= maxW) cut++;
            if (line) { lines.push(line); line = ""; }
            lines.push(w.slice(0, cut));
            w = w.slice(cut);
          }
          return w;
        };
        for (const wd of words) {
          const w = flushWord(wd);
          const cand = line ? line + " " + w : w;
          if (x.measureText(cand).width <= maxW) line = cand;
          else { if (line) lines.push(line); line = w; }
          if (lines.length >= maxLines + 1) break;
        }
        if (line && lines.length < maxLines) lines.push(line);
        return lines.slice(0, maxLines);
      };
      x.fillStyle = "#F2F4F6";
      x.fillRect(0, 0, W, H);
      x.fillStyle = "#FFFFFF";
      rr(52, 52, W - 104, H - 104, 36);
      x.fill();
      const L = 104, R = W - 104, maxW = R - L;
      let y = 138;
      x.textAlign = "left";
      x.fillStyle = "#3182F6";
      x.font = "700 32px sans-serif";
      x.fillText("나 메타인지 분석기 결과", L, y);
      y += 34;
      x.fillStyle = "#191F28";
      x.font = "800 52px sans-serif";
      for (const ln of wrap(plain(result.title), maxW, 2)) { y += 66; x.fillText(ln, L, y); }
      y += 20;
      x.fillStyle = "#3182F6";
      x.font = "800 82px sans-serif";
      y += 84;
      x.fillText(String(result.scoreLabel), L, y);
      x.fillStyle = "#8B95A1";
      x.font = "600 29px sans-serif";
      y += 42;
      x.fillText(plain(result.scoreCaption || ""), L, y);
      y += 36;
      for (const b of result.bars) {
        x.fillStyle = "#191F28";
        x.font = "700 29px sans-serif";
        x.fillText(plain(b.label), L, y + 24);
        x.textAlign = "right";
        x.fillStyle = "#4E5968";
        x.fillText(`${b.value}점`, R, y + 24);
        x.textAlign = "left";
        x.fillStyle = "#E5E8EB";
        rr(L, y + 36, maxW, 18, 9);
        x.fill();
        x.fillStyle = "#3182F6";
        const fw = Math.max(18, Math.min(maxW, (maxW * Math.min(100, b.value)) / 100));
        rr(L, y + 36, fw, 18, 9);
        x.fill();
        y += 72;
      }
      const section = (title, items) => {
        y += 28;
        x.fillStyle = "#191F28";
        x.font = "800 36px sans-serif";
        y += 44;
        x.fillText(title, L, y);
        x.font = "500 31px sans-serif";
        x.fillStyle = "#333D4B";
        for (const it of items) {
          const lines = wrap(plain(it), maxW - 36, 2);
          lines.forEach((ln, idx) => { y += 42; x.fillText((idx === 0 ? "• " : "  ") + ln, L, y); });
          y += 12;
        }
      };
      section("내 강점", (result.strengths || []).slice(0, 3));
      section("조심할 점", (result.cautions || []).slice(0, 2));
      y += 28;
      x.fillStyle = "#191F28";
      x.font = "800 36px sans-serif";
      y += 44;
      x.fillText("바로 해볼 행동", L, y);
      x.font = "500 31px sans-serif";
      x.fillStyle = "#333D4B";
      (result.actions || []).slice(0, 3).forEach((a, i) => {
        const lines = wrap(plain(a), maxW - 48, 2);
        lines.forEach((ln, idx) => { y += 42; x.fillText((idx === 0 ? `${i + 1}. ` : "   ") + ln, L, y); });
        y += 12;
      });
      x.fillStyle = "#8B95A1";
      x.font = "600 28px sans-serif";
      x.textAlign = "center";
      x.fillText("shameenjohn-art.github.io/meta", W / 2, H - 92);
      x.textAlign = "left";
      return cv;
    }

    document.getElementById("jpgBtn").addEventListener("click", () => {
      try {
        const canvas = drawResultImage();
        canvas.toBlob((blob) => {
          if (!blob) throw new Error("이미지를 만들지 못했어요");
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `메타인지분석-결과-${new Date().toISOString().slice(0, 10)}.jpg`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          copyMsgEl.textContent = "결과 이미지(JPG)를 받았어요!";
        }, "image/jpeg", 0.92);
      } catch (e) {
        copyMsgEl.textContent = "이미지 만들기가 막혔어요. 화면을 캡처해 주세요.";
      }
    });

    document.getElementById("linkCopyBtn").addEventListener("click", async () => {
      await copyWithFallback(location.href, "링크가 복사됐어요. 어디에나 붙여넣어 공유하세요.");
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
      await copyWithFallback(`${text}\n${url}`, "결과와 링크를 복사했어요. 카카오톡 대화창에 붙여넣어 보내세요!");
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
      await copyWithFallback(lines, "복사했어요! 메모장이나 카카오톡에 붙여넣어 보세요.");
    });
  }

  renderIntro();
}
window.mountQuiz = mountQuiz;
