/* 사이트 내 강의 의뢰서 → 구글 폼 접수
   ------------------------------------------------------------------
   구글 폼은 외부 도메인에서의 자동 전송(formResponse)을 허용하지 않고,
   전송 성공 여부도 읽을 수 없습니다. 그래서 '보냈다고 잘못 알리는'
   가짜 전송 대신, 입력값을 구글 폼에 그대로 채워(prefill) 접수 화면을
   여는 방식을 씁니다. 담당자는 내용을 확인하고 [제출]만 누르면 됩니다.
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

  const form = document.getElementById("inq-form");
  if (!form) return;
  const status = document.getElementById("inq-status");
  const chips = Array.from(form.querySelectorAll(".inq-chip"));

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
    if (form.querySelector("#inq-agree") && form.querySelector("#inq-agree").checked) {
      add("agree", "동의합니다");
    }
    return VIEWFORM + "&" + p.join("&");
  }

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
    const picked = chips.filter((c) => c.getAttribute("aria-pressed") === "true");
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

    const url = buildUrl(picked);
    let opened = null;
    try {
      opened = window.open(url, "_blank");
    } catch (err) {
      opened = null;
    }
    if (opened) {
      try {
        opened.opener = null;
      } catch (err) {}
      say(
        '의뢰서가 새 창에 열렸습니다. 내용을 확인하고 <b>제출</b>을 누르면 접수됩니다. ' +
          '<a href="' + url + '" target="_blank" rel="noopener">창이 보이지 않으면 여기를 눌러 주세요</a>',
        "ok"
      );
    } else {
      say(
        '접수 화면으로 이동합니다. ' +
          '<a href="' + url + '" target="_blank" rel="noopener">자동으로 열리지 않으면 여기를 눌러 주세요</a>',
        "ok"
      );
      window.location.href = url;
    }
  });
})();
