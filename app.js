const emotionProfiles = [
  {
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

const scenarioText = document.querySelector("#scenario-text");
const urgeText = document.querySelector("#urge-text");
const avatarImage = document.querySelector("#avatar-image");
const avatarOverlays = [
  document.querySelector("#avatar-overlay-one"),
  document.querySelector("#avatar-overlay-two")
];
const screenMessage = document.querySelector("#screen-message");
const breathingGameButton = document.querySelector("#breathing-game-button");
const shuffleScenarioButton = document.querySelector("#shuffle-scenario");
let currentScenario;
let currentProfile;
let availableProfiles;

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
    screenMessage.textContent = `Scenarios could not be loaded: ${error.message}`;
  }
}

showRandomScenario();
