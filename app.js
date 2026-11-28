const emotionProfiles = [
  {
<<<<<<< HEAD
    id: "Anxiety",
    names: ["Anxiety", "Anxious"],
    image: "Maya anxious.png",
    overlays: [
      { image: "Heart small.png" },
      { image: "Heart big.png", heartbeat: true }
    ]
  },
  {
    id: "Anger",
    names: ["Anger", "Angry"],
    image: "Maya angry.png",
    overlays: [
      { image: "Flush.png" },
      { image: "Angry temples.png" }
    ]
  },
  { id: "Sadness", names: ["Sadness", "Sad"], image: "Maya crying.png" },
  {
    id: "Embarrassed",
    names: ["Embarrassment", "Embarassment", "Embarrassed"],
    image: "Maya Embarrassed eyes.png",
    overlays: [{ image: "Flush.png" }]
  },
  {
    id: "Overwhelmed",
    names: ["Overwhelmed"],
    image: "Maya overwhelmed.png",
    overlays: [
      { image: "Heart small.png" },
      { image: "Heart big.png", heartbeat: true }
    ]
  },
  { id: "Worried", names: ["Worried"], image: "Maya crying.png" },
  {
    id: "Guilty",
    names: ["Guilt", "Guilty"],
    image: "Maya anxious.png",
    overlays: [{ image: "Flush.png" }]
  }
];

=======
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

>>>>>>> 0e81d2bd50f61e01708904d5b676d664427c655d
const scenarioText = document.querySelector("#scenario-text");
const urgeText = document.querySelector("#urge-text");
const avatarImage = document.querySelector("#avatar-image");
const avatarOverlays = [
  document.querySelector("#avatar-overlay-one"),
  document.querySelector("#avatar-overlay-two")
];
const screenMessage = document.querySelector("#screen-message");
<<<<<<< HEAD
const breathingGameButton = document.querySelector("#breathing-game-button");
const shuffleScenarioButton = document.querySelector("#shuffle-scenario");
let currentScenario;
let currentProfile;
let availableProfiles;
=======
const avatarImage = document.querySelector("#avatar-image");
const soundToggle = document.querySelector("#sound-toggle");
const soundMode = document.querySelector("#sound-mode");
const soundVolume = document.querySelector("#sound-volume");
const audioNote = document.querySelector("#audio-note");
>>>>>>> 0e81d2bd50f61e01708904d5b676d664427c655d

function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function showIncorrectCopingPopup() {
  const previousEmotion = currentProfile.id;
  window.alert(
    `${currentScenario.consequence}\n\nThat button is not the right coping mechanism for ${currentScenario.emotion}.`
  );
  showRandomScenario(previousEmotion);
}

breathingGameButton.addEventListener("click", () => {
  if (!currentScenario || !currentProfile) {
    return;
  }

  if (!["Anxiety", "Overwhelmed"].includes(currentProfile.id)) {
    showIncorrectCopingPopup();
    return;
  }

  window.location.href = "breathing-minigame.html";
});

document.querySelectorAll(".empty-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (!currentScenario || !currentProfile) {
      return;
    }

    if (button.dataset.emotion !== currentProfile.id) {
      showIncorrectCopingPopup();
    }
  });
});

shuffleScenarioButton.addEventListener("click", showRandomScenario);

async function showRandomScenario(excludedEmotion) {
  try {
    if (!availableProfiles) {
      const response = await fetch("./scenarios.json");
      if (!response.ok) {
        throw new Error(`Could not load scenarios.json (${response.status}).`);
      }

      const scenarios = await response.json();
      if (!Array.isArray(scenarios) || scenarios.length === 0) {
        throw new Error("scenarios.json does not contain any scenarios.");
      }

      availableProfiles = emotionProfiles
        .map((profile) => ({
          ...profile,
          scenarios: scenarios.filter((scenario) => profile.names.includes(scenario.emotion))
        }))
        .filter((profile) => profile.scenarios.length > 0);

      if (availableProfiles.length === 0) {
        throw new Error("No scenarios match the supported emotions.");
      }
    }

    const selectableProfiles = availableProfiles.filter((profile) => profile.id !== excludedEmotion);
    const profiles = selectableProfiles.length ? selectableProfiles : availableProfiles;
    const candidates = profiles.flatMap((profile) =>
      profile.scenarios.map((scenario) => ({ profile, scenario }))
    );
    const differentScenarios = candidates.filter(({ scenario }) => scenario !== currentScenario);
    const selection = chooseRandom(differentScenarios.length ? differentScenarios : candidates);
    const { profile, scenario } = selection;

    if (
      typeof scenario.scenario !== "string" ||
      typeof scenario.urge !== "string" ||
      typeof scenario.consequence !== "string" ||
      !scenario.scenario.trim() ||
      !scenario.urge.trim() ||
      !scenario.consequence.trim()
    ) {
      throw new Error("The selected scenario is missing its scenario text, urge, or consequence.");
    }

    currentScenario = scenario;
    currentProfile = profile;
    screenMessage.textContent = "";
    shuffleScenarioButton.disabled = false;
    breathingGameButton.disabled = false;
    scenarioText.textContent = scenario.scenario;
    urgeText.textContent = scenario.urge;
    avatarImage.src = encodeURI(profile.image);
    avatarImage.alt = `Maya showing the ${scenario.emotion} emotion`;
    avatarOverlays.forEach((image, index) => {
      const overlay = profile.overlays && profile.overlays[index];
      image.hidden = !overlay;
      image.classList.toggle("heartbeat-overlay", Boolean(overlay && overlay.heartbeat));
      if (overlay) {
        image.src = encodeURI(overlay.image);
      }
    });
  } catch (error) {
<<<<<<< HEAD
    screenMessage.textContent = `Scenarios could not be loaded: ${error.message}`;
  }
}

showRandomScenario();
=======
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
>>>>>>> 0e81d2bd50f61e01708904d5b676d664427c655d
