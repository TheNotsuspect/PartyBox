const overlap = (g, a, b) => g.players[0] <= b && g.players[1] >= a;
const norm = s => s.toLowerCase().replace(/ё/g, "е").trim();
const DIFF = ["", "Легко", "Средне", "Хардкор"];

export class GameCatalog {
  constructor(games, sections, { mainEl, navEl, filtersEl, countEl, resetEl, toggleEl, favOnlyEl, searchEl }, onOpenModal, onLaunchGame) {
    this.games = games;
    this.sections = sections;
    this.els = { mainEl, navEl, filtersEl, countEl, resetEl, toggleEl, favOnlyEl, searchEl };
    this.onOpenModal = onOpenModal;
    this.onLaunchGame = onLaunchGame;

    this.state = { q: "", favOnly: false, sel: {} };
    this.favs = this.loadFavs();

    this.FILTERS = {
      players: { label: "Сколько вас", options: [["3–5", g => overlap(g, 3, 5)], ["6–10", g => overlap(g, 6, 10)], ["11+", g => g.players[1] >= 11]] },
      difficulty: { label: "Сложность", options: [["Легко", g => g.difficulty === 1], ["Средне", g => g.difficulty === 2], ["Хардкор", g => g.difficulty === 3]] },
      noise: { label: "Шум и движение", options: [["Спокойная", g => g.noise === "calm"], ["Шумная", g => g.noise === "loud"], ["Активная", g => g.noise === "active"]] },
      gear: { label: "Реквизит", options: [["Без всего", g => g.gear === "none"], ["Бумага и ручка", g => g.gear === "paper"], ["Телефон или реквизит", g => g.gear === "stuff"]] }
    };

    this.renderFilters();
    this.bindEvents();
    this.render();
  }

  loadFavs() {
    try { return new Set(JSON.parse(localStorage.getItem("partybox-favs") || "[]")); }
    catch { return new Set(); }
  }

  saveFavs() {
    try { localStorage.setItem("partybox-favs", JSON.stringify([...this.favs])); } catch {}
  }

  getVisible() {
    return this.games.filter(g =>
      norm(g.title).includes(norm(this.state.q)) &&
      (!this.state.favOnly || this.favs.has(g.id)) &&
      Object.entries(this.state.sel).every(([k, i]) => this.FILTERS[k].options[i][1](g))
    );
  }

  openRandom() {
    const list = this.getVisible();
    const pool = list.length ? list : this.games;
    const game = pool[Math.floor(Math.random() * pool.length)];
    this.onOpenModal(game);
  }

  reset() {
    this.state = { q: "", favOnly: false, sel: {} };
    this.els.searchEl.value = "";
    this.render();
  }

  renderFilters() {
    this.els.filtersEl.innerHTML = Object.entries(this.FILTERS).map(([k, f]) => `
      <div class="group" role="group" aria-label="${f.label}">
        <b>${f.label}</b>
        <div class="row">
          <button class="chip" type="button" data-filter="${k}:any">Любое</button>
          ${f.options.map((o, i) => `<button class="chip" type="button" data-filter="${k}:${i}">${o[0]}</button>`).join("")}
        </div>
      </div>
    `).join("");
  }

  cardHTML(g) {
    const s = this.sections.find(x => x.id === g.section);
    const isFav = this.favs.has(g.id);
    return `
      <article class="card" style="--c:var(${s.color});--c2:${s.c2}">
        <div class="cover" aria-hidden="true">${g.emoji}</div>
        <button class="heart" type="button" data-fav="${g.id}" aria-pressed="${isFav}">${isFav ? "♥" : "♡"}</button>
        <div class="body">
          <span class="badge">${g.badge}</span>
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
          <div class="meta">
            <span>👥 ${g.players.join("–")} чел.</span><span>⏱ ${g.time.join("–")} мин</span>
            <span>${DIFF[g.difficulty]}</span><span>${"🔥".repeat(g.fun)}</span>
          </div>
          <div class="card-actions">
            <button class="how" type="button" data-open="${g.id}">Как играть</button>
            ${g.playable ? `<button class="play-btn" type="button" data-launch="${g.id}">▶️</button>` : ""}
          </div>
        </div>
      </article>`;
  }

  render() {
    const list = this.getVisible();
    const shown = this.sections.filter(s => list.some(g => g.section === s.id));

    this.els.mainEl.innerHTML = shown.length
      ? shown.map(s => `
        <section id="sec-${s.id}" style="--c:var(${s.color});--c2:${s.c2}">
          <h2>${s.title}</h2>
          <div class="grid">${list.filter(g => g.section === s.id).map(g => this.cardHTML(g)).join("")}</div>
        </section>`).join("")
      : `<div class="empty">
          <div style="font-size:3rem">🫥</div>
          <h3>Под эти условия игр нет</h3>
          <button class="btn" type="button" data-reset>Показать все игры</button>
        </div>`;

    this.els.navEl.innerHTML = shown.map(s => `<button class="chip" type="button" data-go="${s.id}">${s.short}</button>`).join("");
    const n = Object.keys(this.state.sel).length;
    this.els.toggleEl.textContent = "⚙️ Фильтры" + (n ? ` (${n})` : "");
    this.els.favOnlyEl.setAttribute("aria-pressed", this.state.favOnly);
    this.els.resetEl.hidden = !(n || this.state.q || this.state.favOnly);
    this.els.countEl.textContent = "Игр: " + list.length;

    this.els.filtersEl.querySelectorAll("[data-filter]").forEach(b => {
      const [k, i] = b.dataset.filter.split(":");
      b.setAttribute("aria-pressed", i === "any" ? !(k in this.state.sel) : this.state.sel[k] === +i);
    });
  }

  bindEvents() {
    this.els.searchEl.addEventListener("input", e => {
      this.state.q = e.target.value;
      this.render();
    });

    document.addEventListener("click", e => {
      const t = e.target.closest("button");
      if (!t) return;
      const d = t.dataset;

      if (d.fav) {
        this.favs.has(d.fav) ? this.favs.delete(d.fav) : this.favs.add(d.fav);
        this.saveFavs();
        this.render();
      } else if (d.open) {
        const game = this.games.find(g => g.id === d.open);
        if (game) this.onOpenModal(game);
      } else if (d.launch) {
        this.onLaunchGame(d.launch);
      } else if (d.filter) {
        const [k, i] = d.filter.split(":");
        if (i === "any" || this.state.sel[k] === +i) delete this.state.sel[k];
        else this.state.sel[k] = +i;
        this.render();
      } else if (d.go) {
        document.getElementById("sec-" + d.go)?.scrollIntoView({ behavior: "smooth" });
      } else if ("reset" in d || t.id === "reset") {
        this.reset();
      } else if (t.id === "favOnly") {
        this.state.favOnly = !this.state.favOnly;
        this.render();
      } else if (t.id === "toggle") {
        t.setAttribute("aria-expanded", this.els.filtersEl.classList.toggle("open"));
      }
    });
  }
}