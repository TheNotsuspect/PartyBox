export class Team {
  constructor(id, name, color) {
    this.id = id;
    this.name = name;
    this.color = color;
    this.score = 0;
    this.currentAnswer = "";
  }

  addScore(points) {
    this.score += points;
  }

  setAnswer(text) {
    this.currentAnswer = text.trim();
  }

  resetAnswer() {
    this.currentAnswer = "";
  }
}