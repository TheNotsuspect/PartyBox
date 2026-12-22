export class BaseGame {
  constructor(container, onExit) {
    this.container = container;
    this.onExit = onExit;
    this.teams = [];
    this.round = 1;
  }

  start() {
    throw new Error("Метод start() должен быть переопределён в дочернем классе.");
  }

  exit() {
    this.container.innerHTML = "";
    this.container.hidden = true;
    this.onExit?.();
  }
}