/* ====================
   Config (edit these)
   ==================== */
const LEETCODE_USERNAME = "Jashwanth_Sagar"; // sample username used for heatmap image
const CODECHEF_USERNAME = "codechef";       // sample handle (used for rating fetch fallback)

/* ====================
   Mobile menu toggle
   ==================== */
const menuBtn = document.getElementById("menu");
const navLinksContainer = document.getElementById("nav-links");
menuBtn?.addEventListener("click", () => {
  const shown = navLinksContainer.getAttribute("aria-hidden") !== "true";
  if (shown) {
    navLinksContainer.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
  } else {
    navLinksContainer.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
  }
});

/* ====================
   Smooth scroll for anchor links
   ==================== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", (e) => {
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    const el = document.querySelector(href);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    // close mobile menu
    navLinksContainer?.setAttribute("aria-hidden", "true");
    menuBtn?.setAttribute("aria-expanded", "false");
  });
});

/* ====================
   Active nav highlighting using IntersectionObserver
   ==================== */
const navLinks = document.querySelectorAll(".nav-link");
const sectionEls = document.querySelectorAll("main section[id], footer");
const observerOptions = { root: null, rootMargin: "0px 0px -45% 0px", threshold: 0 };
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id || "footer";
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${id}`));
    }
  });
}, observerOptions);
sectionEls.forEach(s => sectionObserver.observe(s));

/* ====================
   Reveal on scroll (for elements with .reveal)
   ==================== */
const revealEls = document.querySelectorAll(".reveal");
const revealObs = new IntersectionObserver((entries, obs) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add("show");
      obs.unobserve(en.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(e => revealObs.observe(e));

/* ====================
   Clickable project cards
   ==================== */
document.querySelectorAll(".card.clickable").forEach(card => {
  card.addEventListener("click", () => {
    const url = card.dataset.url;
    if (url) window.open(url, "_blank", "noopener");
  });
});

/* ====================
   Footer year
   ==================== */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ====================
   Custom cursor control (uses target.png in folder)
   ==================== */
const cursor = document.getElementById("cursor");
if (cursor) {
  document.addEventListener("mousemove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });

  const interactive = "a, button, .card, .clickable, .nav-link, input, textarea";
  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(interactive)) document.body.classList.add("cursor-hover");
  });
  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget || !e.relatedTarget.closest(interactive)) document.body.classList.remove("cursor-hover");
  });
  document.addEventListener("mousedown", () => document.body.classList.add("cursor-down"));
  document.addEventListener("mouseup", () => document.body.classList.remove("cursor-down"));
}

/* ====================
   Charts: LeetCode pie + CodeChef line
   - LeetCode heatmap img is static image embed; counts attempt API fallback sample
   ==================== */

/* safe parse */
function toNum(v){ const n = Number(v); return Number.isFinite(n) ? n : 0; }

/* try community endpoints for counts; falls back to sample */
async function fetchLeetCounts(username){
  if (!username || username === "LEETCODE_USERNAME") return {easy:120, medium:80, hard:22, source:'fallback'};
  const endpoints = [
    `https://leetcode-stats.vercel.app/${username}`,
    `https://leetcode-stats-api.vercel.app/${username}`,
    `https://leetcode-api-faisalshohag.vercel.app/${username}`
  ];
  for (const url of endpoints){
    try {
      const r = await fetch(url, { mode: "cors" });
      if (!r.ok) continue;
      const j = await r.json();
      // direct shapes
      const easy = j.easySolved ?? j.easy ?? j.totalEasy ?? j.easyCount ?? j.Easy;
      const medium = j.mediumSolved ?? j.medium ?? j.totalMedium ?? j.mediumCount ?? j.Medium;
      const hard = j.hardSolved ?? j.hard ?? j.totalHard ?? j.hardCount ?? j.Hard;
      if ([easy,medium,hard].every(v => Number.isFinite(Number(v)))) {
        return { easy: toNum(easy), medium: toNum(medium), hard: toNum(hard), source:url };
      }
      // try acSubmissionNum shape
      const arr = j?.submitStats?.acSubmissionNum ?? j?.data?.matchedUser?.submitStats?.acSubmissionNum;
      if (Array.isArray(arr)){
        const map = {Easy:0, Medium:0, Hard:0};
        arr.forEach(it=>{
          const k = (it.difficulty ?? it[0] ?? '').toString();
          const cnt = Number(it.count ?? it[1] ?? 0);
          if (k.includes('Easy')) map.Easy = cnt;
          if (k.includes('Medium')) map.Medium = cnt;
          if (k.includes('Hard')) map.Hard = cnt;
        });
        if (Number.isFinite(map.Easy)) return { easy: map.Easy, medium: map.Medium, hard: map.Hard, source: url };
      }
    } catch(e){}
  }
  // fallback
  return { easy:120, medium:80, hard:22, source:'fallback' };
}

/* render charts */
async function renderCharts(){
  // LeetCode counts -> pie
  const leet = await fetchLeetCounts(LEETCODE_USERNAME);
  const easy = toNum(leet.easy), medium = toNum(leet.medium), hard = toNum(leet.hard);
  const total = easy + medium + hard;
  const pieEl = document.getElementById('leetcodePie');
  if (pieEl && window.Chart){
    new Chart(pieEl.getContext('2d'), {
      type: 'pie',
      data: {
        labels:['Easy','Medium','Hard'],
        datasets:[{
          data:[easy, medium, hard],
          backgroundColor:['#4CAF50','#FFC107','#F44336'],
          borderColor:'#0b0f14',
          borderWidth:1
        }]
      },
      options:{ responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });
    const countsEl = document.getElementById('leetcodeCounts');
    if (countsEl) countsEl.textContent = `Easy: ${easy} • Medium: ${medium} • Hard: ${hard} (source: ${leet.source ?? 'n/a'})`;
  }
  
  async function fetchHackerRankBadges(handle) {
  const url = `https://www.hackerrank.com/rest/contests/master/hackers/${handle}/badges`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error("Failed to fetch HackerRank badges");
    return [];
  }
  const json = await res.json();
  return json.models.map(b => ({
    name: b.badge_name,
    icon: b.icon_url
  }));
}

(async () => {
  const badges = await fetchHackerRankBadges("jashwanthsagar");
  const container = document.getElementById("hr-badges");
  container.innerHTML = "";
  if (badges.length === 0) {
    container.textContent = "No badges found.";
    return;
  }
  badges.forEach(b => {
    const img = document.createElement("img");
    img.src = b.icon;
    img.alt = b.name;
    img.title = b.name;
    img.className = "badge-icon";
    container.appendChild(img);
  });
})();

}

/* DOM ready */
document.addEventListener('DOMContentLoaded', () => {
  renderCharts();
  // ensure nav active on load
  const evt = new Event('scroll');
  window.dispatchEvent(evt);
});
