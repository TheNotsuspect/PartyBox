const DIFF = ["", "Легко", "Средне", "Хардкор"];
const NOISE = { calm: "🤫 Спокойная", loud: "📣 Шумная", active: "🏃 Активная" };

export class ModalUI {
  constructor(modalEl, sections, onLaunchGame) {
    this.modal = modalEl;
    this.sections = sections;
    this.onLaunchGame = onLaunchGame;
    this.current = null;
    this.bindEvents();
  }

  bindEvents() {
    this.modal.addEventListener("click", (e) => {
      if (e.target === this.modal) this.close();
      const btn = e.target.closest("button");
      if (!btn) return;
      if ("close" in btn.dataset) this.close();
      if ("launch" in btn.dataset) {
        const id = btn.dataset.launch;
        this.close();
        this.onLaunchGame?.(id);
      }
    });
    this.modal.addEventListener("cancel", (e) => {
      e.preventDefault();
      this.close();
    });
  }

  open(game) {
    this.current = game;
    const s = this.sections.find(x => x.id === game.section);
    const li = arr => arr.map(x => `<li>${x}</li>`).join("");

    this.modal.style.cssText = `--c:var(${s.color});--c2:${s.c2}`;
    this.modal.innerHTML = `
      <div class="scroll">
        <div class="hero">
          <span aria-hidden="true">${game.emoji}</span>
          <button class="close" type="button" data-close aria-label="Закрыть">✕</button>
        </div>
        <div class="content">
          <h2 id="mTitle">${game.title}</h2>
          <p>${game.desc}</p>
          <div class="facts">
            <span>${game.badge}</span>
            <span>👥 ${game.players.join("–")} чел.</span>
            <span>⏱ ${game.time.join("–")} мин</span>
            <span>${DIFF[game.difficulty]}</span>
            <span>${NOISE[game.noise]}</span>
          </div>
          <h3>🎒 Что понадобится</h3><ul>${li(game.need)}</ul>
          <h3>🧩 Подготовка</h3><ol>${li(game.prep)}</ol>
          <h3>▶️ Ход игры</h3><ol>${li(game.turn)}</ol>
          <h3>🏆 Кто победил</h3><div>${game.win}</div>
          <div class="tip"><b>💡 Совет от ведущего</b>${game.tip}</div>
        </div>
      </div>
      <div class="foot">
        ${game.playable ? `<button class="btn mint" type="button" data-launch="${game.id}">▶️ Играть онлайн</button>` : ""}
        <button class="btn" type="button" data-close>Закрыть</button>
      </div>
    `;
    if (!this.modal.open) this.modal.showModal();
  }

  close() {
    if (this.modal.open) this.modal.close();
  }
}