
const arrows = document.querySelectorAll(".arrow");

const chargeFill = document.getElementById("chargeFill");
const chargeText = document.getElementById("chargeText");

const instructionText = document.getElementById("instructionText");
const instructionSubtext = document.getElementById("instructionSubtext");
const roundText = document.getElementById("roundText");

const winScreen = document.getElementById("winScreen");
const gameArea = document.getElementById("gameArea");

// Exercise settings
const inhaleDuration = 5;
const holdDuration = 3;
const exhaleDuration = 5;

const totalRounds = 3;

// DDR settings
const arrowTravelTime = 2500; // 2.5 seconds to reach target
const timingWindow = 1200;    // 1.2 seconds to press
const retryDelay = 700;

// Breathing stages
const stages = [
    {
        name: "Breathe in",
        direction: "up",
        duration: inhaleDuration,
        subtext: "Press and hold UP"
    },
    {
        name: "Hold",
        direction: null,
        duration: holdDuration,
        subtext: "Press and hold the selected arrow"
    },
    {
        name: "Breathe out",
        direction: "down",
        duration: exhaleDuration,
        subtext: "Press and hold DOWN"
    }
];

const noteSymbols = {
    up: "↑",
    down: "↓",
    left: "←",
    right: "→"
};

// Game state
let currentStage = 0;
let currentDirection = "up";

let completedRounds = 0;
let charge = 0;

let gameState = "approaching";
// approaching, ready, holding

let lastTime = 0;
let activeNote = null;

let arrivalTimeout = null;
let missTimeout = null;
let retryTimeout = null;

let activeInput = null;

// Random direction for hold phase
function getRandomHoldDirection() {
    return Math.random() < 0.5 ? "left" : "right";
}

// Update charge bar
function updateChargeDisplay() {
    chargeFill.style.height = charge + "%";
    chargeText.textContent = Math.floor(charge) + "%";
}

// Clear moving arrows and timers
function clearNotes() {

    clearTimeout(arrivalTimeout);
    clearTimeout(missTimeout);
    clearTimeout(retryTimeout);

    document.querySelectorAll(".moving-arrow").forEach(note => {
        note.remove();
    });

    activeNote = null;
}

// Update active target arrow
function updateTargetArrows() {

    arrows.forEach(arrow => {

        arrow.classList.remove("active");
        arrow.classList.remove("ready");

        if (arrow.dataset.direction === currentDirection) {
            arrow.classList.add("active");
        }

    });

}

// Start a breathing stage
function updateStage() {

    clearNotes();

    const stage = stages[currentStage];

    // Choose random left or right for holding
    if (stage.name === "Hold") {
        currentDirection = getRandomHoldDirection();
    } else {
        currentDirection = stage.direction;
    }

    instructionText.textContent = stage.name;

    instructionSubtext.textContent =
        "Wait for the arrow to reach the target";

    roundText.textContent =
        `Round ${completedRounds + 1} of ${totalRounds}`;

    charge = 0;
    activeInput = null;

    gameState = "approaching";

    updateChargeDisplay();
    updateTargetArrows();

    // Start the incoming arrow
    spawnMovingArrow();
}

// Create incoming arrow
function spawnMovingArrow() {

    if (winScreen.classList.contains("show")) return;

    gameState = "approaching";

    const container = document.getElementById(
        `notes-${currentDirection}`
    );

    if (!container) {
        console.error("Missing note container:", currentDirection);
        return;
    }

    const note = document.createElement("div");

    note.classList.add("moving-arrow");
    note.textContent = noteSymbols[currentDirection];

    note.style.animationDuration = arrowTravelTime + "ms";

    container.appendChild(note);

    activeNote = note;

    // Arrow reaches target
    arrivalTimeout = setTimeout(() => {

        if (gameState !== "approaching") return;

        gameState = "ready";

        instructionSubtext.textContent =
            `NOW! Hold ${currentDirection.toUpperCase()}!`;

        // Highlight target when note arrives
        arrows.forEach(arrow => {
            if (arrow.dataset.direction === currentDirection) {
                arrow.classList.add("ready");
            }
        });

        // Player must press within the timing window
        missTimeout = setTimeout(() => {

            if (gameState === "ready") {
                retryStage();
            }

        }, timingWindow);

    }, arrowTravelTime);

}

// Player successfully hits the arrow
function hitArrow(direction, source) {

    if (direction !== currentDirection) return;

    // Only accept input when arrow reaches target
    if (gameState !== "ready") return;

    clearTimeout(missTimeout);

    gameState = "holding";
    activeInput = source;

    // Remove moving arrow
    if (activeNote) {
        activeNote.remove();
        activeNote = null;
    }

    instructionSubtext.textContent =
        `Keep holding ${currentDirection.toUpperCase()}!`;

}

// Player misses or releases too early
function retryStage() {

    clearNotes();

    charge = 0;
    activeInput = null;

    gameState = "approaching";

    updateChargeDisplay();

    instructionSubtext.textContent =
        "Try again! Wait for the arrow";

    // Remove ready highlight
    arrows.forEach(arrow => {
        arrow.classList.remove("ready");
    });

    retryTimeout = setTimeout(() => {
        spawnMovingArrow();
    }, retryDelay);

}

// Handle mouse and touchscreen
arrows.forEach(arrow => {

    arrow.addEventListener("pointerdown", event => {

        event.preventDefault();

        hitArrow(arrow.dataset.direction, "pointer");

    });

});

// Stop holding if pointer is released
window.addEventListener("pointerup", () => {

    if (gameState === "holding" && activeInput === "pointer") {
        retryStage();
    }

});

window.addEventListener("pointercancel", () => {

    if (gameState === "holding" && activeInput === "pointer") {
        retryStage();
    }

});

// Keyboard controls
const keys = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
};

window.addEventListener("keydown", event => {

    const direction = keys[event.key];

    if (!direction || event.repeat) return;

    event.preventDefault();

    hitArrow(direction, "keyboard");

});

window.addEventListener("keyup", event => {

    const direction = keys[event.key];

    if (!direction) return;

    if (
        gameState === "holding" &&
        activeInput === "keyboard" &&
        direction === currentDirection
    ) {
        retryStage();
    }

});

function completeStage() {

    // Prevent the animation loop from completing this phase again
    gameState = "transitioning";

    clearNotes();

    charge = 100;
    updateChargeDisplay();

    // Check whether the exhale phase has finished
    if (currentStage === 2) {

        completedRounds++;

        roundText.textContent =
            `Round ${completedRounds} of ${totalRounds}`;

        // All three rounds completed!
        if (completedRounds >= totalRounds) {
            gameWon();
            return;
        }

        // Prepare the next round
        currentStage = 0;

        instructionText.textContent = "Round complete!";
        instructionSubtext.textContent =
            "Well done! Get ready for the next round.";

    } else {

        // Move to the next breathing phase
        currentStage++;

        instructionText.textContent = "Well done!";
        instructionSubtext.textContent =
            "Get ready for the next step.";

    }

    // Brief pause before starting the next phase
    retryTimeout = setTimeout(() => {
        updateStage();
    }, 1200);

}


// Victory screen
function gameWon() {

    clearNotes();

    gameState = "finished";
    activeInput = null;

    gameArea.style.display = "none";

    winScreen.classList.add("show");

}

// Main animation loop
function animate(currentTime) {

    if (lastTime === 0) {
        lastTime = currentTime;
    }

    const deltaTime = Math.min(
        (currentTime - lastTime) / 1000,
        0.05
    );

    lastTime = currentTime;

    // Charge only while the correct arrow is held
   
if (gameState === "holding") {

    const stage = stages[currentStage];

    charge += (100 / stage.duration) * deltaTime;

    if (charge >= 100) {

        charge = 100;

        completeStage();

    }

}


    updateChargeDisplay();

    if (gameState !== "finished") {
        requestAnimationFrame(animate);
    }

}

// Start game
updateStage();
requestAnimationFrame(animate);
