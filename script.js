const API_URL = "https://script.google.com/macros/s/AKfycbxydpq5Mayqhmm0fvR_2HsfExC6c_Upom9PMOkmokkwgPIbVl-vN_6LEVLHRU_jzpym/exec";

let allPosts = [];
let currentPostTitle = ""; // 현재 보고 있는 게시글 제목 저장

const listView = document.getElementById("listView");
const detailView = document.getElementById("detailView");
const listBtn = document.getElementById("listBtn");
const menuBtn = document.getElementById("menuBtn");

listBtn.onclick = () => showList();
menuBtn.onclick = () => showList();

function showList() {
  detailView.classList.add("hidden");
  listView.classList.remove("hidden");
}

// 날짜 문자열 정리 보조 함수 (혹시 UTC 문자열이 남아있을 경우 대비)
function formatDate(raw) {
  if (!raw) return "";
  const s = String(raw);
  if (s.includes("T") && s.endsWith("Z")) {
    const d = new Date(s);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }
  return s;
}

// 게시물 불러오기
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}?type=posts`);
    allPosts = await res.json();
    renderList();
  } catch (err) {
    listView.innerHTML = `<div class="cell">글을 불러오지 못했어요. API_URL을 확인해주세요.</div>`;
  }
}

// 2열 격자 목록 그리기
function renderList() {
  listView.innerHTML = "";
  allPosts.forEach((p) => {
    const card = document.createElement("div");
    card.className = "post-card";
    card.innerHTML = `
      <div class="cell p-title">${p.title || "제목 없음"}</div>
      <div class="cell p-date">${formatDate(p.date)}</div>
      <div class="cell p-excerpt">${p.content || ""}</div>
    `;
    card.onclick = () => showDetail(p);
    listView.appendChild(card);
  });
}

// 상세 글 읽기 화면
function showDetail(post) {
  currentPostTitle = post.title || "";
  document.getElementById("dTitle").textContent = currentPostTitle;
  document.getElementById("dDate").textContent = formatDate(post.date);
  document.getElementById("dContent").innerHTML = (post.content || "").replace(/\n/g, "<br>");
  listView.classList.add("hidden");
  detailView.classList.remove("hidden");
  loadComments(currentPostTitle);
}

// 해당 게시글의 댓글만 불러오기
async function loadComments(postTitle) {
  const commentList = document.getElementById("commentList");
  commentList.innerHTML = `<div class="cell" style="color:#888;">댓글 불러오는 중...</div>`;

  const url = `${API_URL}?type=guestbook&postTitle=${encodeURIComponent(postTitle)}`;
  const res = await fetch(url);
  const list = await res.json();

  if (list.length === 0) {
    commentList.innerHTML = `<div class="cell" style="color:#888;">아직 댓글이 없습니다.</div>`;
    return;
  }

  commentList.innerHTML = list
    .map(
      (g) => `
      <div class="cell">
        <strong>${g.name}</strong>
        <span style="color:#888;font-size:11px;margin-left:6px;">${formatDate(g.date)}</span>
        <div style="margin-top:4px;white-space:pre-wrap;">${g.message}</div>
      </div>`
    )
    .join("");
}

// 댓글 작성 (현재 게시글 제목을 함께 전송)
document.getElementById("commentForm").onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById("cName").value;
  const message = document.getElementById("cMsg").value;

  await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({
      name,
      message,
      postTitle: currentPostTitle
    })
  });

  e.target.reset();
  loadComments(currentPostTitle);
};

loadPosts();
