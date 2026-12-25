// 강의 의뢰서 구글폼 (서정화 시니어통합교육연구소 | 강의 및 교육사업 문의)
// 응답자용 링크. 다른 양식으로 바꿀 때만 GOOGLE_FORM_URL 값을 교체하세요.
const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSf-LYLVrEKx9cHTJz2p2Qdolff0asiPk71GMVtRjMYbj4w20g/viewform";
const formButton = document.getElementById("google-form-link");
const formStatus = document.getElementById("form-status");
if (formButton && /^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/.test(GOOGLE_FORM_URL)) {
  formButton.href = GOOGLE_FORM_URL;
  formButton.target = "_blank";
  formButton.rel = "noopener noreferrer";
  formButton.textContent = "구글 폼으로 직접 작성하기 ↗";
  formButton.classList.remove("is-pending");
  formButton.removeAttribute("aria-disabled");
  formButton.removeAttribute("tabindex");
  if (formStatus) formStatus.textContent = "구글폼으로 접수하시면 확인 후 연락드립니다.";
}
