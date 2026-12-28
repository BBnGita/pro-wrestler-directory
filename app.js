const DATA_URL = "data/pro-wrestler-directory.json";

let allWrestlers = [];

const $ = id => document.getElementById(id);

function text(value) {
  if (value === null || value === undefined || value === "") return "";
  return String(value);
}

function escapeHtml(value) {
  return text(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function loadData() {
  try {
    const response = await fetch(DATA_URL + "?v=" + Date.now());

    if (!response.ok) {
      throw new Error("データファイルを読み込めませんでした。");
    }

    const data = await response.json();
    allWrestlers = Array.isArray(data.wrestlers) ? data.wrestlers : [];

    renderList(allWrestlers);
  } catch (error) {
    $("wrestlerList").innerHTML =
      "<p>選手データを読み込めませんでした。</p>";
    $("resultCount").textContent = "読み込みエラー";
    console.error(error);
  }
}

function renderList(wrestlers) {
  $("resultCount").textContent = wrestlers.length + "名";

  if (wrestlers.length === 0) {
    $("wrestlerList").innerHTML =
      '<div class="empty-state"><h3>選手データを準備中です</h3><p>現在、掲載選手の情報を整備しています。</p></div>';
    return;
  }

  $("wrestlerList").innerHTML = wrestlers.map((w, index) => {
    const name = escapeHtml(w.name_ja || w.name_original || "名称未登録");
    const original = escapeHtml(w.name_original || "");

    return '<article class="wrestler-card" data-index="' + index + '">' +
      '<h3>' + name + '</h3>' +
      '<div class="original-name">' + original + '</div>' +
      '</article>';
  }).join("");

  document.querySelectorAll(".wrestler-card").forEach(card => {
    card.addEventListener("click", () => {
      showDetail(wrestlers[Number(card.dataset.index)]);
    });
  });
}

function searchWrestlers() {
  const keyword = $("searchInput").value.trim().toLowerCase();

  const results = allWrestlers.filter(w => {
    return [w.name_ja, w.name_original]
      .some(value => text(value).toLowerCase().includes(keyword));
  });

  renderList(results);
}

function section(title, content) {
  if (!content) return "";

  return '<section class="detail-block"><h3>' +
    escapeHtml(title) + '</h3>' + content + '</section>';
}

function renderRecords(records, fields) {
  if (!Array.isArray(records) || records.length === 0) return "";

  const items = records.map(record => {
    const values = fields
      .map(field => text(record[field]))
      .filter(Boolean);

    if (values.length === 0) return "";

    return "<li>" + values.map(escapeHtml).join(" — ") + "</li>";
  }).filter(Boolean);

  if (items.length === 0) return "";

  return '<ul class="detail-list">' + items.join("") + '</ul>';
}

function showDetail(w) {
  $("listSection").hidden = true;
  $("detailSection").hidden = false;

  const name = escapeHtml(w.name_ja || "");
  const original = escapeHtml(w.name_original || "");

  let html = '<h1 class="detail-name">' + name + '</h1>';
  html += '<p class="detail-original">' + original + '</p>';

  html += section("概要",
    w.overview ? "<p>" + escapeHtml(w.overview) + "</p>" : ""
  );

  html += section("来歴", renderRecords(
    w.career_events,
    ["event_date", "event_period", "event_type", "description"]
  ));

  html += section("技", renderRecords(
    w.wrestler_moves,
    ["move_name", "name_ja", "name_original", "article_category",
     "usage_period", "description"]
  ));

  html += section("技の使用記録", renderRecords(
    w.move_usage_records,
    ["match_date", "event_name", "opponent", "promotion",
     "usage_type", "confidence"]
  ));

  html += section("プロレススタイル", renderRecords(
    w.pro_wrestling_styles,
    ["main_style", "sub_styles", "period", "reason"]
  ));

  html += section("ファイトスタイル", renderRecords(
    w.fight_styles,
    ["main_style", "sub_styles", "period", "reason"]
  ));

  html += section("タイトル歴", renderRecords(
    w.title_events,
    ["event_date", "championship_name", "event_type",
     "opponent", "partner", "notes"]
  ));

  html += section("入場テーマ曲", renderRecords(
    w.theme_songs,
    ["song_name", "original_name", "artist",
     "start_period", "end_period", "version"]
  ));

  $("wrestlerDetail").innerHTML = html;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showList() {
  $("detailSection").hidden = true;
  $("listSection").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("searchButton").addEventListener("click", searchWrestlers);

$("searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter") searchWrestlers();
});

$("backButton").addEventListener("click", showList);

loadData();
