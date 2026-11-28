// Add scenarios here; each one should have an emotion, scenario, urge, and consequence.
const scenarios = [
  {
    emotion: "Anxiety",
    scenario: "You have to deliver a presentation in class, and everyone is looking at you.",
    urge: "I want to leave, run away, or lash out.",
    consequence: "Leaving could mean missing your chance to share. Pausing gives you time to choose what to do next."
  },
  {
    emotion: "Anxiety",
    scenario: "The teacher asks you a question, and you are not sure of the answer.",
    urge: "I want to stay quiet, look away, or leave the room.",
    consequence: "Avoiding the moment might make it harder to ask for help. You can pause, take a breath, and answer what you can."
  },
  {
    emotion: "Anxiety",
    scenario: "You are about to walk into a new club where you do not know anyone.",
    urge: "I want to turn around and go home.",
    consequence: "Leaving means you may miss a chance to meet people. You can take it one small step at a time."
  },
  {
    emotion: "Anxiety",
    scenario: "You hear your name called and are asked to read aloud to the class.",
    urge: "I want to hide, freeze, or say I cannot do it.",
    consequence: "Avoiding the moment could make it feel bigger next time. You can ask for a moment, then try one sentence at a time."
  },
  {
    emotion: "Anger",
    scenario: "Someone knocks over the model you spent all afternoon building.",
    urge: "I want to shout at them or knock something over.",
    consequence: "Reacting while angry could make the disagreement bigger. Taking a pause gives you a chance to explain how you feel."
  },
  {
    emotion: "Sadness",
    scenario: "Your close friend tells you they are moving to a different town.",
    urge: "I want to hide away and not talk to anyone.",
    consequence: "Being alone may make it harder to get support. You could talk with someone you trust when you feel ready."
  },
  {
    emotion: "Embarrassed",
    scenario: "You trip in the hallway and a few classmates notice.",
    urge: "I want to disappear or pretend nothing happened.",
    consequence: "Avoiding everyone might make the moment feel bigger. Most people move on quickly, and you can take a breath and continue when ready."
  },
  {
    emotion: "Overwhelmed",
    scenario: "You have several assignments due and do not know which one to start.",
    urge: "I want to give up and avoid all of it.",
    consequence: "Putting everything off may leave less time later. Choosing one small first step can make the work feel more manageable."
  },
  {
    emotion: "Worried",
    scenario: "You are waiting to hear how you did on an important test.",
    urge: "I want to keep checking for the result and imagine everything going wrong.",
    consequence: "Repeated checking can keep your mind stuck on the worry. A short break can help you focus on what is happening right now."
  },
  {
    emotion: "Guilt",
    scenario: "You accidentally damage a book that a friend lent you.",
    urge: "I want to hide it and hope they do not find out.",
    consequence: "Hiding it could make it harder to repair trust. Being honest gives you a chance to apologise and discuss how to make it right."
  },
  {
    emotion: "Loneliness",
    scenario: "You see classmates playing together, but nobody has invited you to join.",
    urge: "I want to sit by myself and assume nobody wants me around.",
    consequence: "Staying isolated can make it harder to connect. You could try saying hello, asking to join, or talking with someone you trust."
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

const emotionImages = {
  Anxiety: { src: "Maya%20anxious.png", alt: "Maya looking anxious" },
  Anger: { src: "Maya%20angry.png", alt: "Maya looking angry" },
  Sadness: { src: "Maya%20crying.png", alt: "Maya crying" },
  Embarrassed: { src: "Maya%20Embarrassed%20eyes.png", alt: "Maya looking embarrassed" },
  Overwhelmed: { src: "Maya%20overwhelmed.png", alt: "Maya looking overwhelmed" },
  Worried: { src: "Maya%20anxious.png", alt: "Maya showing an anxious expression for worry" },
  Guilt: { src: "Maya%20Embarrassed%20eyes.png", alt: "Maya looking down, showing a remorseful expression" },
  Loneliness: { src: "Maya%20crying.png", alt: "Maya looking sad and lonely" }
};

const maxHearts = 3;
const pageParams = new URLSearchParams(window.location.search);
const requestedHearts = Number(pageParams.get("hearts"));
let hearts = pageParams.has("hearts") && Number.isInteger(requestedHearts)
  ? Math.max(0, Math.min(maxHearts, requestedHearts))
  : maxHearts;
let currentScenario;
let wrongGuesses = 0;
const anxietyScenarios = scenarios.filter((scenario) => scenario.emotion === "Anxiety");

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
const avatarImage = document.querySelector("#avatar-image");
const soundToggle = document.querySelector("#sound-toggle");
const soundMode = document.querySelector("#sound-mode");
const soundVolume = document.querySelector("#sound-volume");
const audioNote = document.querySelector("#audio-note");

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
  if (anxietyScenarios.length === 0) {
    throw new Error("Add at least one Anxiety scenario to the scenarios list in app.js.");
  }

  const previousScenario = currentScenario?.scenario || pageParams.get("previousScenario");
  const choices = previousScenario && anxietyScenarios.length > 1
    ? anxietyScenarios.filter((scenario) => scenario.scenario !== previousScenario)
    : anxietyScenarios;

  return choices[Math.floor(Math.random() * choices.length)];
}

function updateHearts() {
  heartDisplay.replaceChildren();
  for (let index = 0; index < maxHearts; index += 1) {
    const image = document.createElement("img");
    const isFull = index < hearts;
    image.className = isFull ? "heart-icon" : "heart-icon is-empty";
    image.src = isFull ? "Heart%20small.png" : "Heart%20big.png";
    image.alt = "";
    image.draggable = false;
    heartDisplay.append(image);
  }
  heartMeter.setAttribute("aria-label", `${hearts} of ${maxHearts} hearts remaining`);
}

function renderEmotions() {
  emotionColumns.forEach((column) => column.replaceChildren());
  emotions.forEach((emotion, index) => {
    const button = document.createElement("button");
    button.className = "emotion-button";
    button.type = "button";
    button.textContent = emotion;
    button.addEventListener("click", () => selectEmotion(emotion));
    emotionColumns[Math.floor(index / 4)].append(button);
  });
}

function showEmotionImage(emotion) {
  const image = emotionImages[emotion];
  if (!image) {
    throw new Error(`No character image is assigned to ${emotion}.`);
  }

  avatarImage.src = image.src;
  avatarImage.alt = image.alt;
  avatarImage.classList.remove("avatar-is-worsened");
}

function showScenario() {
  currentScenario = chooseScenario();
  wrongGuesses = 0;
  scenarioText.textContent = currentScenario.scenario;
  urgeText.textContent = currentScenario.urge;
  consequenceText.textContent = currentScenario.consequence;
  showEmotionImage(currentScenario.emotion);
  choiceSection.hidden = false;
  feedbackPanel.hidden = true;
  gamePanel.hidden = true;
  resumeGame.hidden = true;
  gameBack.hidden = true;
  screenMessage.textContent = "";
  renderEmotions();
}

function selectEmotion(emotion) {
  if (!emotions.includes(emotion)) {
    throw new Error(`Unknown emotion choice: ${emotion}.`);
  }

  if (emotion === "Anxiety") {
    showEmotionImage("Anxiety");
    openBreathingGame(emotion);
    return;
  }

  hearts = Math.max(0, hearts - 1);
  wrongGuesses += 1;
  updateHearts();
  showWorsenedAnxiety();
  screenMessage.textContent = hearts > 0
    ? `${emotion} is not the match for this scenario. You lost a heart. Try again.`
    : `${emotion} is not the match. No hearts left—choose Anxiety to start the breathing game.`;
}

function showWorsenedAnxiety() {
  const face = wrongGuesses === 1
    ? { src: "Maya%20overwhelmed.png", alt: "Maya's anxiety is getting stronger" }
    : { src: "Maya%20crying.png", alt: "Maya looks very distressed by her anxiety" };

  avatarImage.src = face.src;
  avatarImage.alt = face.alt;
}

function openBreathingGame(selectedEmotion) {
  const params = new URLSearchParams({
    emotion: "Anxiety",
    selectedEmotion,
    scenarioEmotion: currentScenario.emotion,
    scenario: currentScenario.scenario,
    urge: currentScenario.urge,
    hearts: String(hearts),
    previousScenario: currentScenario.scenario
  });
  window.location.href = `breathing-minigame.html?${params.toString()}`;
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

gameBack.addEventListener("click", returnToEmotions);
resumeGame.addEventListener("click", resumeMiniGame);

document.querySelector("#choice-heading").tabIndex = -1;

updateHearts();
showScenario();
