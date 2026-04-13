const elSelectBg    = document.querySelector(".site-bg");
const elCountryList = document.querySelector(".country-list");
const elSearchInp   = document.querySelector(".search-name-inp");
const elFilterRegion= document.querySelector(".filter-region");

/* ── Theme ─────────────────────────────────────────────── */
const changeSiteColor = (color) => {
  if (!color) return;
  if (color === "black") {
    document.body.classList.add("black-mode");
    localStorage.setItem("siteColor", "black");
  } else {
    document.body.classList.remove("black-mode");
    localStorage.setItem("siteColor", "white");
  }
};

elSelectBg.addEventListener("change", () => changeSiteColor(elSelectBg.value));
changeSiteColor(localStorage.getItem("siteColor"));

/* ── API ────────────────────────────────────────────────── */
const BASE_URL = "https://restcountries.com/v3.1";

async function getCountries() {
  showSkeletons(8);
  try {
    const req = await fetch(`${BASE_URL}/all?fields=name,capital,currencies,population,flags`);
    const res = await req.json();
    handleRenderCountries(res);
  } catch (err) {
    console.error(err);
  }
}

getCountries();

/* ── Render ─────────────────────────────────────────────── */
function handleRenderCountries(arr) {
  elCountryList.innerHTML = "";
  arr.forEach((country, i) => {
    const capital = country.capital?.[0] ?? "—";
    const pop     = Number(country.population).toLocaleString();
    const li = document.createElement("li");
    li.className = "country";
    li.style.setProperty("--i", i);
    li.innerHTML = `
      <img
        width="300"
        height="185"
        src="${country.flags.png}"
        alt="${country.flags.alt || country.name.common + ' flag'}"
        loading="lazy"
      >
      <div class="card-body">
        <h3 class="card-name">${country.name.common}</h3>
        <h3 class="card-stat" data-label="Pop.">${pop}</h3>
        <h3 class="card-stat" data-label="Capital">${capital}</h3>
      </div>
    `;
    elCountryList.appendChild(li);
  });

  /* Mouse-tracking spotlight per card */
  document.querySelectorAll(".country").forEach(card => {
    card.addEventListener("mousemove", e => {
      const { left, top, width, height } = card.getBoundingClientRect();
      const x = ((e.clientX - left) / width  * 100).toFixed(1) + "%";
      const y = ((e.clientY - top)  / height * 100).toFixed(1) + "%";
      card.style.setProperty("--card-shine-x", x);
      card.style.setProperty("--card-shine-y", y);
    });
  });
}

/* ── Skeleton ───────────────────────────────────────────── */
function showSkeletons(n) {
  elCountryList.innerHTML = Array.from({ length: n }, (_, i) => `
    <li class="country skeleton" style="--i:${i}">
      <div class="skel-img"></div>
      <div class="card-body">
        <div class="skel-line"></div>
        <div class="skel-line"></div>
        <div class="skel-line"></div>
      </div>
    </li>
  `).join("");
}

/* ── Search ─────────────────────────────────────────────── */
elSearchInp.addEventListener("change", async () => {
  const val = elSearchInp.value.trim();
  if (!val) { alert("Search value is empty!"); return; }
  showSkeletons(4);
  try {
    const req = await fetch(`${BASE_URL}/name/${val}`);
    const res = await req.json();
    handleRenderCountries(Array.isArray(res) ? res : []);
  } catch { elCountryList.innerHTML = "<p style='color:var(--text-muted);padding:2rem'>No results found.</p>"; }
});

/* ── Region filter ──────────────────────────────────────── */
elFilterRegion.addEventListener("change", async () => {
  const val = elFilterRegion.value;
  if (val === "all") return getCountries();
  showSkeletons(6);
  try {
    const req = await fetch(`${BASE_URL}/region/${val}`);
    const res = await req.json();
    handleRenderCountries(res);
  } catch (err) { console.error(err); }
});
