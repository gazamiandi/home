const API_URL = "https://script.google.com/macros/s/AKfycbxydpq5Mayqhmm0fvR_2HsfExC6c_Upom9PMOkmokkwgPIbVl-vN_6LEVLHRU_jzpym/exec";

let allPosts = [];
const listView = document.getElementById("listView");
const detailView = document.getElementById("detailView");
const listBtn = document.getElementById("listBtn");
const menuBtn = document.getElementById("menuBtn");

// 목록 / 메뉴 버튼 클릭 시 리스트 화면으로
listBtn.onclick = () => showList();
menuBtn.onclick = () => showList();

function showList() {
  detailView.classList.add("hidden");
  listView.classList.remove("hidden");
}

// 시트에서 게시물 불러오기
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
      <div class="cell p-date">${p.date || ""}</div>
      <div class="cell p-excerpt">${p.content || ""}</div>
    `;
    card.onclick = () => showDetail(p);
    listView.appendChild(card);
  });
}

// 상세 글 읽기 화면
function showDetail(post) {
  document.getElementById("dTitle").textContent = post.title || "";
  document.getElementById("dDate").textContent = post.date || "";
  document.getElementById("dContent").textContent = post.content || "";
  listView.classList.add("hidden");
  detailView.classList.remove("hidden");
  loadComments();
}

// 방명록(댓글) 불러오기
async function loadComments() {
  const res = await fetch(`${API_URL}?type=guestbook`);
  const list = await res.json();
  document.getElementById("commentList").innerHTML = list
    .map(
      (g) => `
      <div class="cell">
        <strong>${g.name}</strong> <span style="color:#888;font-size:11px;">${g.date}</span>
        <div style="margin-top:4px;">${g.message}</div>
      </div>`
    )
    .join("");
}

// 댓글 작성
document.getElementById("commentForm").onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById("cName").value;
  const message = document.getElementById("cMsg").value;
  await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ name, message })
  });
  e.target.reset();
  loadComments();
};

loadPosts();
