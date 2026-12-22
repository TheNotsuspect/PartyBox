import { BaseGame } from "./BaseGame.js";
import { Team } from "../core/Team.js";

const TEAM_COLORS = ["var(--coral)", "var(--mint)", "var(--yellow)", "var(--sky)", "var(--violet)"];

export class TeamQuizGame extends BaseGame {
  constructor(container, questions, onExit) {
    super(container, onExit);
    this.questions = questions;
    this.currentIndex = 0;
    this.phase = "setup"; // setup | answer | evaluate | results
  }

  start() {
    this.teams = [
      new Team(1, "Команда 1", TEAM_COLORS[0]),
      new Team(2, "Команда 2", TEAM_COLORS[1])
    ];
    this.currentIndex = 0;
    this.round = 1;
    this.phase = "setup";
    this.container.hidden = false;
    this.render();
  }

  addTeam() {
    if (this.teams.length >= 5) return;
    const id = this.teams.length + 1;
    this.teams.push(new Team(id, `Команда ${id}`, TEAM_COLORS[(id - 1) % TEAM_COLORS.length]));
    this.render();
  }

  evaluateAuto(question) {
    const target = question.answer.toLowerCase().trim();
    this.teams.forEach(team => {
      const ans = team.currentAnswer.toLowerCase().trim();
      if (!ans) return;
      if (ans === target) {
        team.addScore(3);
      } else if (question.keywords?.some(kw => ans.includes(kw.toLowerCase()))) {
        team.addScore(2);
      }
    });
  }

  givePoints(teamId, points) {
    const team = this.teams.find(t => t.id === teamId);
    if (team) team.addScore(points);
  }

  nextRound() {
    this.teams.forEach(t => t.resetAnswer());
    this.currentIndex++;
    if (this.currentIndex >= this.questions.length) {
      this.phase = "results";
    } else {
      this.round++;
      this.phase = "answer";
    }
    this.render();
  }

  render() {
    if (this.phase === "setup") return this.renderSetup();
    if (this.phase === "answer") return this.renderAnswerForm();
    if (this.phase === "evaluate") return this.renderEvaluation();
    if (this.phase === "results") return this.renderResults();
  }

  renderSetup() {
    this.container.innerHTML = `
      <div class="game-screen">
        <div class="game-top">
          <h2>⚔️ Битва ответов — Команды</h2>
          <button class="btn" id="exitBtn">← В каталог</button>
        </div>
        <div class="team-list">
          ${this.teams.map(t => `
            <div class="team-row">
              <span class="team-dot" style="background:${t.color}"></span>
              <input class="search" data-name-id="${t.id}" value="${t.name}" aria-label="Название команды">
            </div>
          `).join("")}
        </div>
        <div class="actions">
          <button class="btn" id="addTeamBtn">+ Добавить команду</button>
          <button class="btn primary" id="startBtn">Начать игру</button>
        </div>
      </div>
    `;
    this.container.querySelector("#exitBtn").onclick = () => this.exit();
    this.container.querySelector("#addTeamBtn").onclick = () => {
      this.syncTeamNames();
      this.addTeam();
    };
    this.container.querySelector("#startBtn").onclick = () => {
      this.syncTeamNames();
      this.phase = "answer";
      this.render();
    };
  }

  syncTeamNames() {
    this.container.querySelectorAll("[data-name-id]").forEach(input => {
      const team = this.teams.find(t => t.id === +input.dataset.nameId);
      if (team && input.value.trim()) team.name = input.value.trim();
    });
  }

  renderAnswerForm() {
    const q = this.questions[this.currentIndex];
    this.container.innerHTML = `
      <div class="game-screen">
        <div class="game-top">
          <span class="badge" style="background:var(--yellow);color:var(--ink)">Раунд ${this.round} из ${this.questions.length}</span>
          <button class="btn" id="exitBtn">✕ Выйти</button>
        </div>
        <h2>${q.q}</h2>
        <div class="team-list">
          ${this.teams.map(t => `
            <div class="eval-card">
              <b style="color:${t.color}">${t.name} (${t.score} б.)</b>
              <input class="search" data-ans-id="${t.id}" placeholder="Введите ответ команды...">
            </div>
          `).join("")}
        </div>
        <button class="btn primary" id="submitAnswersBtn">Показать ответы и оценить</button>
      </div>
    `;
    this.container.querySelector("#exitBtn").onclick = () => this.exit();
    this.container.querySelector("#submitAnswersBtn").onclick = () => {
      this.container.querySelectorAll("[data-ans-id]").forEach(input => {
        const team = this.teams.find(t => t.id === +input.dataset.ansId);
        team.setAnswer(input.value);
      });
      if (q.mode === "auto") {
        this.evaluateAuto(q);
      }
      this.phase = "evaluate";
      this.render();
    };
  }

  renderEvaluation() {
    const q = this.questions[this.currentIndex];
    this.container.innerHTML = `
      <div class="game-screen">
        <div class="game-top">
          <h2>Оценка ответов — Раунд ${this.round}</h2>
          <button class="btn" id="exitBtn">✕ Выйти</button>
        </div>
        <div class="tip" style="margin-top:0">
          <b>${q.mode === "auto" ? "Правильный ответ (баллы начислены автоматически):" : "Ориентир:"}</b>
          ${q.answer}
        </div>
        <div class="team-list">
          ${this.teams.map(t => `
            <div class="eval-card">
              <div><b style="color:${t.color}">${t.name}</b> — всего: <b>${t.score} б.</b></div>
              <div>Ответ: «${t.currentAnswer || "нет ответа"}»</div>
              <div class="eval-btns">
                <button class="chip" data-pts="${t.id}:1">+1 балл</button>
                <button class="chip" data-pts="${t.id}:2">+2 балла</button>
                <button class="chip" data-pts="${t.id}:3">+3 (лучший!)</button>
              </div>
            </div>
          `).join("")}
        </div>
        <button class="btn primary" id="nextRoundBtn">
          ${this.currentIndex + 1 < this.questions.length ? "Следующий раунд →" : "🏆 Показать итоги"}
        </button>
      </div>
    `;
    this.container.querySelector("#exitBtn").onclick = () => this.exit();
    this.container.querySelectorAll("[data-pts]").forEach(btn => {
      btn.onclick = () => {
        const [id, pts] = btn.dataset.pts.split(":").map(Number);
        this.givePoints(id, pts);
        const card = btn.closest(".eval-card");
        card.querySelectorAll("[data-pts]").forEach(b => b.disabled = true);
        btn.textContent = `✓ +${pts}`;
      };
    });
    this.container.querySelector("#nextRoundBtn").onclick = () => this.nextRound();
  }

  renderResults() {
    const sorted = [...this.teams].sort((a, b) => b.score - a.score);
    this.container.innerHTML = `
      <div class="game-screen">
        <h2>🏆 Итоги игры</h2>
        <ol class="leaderboard">
          ${sorted.map((t, i) => `
            <li>
              <span style="color:${t.color}">${i + 1}. ${t.name}</span>
              <span>${t.score} б.</span>
            </li>
          `).join("")}
        </ol>
        <div class="actions">
          <button class="btn primary" id="replayBtn">Сыграть ещё раз</button>
          <button class="btn" id="exitBtn">Вернуться в каталог</button>
        </div>
      </div>
    `;
    this.container.querySelector("#replayBtn").onclick = () => this.start();
    this.container.querySelector("#exitBtn").onclick = () => this.exit();
  }
}