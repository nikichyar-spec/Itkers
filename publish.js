const form = document.getElementById("publish");
const statusLine = document.getElementById("publish-status");
function canonicalUrl(value) {
  const url = new URL(value);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("utm_")) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const fields = new FormData(form);
  const title = fields.get("title").trim();
  const company = fields.get("company").trim();
  if (!title || !company) {
    statusLine.textContent = "Введите название вакансии и компании.";
    return;
  }
  const url = new URL(fields.get("url"));
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password ||
      (url.hostname.endsWith("hirify.me") && url.pathname.startsWith("/applications/"))) {
    statusLine.textContent = "Укажите публичную ссылку на объявление.";
    return;
  }
  const address = canonicalUrl(url.href);
  if ([...document.querySelectorAll("main li a")].some(link => canonicalUrl(link.href) === address)) {
    statusLine.textContent = "Эта вакансия уже есть в каталоге.";
    return;
  }
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(address));
  const id = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("").slice(0, 24);
  const filename = "_data/vacancies/job-" + id + ".json";
  const content = JSON.stringify({title, company, url: address}, null, 2) + "\n";
  document.getElementById("file-name").value = filename;
  document.getElementById("file-content").value = content;
  document.getElementById("fallback").hidden = false;
  const editor = new URL("https://github.com/nikichyar-spec/Itkers/new/main");
  editor.search = new URLSearchParams({filename, value:content}).toString();
  location.assign(editor.href);
});
