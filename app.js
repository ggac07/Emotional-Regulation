// Add scenarios here; each one should have an emotion, scenario, urge, and consequence.
const scenarios = [
  {
    emotion: "Anxiety",
    scenario: "You have to deliver a presentation in class, and everyone is looking at you.",
    urge: "I want to leave, run away, or lash out.",
    consequence: "Leaving could mean missing your chance to share. Pausing gives you time to choose what to do next."
  }
];

const emotions = [
  "Anxiety",
  "Anger",
  "Sadness",
  "Embarrassed",
  "Overwhelmed",
  "Worried",
  "Guilt",
  "Loneliness"
];

const games = {
  Anxiety: {
    title: "5-4-3-2-1 Grounding",
    intro: "Bring your attention back to the room, one sense at a time.",
    steps: [
      "Name five things you can see.",
      "Notice four things you can feel.",
      "Listen for three things you can hear.",
      "Name two things you can smell.",
      "Notice one thing you can taste, or one slow breath."
    ]
  },
  Anger: {
    title: "Cool the Sparks",
    intro: "Give your body a chance to slow down before choosing what to do.",
    steps: [
      "Let your hands rest open and unclench your jaw.",
      "Breathe in slowly through your nose.",
      "Breathe out gently, a little longer than you breathed in.",
      "Repeat two more slow breaths."
    ]
  },
  Sadness: {
    title: "Small Bright Spot",
    intro: "Look for one small, kind thing you can do for yourself right now.",
    steps: [
      "Think of a place or activity that helps you feel a little comfort.",
      "Choose one tiny step to bring a bit of that comfort closer.",
      "Remind yourself that small steps count."
    ]
  },
  Embarrassed: {
    title: "Reset & Reframe",
    intro: "Treat yourself with the same kindness you would offer a friend.",
    steps: [
      "Take one steady breath.",
      "Say: Everyone makes mistakes and learns at their own pace.",
      "Think of one thing you can try next time."
    ]
  },
  Overwhelmed: {
    title: "One Thing at a Time",
    intro: "Make a big moment feel smaller by focusing on just the next step.",
    steps: [
      "Pause and take one slow breath.",
      "Name the most important thing to do first.",
      "Choose one small action you can take now."
    ]
  },
  Worried: {
    title: "Worry Cloud",
    intro: "Notice a worry, then bring your attention back to what you can do now.",
    steps: [
      "Name the worry in a few words.",
      "Ask yourself: Is there one small thing I can do about it now?",
      "If not, let the thought pass and notice one thing around you."
    ]
  },
  Guilt: {
    title: "Make It Right",
    intro: "Use guilt as a cue to think about a caring next step.",
    steps: [
      "Take a breath and name what you wish had gone differently.",
      "Think of one way to take responsibility or make amends.",
      "Choose a kind, realistic next step."
    ]
  },
  Loneliness: {
    title: "Connection Quest",
    intro: "Find one small way to feel a little more connected.",
    steps: [
      "Think of someone who helps you feel safe or welcome.",
      "Choose a small way to connect, like a hello or a message.",
      "If reaching out is not possible now, choose one comforting activity."
    ]
  }
};

const maxHearts = 3;
let hearts = maxHearts;
let currentScenario;
let previousScenarioIndex = -1;
let gameStepIndex = -1;

const scenarioText = document.querySelector("#scenario-text");
const urgeText = document.querySelector("#urge-text");
const consequenceText = document.querySelector("#consequence-text");
const emotionColumns = [
  document.querySelector("#emotion-left"),
  document.querySelector("#emotion-right")
];
const choiceSection = document.querySelector("#choice-section");
const feedbackPanel = document.querySelector("#feedback-panel");
const feedbackTitle = document.querySelector("#feedback-title");
const feedbackMessage = document.querySelector("#feedback-message");
const gamePanel = document.querySelector("#game-panel");
const gameTitle = document.querySelector("#game-title");
const gameIntro = document.querySelector("#game-intro");
const gameStep = document.querySelector("#game-step");
const gameProgress = document.querySelector("#game-progress");
const gameNext = document.querySelector("#game-next");
const gameBack = document.querySelector("#game-back");
const resumeGame = document.querySelector("#resume-game");
const heartMeter = document.querySelector(".heart-meter");
const heartDisplay = document.querySelector(".hearts");
const screenMessage = document.querySelector("#screen-message");
const soundToggle = document.querySelector("#sound-toggle");
const soundMode = document.querySelector("#sound-mode");
const soundVolume = document.querySelector("#sound-volume");
const audioNote = document.querySelector("#audio-note");
gameNext.onclick = advanceGame;

let audioContext;
let masterGain;
let musicGain;
let musicTimer;
let musicChordIndex = 0;
let binauralOscillators = [];
let binauralNodes = [];
const chordProgression = [
  [60, 64, 67, 71],
  [57, 60, 64, 67],
  [53, 57, 60, 64],
  [55, 59, 62, 67]
];

function getAudioContext() {
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("Audio is not supported by this browser.");
    }

    audioContext = new AudioContextConstructor();
    masterGain = audioContext.createGain();
    masterGain.gain.value = Number(soundVolume.value);
    masterGain.connect(audioContext.destination);
    musicGain = audioContext.createGain();
    musicGain.gain.value = 0.22;
    musicGain.connect(masterGain);
  }
  return audioContext;
}

// Build short tones with a soft fade in and out so clicks never sound abrupt.
function playTone(frequency, startTime, duration, volume, type = "sine", pan = 0, destination = musicGain) {
  const context = getAudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const panner = context.createStereoPanner();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  panner.pan.value = pan;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.12);
  gain.gain.setTargetAtTime(0.0001, startTime + duration * 0.55, duration * 0.35);
  oscillator.connect(gain);
  gain.connect(panner);
  panner.connect(destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
  oscillator.addEventListener("ended", () => {
    oscillator.disconnect();
    gain.disconnect();
    panner.disconnect();
  }, { once: true });
  return oscillator;
}

function midiToFrequency(note) {
  return 440 * (2 ** ((note - 69) / 12));
}

function playLofiBar() {
  if (!audioContext || !musicGain) {
    return;
  }

  const context = getAudioContext();
  const now = context.currentTime + 0.05;
  const chord = chordProgression[musicChordIndex % chordProgression.length];
  chord.forEach((note, index) => {
    playTone(midiToFrequency(note), now, 3.7, index === 0 ? 0.035 : 0.018, "triangle");
  });

  const melodyNote = chord[(musicChordIndex + 1) % chord.length] + 12;
  playTone(midiToFrequency(melodyNote), now + 1.25, 0.8, 0.025, "sine");
  playTone(midiToFrequency(chord[2] + 12), now + 2.8, 0.65, 0.018, "sine");
  musicChordIndex += 1;
}

// The four-Hz difference between the left and right channels creates a binaural beat.
function startBinauralBeat() {
  const context = getAudioContext();
  const leftPan = context.createStereoPanner();
  const rightPan = context.createStereoPanner();
  const leftGain = context.createGain();
  const rightGain = context.createGain();
  leftPan.pan.value = -1;
  rightPan.pan.value = 1;
  leftGain.gain.value = 0.018;
  rightGain.gain.value = 0.018;
  leftPan.connect(musicGain);
  rightPan.connect(musicGain);
  leftGain.connect(leftPan);
  rightGain.connect(rightPan);

  [174, 178].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillator.connect(index === 0 ? leftGain : rightGain);
    oscillator.start();
    binauralOscillators.push(oscillator);
  });
  binauralNodes = [leftPan, rightPan, leftGain, rightGain];
}

function stopBinauralBeat() {
  binauralOscillators.forEach((oscillator) => {
    oscillator.stop();
    oscillator.disconnect();
  });
  binauralNodes.forEach((node) => node.disconnect());
  binauralOscillators = [];
  binauralNodes = [];
}

async function startSelectedAudio() {
  const context = getAudioContext();
  if (context.state === "suspended") {
    await context.resume();
  }

  musicGain.gain.cancelScheduledValues(context.currentTime);
  musicGain.gain.setTargetAtTime(0.22, context.currentTime, 0.08);
  const mode = soundMode.value;
  if (mode === "lofi" || mode === "both") {
    playLofiBar();
    musicTimer = window.setInterval(playLofiBar, 4000);
  }
  if (mode === "binaural" || mode === "both") {
    startBinauralBeat();
  }

  soundToggle.textContent = "Stop calming audio";
  soundToggle.setAttribute("aria-pressed", "true");
  audioNote.textContent = mode === "binaural" || mode === "both"
    ? "Soft browser-generated audio is playing. Headphones are recommended for binaural beats; audio is for ambience, not treatment."
    : "Soft browser-generated lo-fi is playing. Use the volume control to adjust it.";
}

function stopAudio() {
  window.clearInterval(musicTimer);
  musicTimer = undefined;
  stopBinauralBeat();
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
  }
  soundToggle.textContent = "Play calming audio";
  soundToggle.setAttribute("aria-pressed", "false");
  audioNote.textContent = "Audio is off. Start it when you’re ready. Headphones are recommended for binaural beats.";
}

function playInteractionSound() {
  if (!audioContext || audioContext.state !== "running" || soundToggle.getAttribute("aria-pressed") !== "true") {
    return;
  }
  const now = audioContext.currentTime;
  playTone(660, now, 0.12, 0.04, "sine", 0, masterGain);
}

soundToggle.addEventListener("click", async () => {
  try {
    if (soundToggle.getAttribute("aria-pressed") === "true") {
      stopAudio();
    } else {
      await startSelectedAudio();
    }
  } catch (error) {
    audioNote.textContent = error.message;
  }
});

soundMode.addEventListener("change", async () => {
  if (soundToggle.getAttribute("aria-pressed") === "true") {
    stopAudio();
    try {
      await startSelectedAudio();
    } catch (error) {
      audioNote.textContent = error.message;
    }
  }
});

soundVolume.addEventListener("input", () => {
  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(Number(soundVolume.value), audioContext.currentTime, 0.04);
  }
});

document.addEventListener("click", (event) => {
  if (event.target.closest("button") && event.target.closest("button") !== soundToggle) {
    playInteractionSound();
  }
});

function chooseScenario() {
  if (scenarios.length === 0) {
    throw new Error("Add at least one scenario to the scenarios list in app.js.");
  }

  let nextIndex = Math.floor(Math.random() * scenarios.length);
  if (scenarios.length > 1 && nextIndex === previousScenarioIndex) {
    nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (scenarios.length - 1))) % scenarios.length;
  }
  previousScenarioIndex = nextIndex;
  return scenarios[nextIndex];
}

function updateHearts() {
  heartDisplay.textContent = `${"♥ ".repeat(hearts)}${"♡ ".repeat(maxHearts - hearts)}`.trim();
  heartMeter.setAttribute("aria-label", `${hearts} of ${maxHearts} hearts remaining`);
}

function renderEmotions() {
  emotionColumns.forEach((column) => column.replaceChildren());
  emotions.forEach((emotion, index) => {
    const button = document.createElement("button");
    button.className = "emotion-button";
    button.type = "button";
    button.textContent = emotion;
    button.addEventListener("click", () => selectEmotion(emotion, button));
    emotionColumns[Math.floor(index / 4)].append(button);
  });
}

function showScenario() {
  currentScenario = chooseScenario();
  scenarioText.textContent = currentScenario.scenario;
  urgeText.textContent = currentScenario.urge;
  consequenceText.textContent = currentScenario.consequence;
  choiceSection.hidden = false;
  feedbackPanel.hidden = true;
  gamePanel.hidden = true;
  resumeGame.hidden = true;
  gameBack.hidden = true;
  screenMessage.textContent = "";
  renderEmotions();
}

function selectEmotion(emotion, selectedButton) {
  if (hearts === 0 || !gamePanel.hidden) {
    return;
  }

  feedbackPanel.hidden = false;
  if (emotion === currentScenario.emotion) {
    selectedButton.classList.add("is-correct");
    choiceSection.querySelectorAll(".emotion-button").forEach((button) => {
      button.disabled = true;
    });
    choiceSection.hidden = true;
    resumeGame.hidden = false;
    feedbackTitle.textContent = "That's it!";
    feedbackMessage.textContent = `${emotion} fits this situation. Your matching mini-game is ready.`;
    startGame(emotion);
    return;
  }

  hearts = Math.max(0, hearts - 1);
  updateHearts();
  selectedButton.classList.add("is-incorrect");
  selectedButton.disabled = true;
  feedbackTitle.textContent = hearts === 0 ? "Out of hearts for now" : "Not quite—try another feeling";
  feedbackMessage.textContent = hearts === 0
    ? `The feeling in this scenario is ${currentScenario.emotion}. You can restart and try again.`
    : "Take another look at the situation and choose a different emotion.";

  if (hearts === 0) {
    choiceSection.querySelectorAll(".emotion-button").forEach((button) => {
      button.disabled = true;
    });
    gameTitle.textContent = "Ready for another try?";
    gameIntro.textContent = "Restart with three hearts and see if you can spot the feeling.";
    gameStep.textContent = "";
    gameProgress.textContent = "";
    gameNext.textContent = "Try again";
    gameNext.onclick = restartGame;
    gamePanel.hidden = false;
  }
}

function startGame(emotion) {
  const game = games[emotion];
  if (!game) {
    throw new Error(`No mini-game is assigned to ${emotion}.`);
  }

  gameStepIndex = -1;
  gameTitle.textContent = game.title;
  gameIntro.textContent = game.intro;
  gameStep.textContent = "Get ready to begin.";
  gameProgress.textContent = `${game.steps.length} small steps`;
  gameNext.textContent = "Start the game";
  gameNext.onclick = advanceGame;
  gameBack.hidden = false;
  gamePanel.hidden = false;
  gameNext.focus();
}

function returnToEmotions() {
  gamePanel.hidden = true;
  choiceSection.hidden = false;
  feedbackPanel.hidden = false;
  document.querySelector("#choice-heading").focus();
}

function resumeMiniGame() {
  choiceSection.hidden = true;
  feedbackPanel.hidden = true;
  gamePanel.hidden = false;
  gameNext.focus();
}

function advanceGame() {
  const game = games[currentScenario.emotion];
  gameStepIndex += 1;

  if (gameStepIndex < game.steps.length) {
    gameStep.textContent = game.steps[gameStepIndex];
    gameProgress.textContent = `Step ${gameStepIndex + 1} of ${game.steps.length}`;
    gameNext.textContent = gameStepIndex === game.steps.length - 1 ? "Finish game" : "Next step";
    return;
  }

  gameStep.textContent = "You paused, noticed the feeling, and made room to choose what happens next.";
  gameProgress.textContent = "Mini-game complete";
  gameNext.textContent = "Next scenario";
  gameNext.onclick = showScenario;
  screenMessage.textContent = "Nice work. Your hearts stay with you for the next round.";
  gameNext.focus();
}

function restartGame() {
  hearts = maxHearts;
  updateHearts();
  showScenario();
  document.querySelector("#choice-heading").focus();
}

gameBack.addEventListener("click", returnToEmotions);
resumeGame.addEventListener("click", resumeMiniGame);

document.querySelector("#choice-heading").tabIndex = -1;

updateHearts();
showScenario();
