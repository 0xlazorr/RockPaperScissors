/**
 * Rock Paper Scissors with Explicit GameState FSM
 */

const GameState = Object.freeze({
  IDLE: 'IDLE',
  PLAYING: 'PLAYING',
  ROUND_RESOLVED: 'ROUND_RESOLVED',
  GAME_ENDED: 'GAME_ENDED'
});

const VALID_CHOICES = Object.freeze(['Rock', 'Paper', 'Scissors']);

const VALID_TRANSITIONS = Object.freeze({
  [GameState.IDLE]: Object.freeze([GameState.PLAYING]),
  [GameState.PLAYING]: Object.freeze([GameState.ROUND_RESOLVED, GameState.GAME_ENDED]),
  [GameState.ROUND_RESOLVED]: Object.freeze([GameState.PLAYING, GameState.GAME_ENDED]),
  [GameState.GAME_ENDED]: Object.freeze([GameState.IDLE, GameState.PLAYING])
});

class GameFSM {
  #state = GameState.IDLE;

  get state() {
    return this.#state;
  }

  transitionTo(nextState) {
    if (this.#state === nextState) return true;
    const allowed = VALID_TRANSITIONS[this.#state] || [];
    if (!allowed.includes(nextState)) {
      console.warn(`[GameFSM] Illegal transition from ${this.#state} to ${nextState}`);
      return false;
    }
    this.#state = nextState;
    return true;
  }
}

const gameFSM = new GameFSM();

const totalScore = {
  playerScore: 0,
  computerScore: 0
};

const getComputerChoice = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / VALID_CHOICES.length) * VALID_CHOICES.length;
    let rand;
    do {
      crypto.getRandomValues(buf);
      rand = buf[0];
    } while (rand >= limit);
    return VALID_CHOICES[rand % VALID_CHOICES.length];
  }
  const cmpChoice = Math.floor(Math.random() * VALID_CHOICES.length);
  return VALID_CHOICES[cmpChoice];
};

const getResult = (playerChoice, computerChoice) => {
  if (!VALID_CHOICES.includes(playerChoice) || !VALID_CHOICES.includes(computerChoice)) {
    throw new RangeError('Invalid Rock-Paper-Scissors choice');
  }
  if (playerChoice === computerChoice) {
    return 0;
  } else if (
    (playerChoice === 'Rock' && computerChoice === 'Scissors') ||
    (playerChoice === 'Paper' && computerChoice === 'Rock') ||
    (playerChoice === 'Scissors' && computerChoice === 'Paper')
  ) {
    return 1;
  } else {
    return -1;
  }
};

const showResult = (score, playerChoice, computerChoice) => {
  const resultDiv = document.getElementById('result');
  const handsDiv = document.getElementById('hands');
  const playerScoreDiv = document.getElementById('player-score');

  if (!resultDiv || !handsDiv || !playerScoreDiv) return;

  if (score === 0) {
    resultDiv.textContent = "It's a tie!";
  } else if (score === 1) {
    resultDiv.textContent = 'You Win!';
  } else {
    resultDiv.textContent = 'You Lose!';
  }

  handsDiv.textContent = `🧑‍🦰 ${playerChoice} VS 🤖 ${computerChoice}`;
  playerScoreDiv.textContent = `Player: ${totalScore.playerScore} | Computer: ${totalScore.computerScore}`;
};

const onClickRPS = (playerChoice) => {
  if (!VALID_CHOICES.includes(playerChoice)) return;
  if (!gameFSM.transitionTo(GameState.PLAYING)) return;

  const computerChoice = getComputerChoice();
  const score = getResult(playerChoice, computerChoice);

  if (score === 1) {
    totalScore.playerScore += 1;
  } else if (score === -1) {
    totalScore.computerScore += 1;
  }

  if (!gameFSM.transitionTo(GameState.ROUND_RESOLVED)) return;
  showResult(score, playerChoice, computerChoice);
};

const endGame = () => {
  if (gameFSM.state === GameState.IDLE) return;
  if (!gameFSM.transitionTo(GameState.GAME_ENDED)) return;

  totalScore.playerScore = 0;
  totalScore.computerScore = 0;

  const resultDiv = document.getElementById('result');
  const handsDiv = document.getElementById('hands');
  const playerScoreDiv = document.getElementById('player-score');

  if (resultDiv) resultDiv.textContent = '';
  if (handsDiv) handsDiv.textContent = '';
  if (playerScoreDiv) playerScoreDiv.textContent = '';

  gameFSM.transitionTo(GameState.IDLE);
};

const playGame = () => {
  const rpsButtons = document.querySelectorAll('.rpsButton');
  rpsButtons.forEach((button) => {
    button.addEventListener('click', () => onClickRPS(button.value));
  });

  const endGameButton = document.getElementById('endGameButton');
  if (endGameButton) {
    endGameButton.addEventListener('click', () => endGame());
  }
};

playGame();
