/* 사이트 내 강의 의뢰서 → 보낼 내용 준비(문자 · 이메일 · 복사) 화면
   ------------------------------------------------------------------
   제출하면 서버로 바로 전송하지 않습니다. 대신 담당자가 문자·이메일 앱으로
   그대로 보낼 수 있게 요약 문구를 만들고, 세 가지 전송 방법을 버튼으로
   보여 줍니다. 구글 폼 의뢰서는 보조 링크로 그대로 둡니다.
   ------------------------------------------------------------------ */
(() => {
  const FORM_ID = "1FAIpQLSf-LYLVrEKx9cHTJz2p2Qdolff0asiPk71GMVtRjMYbj4w20g";
  const VIEWFORM = "https://docs.google.com/forms/d/e/" + FORM_ID + "/viewform?usp=pp_url";
  const E = {
    org: "entry.1586522359",     // 1. 기관명
    name: "entry.199712247",     // 2. 담당자 성함
    tel: "entry.1229629433",     // 3. 연락처
    type: "entry.336840031",     // 4. 문의 유형
    area: "entry.850547365",     // 5. 희망 교육 분야 (체크박스)
    who: "entry.3482391",        // 6. 교육 대상 및 예상 인원
    when: "entry.1549063301",    // 7. 희망 일정 및 교육장소
    memo: "entry.619097219",     // 9. 기타 요청 사항
    agree: "entry.1245475041"    // 10. 개인정보 수집·이용 동의
  };
  const INQUIRY_TYPE = "기관 특강";
  const PHONE = "01087115602";
  const EMAIL = "namoo821@naver.com";

  const form = document.getElementById("inq-form");
  if (!form) return;
  const status = document.getElementById("inq-status");
  const done = document.getElementById("inq-done");
  const doneText = document.getElementById("inq-done-text");
  const doneStatus = document.getElementById("inq-done-status");
  const doneForm = document.getElementById("inq-done-form");
  const smsBtn = document.getElementById("inq-sms");
  const mailBtn = document.getElementById("inq-mail");
  const copyBtn = document.getElementById("inq-copy");
  const againBtn = document.getElementById("inq-again");
  const chips = Array.from(form.querySelectorAll(".inq-chip"));
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  const val = (id) => {
    const el = document.getElementById(id);
    return el ? el.value.replace(/^\s+|\s+$/g, "") : "";
  };

  const say = (msg, kind) => {
    if (!status) return;
    status.className = "inq-status" + (kind ? " is-" + kind : "");
    status.innerHTML = msg || "";
  };

  const clearErrors = () => {
    form.querySelectorAll(".is-error").forEach((el) => el.classList.remove("is-error"));
  };

  const markError = (el) => {
    if (el) el.classList.add("is-error");
  };

  /* 관심 프로그램 칩: 누를 때마다 선택/해제, 여러 개 선택 가능 */
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const on = chip.getAttribute("aria-pressed") === "true";
      chip.setAttribute("aria-pressed", on ? "false" : "true");
      chip.classList.remove("is-error");
      if (!on) say("");
    });
  });

  /* 「이 프로그램 의뢰하기」 버튼(data-k) → 관심 프로그램 자동 선택
     - data-k 에 쉼표로 여러 키를 줄 수 있습니다. (예: "디지털 금융,AI") */
  const josa = (word) => {
    if (!word) return "를";
    const c = word.charCodeAt(word.length - 1);
    if (c < 0xac00 || c > 0xd7a3) return "를";
    return (c - 0xac00) % 28 > 0 ? "을" : "를";
  };

  function pick(raw) {
    if (!raw) return false;
    const keys = String(raw).split(",").map((s) => s.trim()).filter(Boolean);
    if (!keys.length) return false;
    const matched = [];
    chips.forEach((chip) => {
      const label = (chip.textContent || "").trim();
      const v = chip.dataset.v || "";
      const hit = keys.some((k) =>
        k === label ||
        (k === "맞춤 특강" && v === "__other__") ||
        v === k ||
        v.indexOf(k) === 0
      );
      chip.setAttribute("aria-pressed", hit ? "true" : "false");
      chip.classList.remove("is-error");
      if (hit) matched.push(label);
    });
    if (matched.length) {
      say(
        "관심 프로그램에 「" + matched.join(" · ") + "」" + josa(matched[matched.length - 1]) +
          " 자동으로 선택했습니다. 나머지 항목을 채워 주세요.",
        "ok"
      );
    }
    return matched.length > 0;
  }
  window.__inqPick = pick;

  document.addEventListener("click", (event) => {
    const link = event.target.closest ? event.target.closest("a[data-k]") : null;
    if (!link) return;
    /* 프로그램 인포그래픽 팝업 안의 버튼은 main.js 가 팝업을 닫은 뒤 처리합니다. */
    if (link.closest("#program-modal")) return;
    pick(link.dataset.k);
    const target = document.getElementById("contact");
    if (target) {
      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion && reduceMotion.matches ? "auto" : "smooth",
        block: "start"
      });
      if (history.replaceState) history.replaceState(null, "", "#contact");
    }
  });

  /* 연락처는 숫자·하이픈만 남깁니다 */
  const telInput = document.getElementById("inq-tel");
  if (telInput) {
    telInput.addEventListener("blur", () => {
      const digits = telInput.value.replace(/[^0-9]/g, "");
      if (digits.length === 11) {
        telInput.value = digits.slice(0, 3) + "-" + digits.slice(3, 7) + "-" + digits.slice(7);
      } else if (digits.length === 10) {
        telInput.value = digits.slice(0, 3) + "-" + digits.slice(3, 6) + "-" + digits.slice(6);
      }
    });
  }

  function pickedChips() {
    return chips.filter((c) => c.getAttribute("aria-pressed") === "true");
  }

  /* 보내실 내용 요약 문구 */
  function buildText(picked) {
    const org = val("inq-org");
    const name = val("inq-name");
    const tel = val("inq-tel");
    const when = val("inq-when");
    const who = val("inq-who");
    const memo = val("inq-memo");
    const areas = picked.map((c) =>
      c.dataset.v === "__other__" ? (c.dataset.other || "기관 맞춤형 특강") : c.dataset.v
    );
    return [
      "[강의 의뢰]",
      "기관명: " + org,
      "담당자: " + name,
      "연락처: " + tel,
      when ? "희망 일정: " + when : "",
      who ? "대상·인원: " + who : "",
      "관심 프로그램: " + areas.join(", "),
      memo ? "요청 사항: " + memo : "",
      "개인정보 수집·이용 동의: 동의함"
    ].filter(Boolean).join("\n");
  }

  /* 구글 폼으로도 보낼 수 있게 기존 prefill 주소를 유지 (보조 링크) */
  function buildUrl(picked) {
    const p = [];
    const add = (key, value) => {
      if (value) p.push(E[key] + "=" + encodeURIComponent(value));
    };
    add("org", val("inq-org"));
    add("name", val("inq-name"));
    add("tel", val("inq-tel"));
    add("type", INQUIRY_TYPE);

    const areas = picked.filter((c) => c.dataset.v && c.dataset.v !== "__other__");
    areas.forEach((c) => p.push(E.area + "=" + encodeURIComponent(c.dataset.v)));
    const other = picked.find((c) => c.dataset.v === "__other__");
    if (other) {
      p.push(E.area + "=__other_option__");
      p.push(E.area + ".other_option_response=" + encodeURIComponent(other.dataset.other || "기관 맞춤형 특강"));
    }

    add("who", val("inq-who"));
    add("when", val("inq-when"));
    const memo = val("inq-memo");
    add("memo", other ? (memo ? memo + " / " : "") + "기관 맞춤형 특강 희망" : memo);
    add("agree", "동의합니다");
    return VIEWFORM + "&" + p.join("&");
  }

  let copyTimer = null;
  const resetCopy = () => {
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = null;
    }
    if (copyBtn) {
      copyBtn.classList.remove("is-copied");
      copyBtn.textContent = "내용 복사하기";
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    say("");

    const org = document.getElementById("inq-org");
    const name = document.getElementById("inq-name");
    const tel = document.getElementById("inq-tel");
    const agree = document.getElementById("inq-agree");

    if (!val("inq-org")) {
      markError(org);
      say("기관명을 적어 주세요.", "warn");
      org.focus();
      return;
    }
    if (!val("inq-name")) {
      markError(name);
      say("담당자 성함을 적어 주세요.", "warn");
      name.focus();
      return;
    }
    if (val("inq-tel").replace(/[^0-9]/g, "").length < 9) {
      markError(tel);
      say("연락처를 정확히 적어 주세요. (예: 010-0000-0000)", "warn");
      tel.focus();
      return;
    }
    const picked = pickedChips();
    if (!picked.length) {
      chips.forEach((c) => c.classList.add("is-error"));
      say("관심 프로그램을 하나 이상 선택해 주세요.", "warn");
      chips[0].focus();
      return;
    }
    if (agree && !agree.checked) {
      markError(agree);
      say("개인정보 수집·이용에 동의해 주세요.", "warn");
      agree.focus();
      return;
    }

    const text = buildText(picked);
    const body = encodeURIComponent(text);
    if (doneText) doneText.textContent = text;
    if (smsBtn) smsBtn.href = "sms:" + PHONE + "?&body=" + body;
    if (mailBtn) {
      mailBtn.href =
        "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent("[강의 의뢰] " + val("inq-org")) +
        "&body=" + body;
    }
    if (doneForm) doneForm.href = buildUrl(picked);
    if (doneStatus) doneStatus.textContent = "";
    resetCopy();

    if (done) {
      form.hidden = true;
      done.hidden = false;
      try {
        done.focus({ preventScroll: true });
      } catch (err) {}
      done.scrollIntoView({
        behavior: reduceMotion && reduceMotion.matches ? "auto" : "smooth",
        block: "start"
      });
    }
  });

  againBtn &&
    againBtn.addEventListener("click", () => {
      if (done) done.hidden = true;
      form.hidden = false;
      say("");
      const first = document.getElementById("inq-org");
      if (first) first.focus();
      form.scrollIntoView({
        behavior: reduceMotion && reduceMotion.matches ? "auto" : "smooth",
        block: "center"
      });
    });

  copyBtn &&
    copyBtn.addEventListener("click", async () => {
      const text = doneText ? doneText.textContent : "";
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (err) {
        ok = false;
      }
      if (!ok) {
        try {
          const range = document.createRange();
          range.selectNodeContents(doneText);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand && document.execCommand("copy");
        } catch (err) {
          ok = false;
        }
      }
      copyBtn.classList.toggle("is-copied", !!ok);
      copyBtn.textContent = ok ? "복사했습니다 ✓" : "복사가 안 되면 내용을 길게 눌러 복사해 주세요";
      if (doneStatus) {
        doneStatus.textContent = ok
          ? "보내실 내용을 복사했습니다. 문자나 이메일에 붙여 넣어 보내 주세요."
          : "복사가 어렵습니다. 위 내용을 길게 눌러 선택한 뒤 복사해 주세요.";
      }
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(resetCopy, 3000);
    });
})();
