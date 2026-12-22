import { GAMES, SECTIONS, TEAM_QUIZ_QUESTIONS } from "./data/gamesData.js";
import { GameCatalog } from "./core/GameCatalog.js";
import { ModalUI } from "./core/ModalUI.js";
import { TeamQuizGame } from "./games/TeamQuizGame.js";

const mainEl = document.getElementById("main");
const filterBar = document.getElementById("filterBar");
const gameContainer = document.getElementById("gameContainer");

function launchGame(gameId) {
if (gameId === "team-battle") {
    mainEl.hidden = true;
    filterBar.hidden = true;

    const quiz = new TeamQuizGame(gameContainer, TEAM_QUIZ_QUESTIONS, () => {
    mainEl.hidden = false;
    filterBar.hidden = false;
    });
    quiz.start();
}
}

const modal = new ModalUI(document.getElementById("modal"), SECTIONS, launchGame);

const catalog = new GameCatalog(
GAMES,
SECTIONS,
{
    mainEl,
    navEl: document.getElementById("nav"),
    filtersEl: document.getElementById("filters"),
    countEl: document.getElementById("count"),
    resetEl: document.getElementById("reset"),
    toggleEl: document.getElementById("toggle"),
    favOnlyEl: document.getElementById("favOnly"),
    searchEl: document.getElementById("q")
},
game => modal.open(game),
launchGame
);

document.getElementById("random").addEventListener("click", () => catalog.openRandom());

// Переключатель темы
document.getElementById("theme").addEventListener("click", () => {
const root = document.documentElement;
const dark = root.dataset.theme ? root.dataset.theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
root.dataset.theme = dark ? "light" : "dark";
try { localStorage.setItem("partybox-theme", root.dataset.theme); } catch {}
});
try {
const th = localStorage.getItem("partybox-theme");
if (th) document.documentElement.dataset.theme = th;
} catch {}