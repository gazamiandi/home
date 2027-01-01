const API_URL = "https://script.google.com/macros/s/AKfycbxydpq5Mayqhmm0fvR_2HsfExC6c_Upom9PMOkmokkwgPIbVl-vN_6LEVLHRU_jzpym/exec";

let allPosts = [];
let currentTag = "ALL";
let visibleCount = 6;

const feedEl = document.getElementById("feed");
const tagListEl = document.getElementById("tagList");
const searchInput = document.getElementById("searchInput");
const loadMoreBtn = document.getElementById("loadMoreBtn");

document.getElementById("aboutBtn").onclick = () => {
  document.getElementById("aboutBox").classList.toggle("hidden");
};

// 게시물 불러오기
async function loadPosts() {
  const res = await fetch(`${API_URL}?type=posts`);
  allPosts = await res.json();
  renderTags();
  renderFeed();
}

// 태그 버튼 생성
function renderTags() {
  const tags = new Set(["ALL"]);
  allPosts.forEach(p => {
    if (p.tags) String(p.tags).split(",").forEach(t => tags.add(t.trim()));
  });
  tagListEl.innerHTML = "";
  tags.forEach(tag => {
    const btn = document.createElement("button");
    btn.textContent = tag === "ALL" ? "All Tags" : `#${tag}`;
    if (tag === currentTag) btn.classList.add("active");
    btn.onclick = () => {
      currentTag = tag;
      visibleCount = 6;
      renderTags();
      renderFeed();
    };
    tagListEl.appendChild(btn);
  });
}

// 피드 렌더링
function renderFeed() {
  const keyword = searchInput.value.toLowerCase();
  const filtered = allPosts.filter(p => {
    const tagMatch = currentTag === "ALL" || String(p.tags).includes(currentTag);
    const searchMatch = (p.title + " " + p.content + " " + p.tags).toLowerCase().includes(keyword);
    return tagMatch && searchMatch;
  });

  feedEl.innerHTML = "";
  filtered.slice(0, visibleCount).forEach(p => {
    const card = document.createElement("article");
    card.className = "card";
    let media = "";
    if (p.type === "image" && p.fileId) {
      media = `<img src="https://drive.google.com/thumbnail?id=${p.fileId}&sz=w1000" alt="${p.title}">`;
    } else if (p.type === "pdf" && p.fileId) {
      media = `<iframe src="https://drive.google.com/file/d/${p.fileId}/preview" height="220"></iframe>`;
    }
    card.innerHTML = `
      <div class="meta">${p.date || ""}</div>
      ${media}
      <h3>${p.title || ""}</h3>
      <p>${p.content || ""}</p>
    `;
    feedEl.appendChild(card);
  });

  loadMoreBtn.style.display = filtered.length > visibleCount ? "inline-block" : "none";
}

searchInput.addEventListener("input", () => {
  visibleCount = 6;
  renderFeed();
});
loadMoreBtn.onclick = () => {
  visibleCount += 6;
  renderFeed();
};

// 방명록 불러오기 & 작성
async function loadGuestbook() {
  const res = await fetch(`${API_URL}?type=guestbook`);
  const list = await res.json();
  document.getElementById("gbList").innerHTML = list
    .map(g => `<li><strong>${g.name}</strong> (${g.date}): ${g.message}</li>`)
    .join("");
}

document.getElementById("gbForm").onsubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById("gbName").value;
  const message = document.getElementById("gbMsg").value;
  await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ name, message })
  });
  e.target.reset();
  loadGuestbook();
};

loadPosts();
loadGuestbook();
