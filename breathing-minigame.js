"use strict";
<<<<<<< HEAD
=======

const gameParams = new URLSearchParams(window.location.search);
const gameEmotion = gameParams.get("emotion");
const selectedEmotion = gameParams.get("selectedEmotion");
const scenarioEmotion = gameParams.get("scenarioEmotion");
const gameScenario = gameParams.get("scenario");
const gameUrge = gameParams.get("urge");
const emotionContext = document.getElementById("emotionContext");
const returnUrl = new URL("emotional-regulation-overview.html", window.location.href);

if (gameEmotion && gameScenario && gameUrge) {
    const choiceText = selectedEmotion
        ? `You chose ${selectedEmotion}, the correct emotion for this scenario.`
        : `${gameEmotion} breathing game.`;
    emotionContext.textContent = `${choiceText} Scenario: ${gameScenario} Urge: ${gameUrge}`;
    emotionContext.hidden = false;
    returnUrl.searchParams.set("previousEmotion", scenarioEmotion || gameEmotion);
}

if (gameParams.has("hearts")) {
    returnUrl.searchParams.set("hearts", gameParams.get("hearts"));
}

if (gameParams.has("previousScenario")) {
    returnUrl.searchParams.set("previousScenario", gameParams.get("previousScenario"));
}

document.getElementById("backButton").addEventListener("click", () => {
    window.location.href = returnUrl.href;
});

document.getElementById("returnHomeButton").addEventListener("click", () => {
    window.location.href = returnUrl.href;
});
>>>>>>> 0e81d2bd50f61e01708904d5b676d664427c655d

/* =====================================================
   Settings
   ===================================================== */

// Breathing exercise (seconds)
const inhaleDuration = 5;
const holdDuration = 3;
const exhaleDuration = 5;

const totalRounds = 3;

// Rhythm timing (seconds)
const approachTime = 2.0;     // how long a note takes to fall to the target
const perfectWindow = 0.15;   // +/- of the landing time
const earlyWindow = 0.50;     // pressing this early still counts
const lateWindow = 0.80;      // pressing this late still counts
const releaseGrace = 0.50;    // let go briefly and re-press without failing
const retryDelay = 1.0;       // pause before the note returns after a miss
// After a miss the windows above widen (up to 2x) so nobody gets stuck.
const stageGap = 0.9;         // pause between successful stages

const HEAD_START = 40;        // px above the lane where notes spawn

/* =====================================================
   Elements
   ===================================================== */

const arrows = Array.from(document.querySelectorAll(".arrow"));
const lanes = Array.from(document.querySelectorAll(".lane"));

const rhythmArea = document.getElementById("rhythmArea");
const hitLine = document.getElementById("hitLine");

const chargeFill = document.getElementById("chargeFill");
const chargeText = document.getElementById("chargeText");

const instructionText = document.getElementById("instructionText");
const instructionSubtext = document.getElementById("instructionSubtext");
const roundText = document.getElementById("roundText");

const winScreen = document.getElementById("winScreen");
const gameArea = document.getElementById("gameArea");
const orb = document.getElementById("orb");

const arrowByDir = {};
const laneByDir = {};
const containerByDir = {};

arrows.forEach(arrow => {
    const dir = arrow.dataset.direction;
    arrowByDir[dir] = arrow;
    laneByDir[dir] = arrow.closest(".lane");
    containerByDir[dir] = document.getElementById("notes-" + dir);
});

const symbols = { up: "↑", down: "↓", left: "←", right: "→" };
const labels = { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT" };

/* =====================================================
   Stages
   ===================================================== */

// scaleFrom/scaleTo size the breathing circle: it grows as you breathe in,
// stays big on the hold, and shrinks as you breathe out.
const stages = [
    { name: "Breathe in",  direction: "up",   duration: inhaleDuration, scaleFrom: 0.5, scaleTo: 1.0 },
    { name: "Hold",        direction: null,   duration: holdDuration,   scaleFrom: 1.0, scaleTo: 1.0 },
    { name: "Breathe out", direction: "down", duration: exhaleDuration, scaleFrom: 1.0, scaleTo: 0.5 }
];

/* =====================================================
   State
   ===================================================== */

let clock = 0;               // game time in seconds (freezes if the tab is hidden)
let lastFrame = 0;
let rafId = null;

let mode = "play";           // play | finishing | finished
let finishAt = 0;

let stageIndex = 0;
let round = 0;               // completed rounds

let note = null;
let chargeShowUntil = 0;
let lastChargePct = -1;

let missStreak = 0;          // consecutive misses on this stage

// After a miss the timing windows widen a little, so nobody gets stuck
function slack() {

    const f = 1 + 0.5 * Math.min(missStreak, 2);

    return {
        early: earlyWindow * f,
        late: lateWindow * f,
        grace: releaseGrace * f
    };

}

// Every active key / finger: inputId -> direction
const down = new Map();

const geo = { targetY: 0, speed: 0 };

/* =====================================================
   Layout measurements
   ===================================================== */

function measure() {

    const arrow = arrows[0];

    geo.targetY = arrow.offsetTop + arrow.offsetHeight / 2;
    geo.speed = (geo.targetY + HEAD_START) / approachTime;

    hitLine.style.top = geo.targetY + "px";

    if (note) {
        note.tail.style.height = note.duration * geo.speed + "px";
    }

}

window.addEventListener("resize", measure);

/* =====================================================
   Notes
   ===================================================== */

function createNote(dir, tHit, duration) {

    const el = document.createElement("div");
    el.className = "note " + dir;

    const tail = document.createElement("div");
    tail.className = "tail";
    tail.style.height = duration * geo.speed + "px";

    const head = document.createElement("div");
    head.className = "head";
    head.textContent = symbols[dir];

    el.appendChild(tail);
    el.appendChild(head);

    containerByDir[dir].appendChild(el);

    return {
        dir,
        tHit,
        duration,
        el,
        tail,
        head,
        phase: "falling",       // falling -> holding
        holdElapsed: 0,
        inputId: null,
        releasedAt: null,
        promptStep: 0
    };

}

function renderNote(n) {

    let y;
    let remaining;

    if (n.phase === "falling") {
        y = geo.targetY - (n.tHit - clock) * geo.speed;
        remaining = 1;
    } else {
        y = geo.targetY;
        remaining = Math.max(0, 1 - n.holdElapsed / n.duration);
    }

    n.el.style.transform = "translate3d(0," + y + "px,0)";
    n.tail.style.transform = "translateX(-50%) scaleY(" + remaining + ")";

}

function clearNote() {

    if (note) {
        note.el.remove();
        note = null;
    }

    arrows.forEach(arrow => arrow.classList.remove("ready"));

}

function setTargets(dir) {

    arrows.forEach(arrow => {
        arrow.classList.toggle("active", arrow.dataset.direction === dir);
        arrow.classList.remove("ready");
    });

}

function setSubtext(text) {
    instructionSubtext.textContent = text;
}

/* =====================================================
   Stage flow
   ===================================================== */

function startStage(lead, message) {

    clearNote();

    const stage = stages[stageIndex];

    // Hold phase uses a random left or right arrow
    const dir = stage.direction || (Math.random() < 0.5 ? "left" : "right");

    setTargets(dir);

    instructionText.textContent = stage.name;
    roundText.textContent =
        "Round " + Math.min(round + 1, totalRounds) + " of " + totalRounds;

    setSubtext(message || "Watch the arrow come down");

    note = createNote(dir, clock + approachTime + lead, stage.duration);
    renderNote(note);

}

function startHold(inputId, judgement) {

    const n = note;

    n.phase = "holding";
    n.inputId = inputId;
    n.holdElapsed = 0;
    n.releasedAt = null;

    n.el.classList.add("held");

    arrowByDir[n.dir].classList.remove("ready");

    popup(n.dir, "Nice!", judgement === "perfect" ? "perfect" : "good");

    burst(n.dir);

    setSubtext("Keep holding " + labels[n.dir] + "…");

}

function failNote(reason) {

    const n = note;
    const dir = n.dir;

    popup(dir, "Try again", "early");

    missStreak++;

    clearNote();
    chargeShowUntil = 0;

    setTargets(dir);

    note = createNote(
        dir,
        clock + approachTime + retryDelay,
        stages[stageIndex].duration
    );

    renderNote(note);

    setSubtext("No worries — here it comes again");

}

function completeStage() {

    const n = note;

    popup(n.dir, "Well done!", "perfect");
    missStreak = 0;
    burst(n.dir);

    chargeShowUntil = clock + stageGap + 0.2;

    clearNote();

    // Finished the exhale: that is one full round
    if (stageIndex === stages.length - 1) {

        round++;

        if (round >= totalRounds) {

            mode = "finishing";
            finishAt = clock + 0.8;

            instructionText.textContent = "Well done!";
            roundText.textContent = "Round " + totalRounds + " of " + totalRounds;
            setSubtext("All rounds complete");

            return;
        }

        stageIndex = 0;
        startStage(stageGap, "Round complete! Get ready…");

    } else {

        stageIndex++;
        startStage(stageGap, "Well done! Get ready…");

    }

}

function gameWon() {

    mode = "finished";

    clearNote();
    down.clear();

    gameArea.style.display = "none";
    winScreen.classList.add("show");

}

/* =====================================================
   Input
   ===================================================== */

function findDown(dir) {

    for (const [id, d] of down) {
        if (d === dir) return id;
    }

    return null;

}

function updatePressedVisual() {

    const pressed = new Set(down.values());

    arrows.forEach(arrow => {
        arrow.classList.toggle("pressed", pressed.has(arrow.dataset.direction));
    });

}

function pressDown(dir, id) {

    down.set(id, dir);
    updatePressedVisual();

    if (mode !== "play" || !note || dir !== note.dir) return;

    if (note.phase === "falling") {

        const diff = clock - note.tHit;   // negative = early

        if (diff < -slack().early) {
            popup(dir, "Wait for it…", "early");
            return;
        }

        startHold(id, Math.abs(diff) <= perfectWindow ? "perfect" : "good");

    } else if (note.releasedAt !== null) {

        // Re-pressed inside the grace period: carry on
        note.releasedAt = null;
        note.inputId = id;
        note.el.classList.remove("paused");

    }

}

function pressUp(id) {

    if (!down.has(id)) return;

    down.delete(id);
    updatePressedVisual();

    if (mode !== "play" || !note || note.phase !== "holding") return;
    if (note.inputId !== id || note.releasedAt !== null) return;

    // Another key or finger on the same arrow keeps the hold alive
    const other = findDown(note.dir);

    if (other !== null) {
        note.inputId = other;
        return;
    }

    note.releasedAt = clock;
    note.el.classList.add("paused");

    setSubtext("Keep holding " + labels[note.dir] + "!");

}

function releaseAll() {

    Array.from(down.keys()).forEach(pressUp);

}

// Mouse and touch: the whole lane is the hit area
lanes.forEach(lane => {

    const dir = lane.querySelector(".arrow").dataset.direction;

    lane.addEventListener("pointerdown", event => {

        if (event.pointerType === "mouse" && event.button !== 0) return;

        event.preventDefault();

        pressDown(dir, "ptr:" + event.pointerId);

    });

});

window.addEventListener("pointerup", event => pressUp("ptr:" + event.pointerId));
window.addEventListener("pointercancel", event => pressUp("ptr:" + event.pointerId));

// Keyboard: arrow keys or WASD
const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    KeyW: "up",
    KeyS: "down",
    KeyA: "left",
    KeyD: "right"
};

window.addEventListener("keydown", event => {

    const dir = keyMap[event.code];

    if (!dir) return;

    event.preventDefault();

    if (event.repeat) return;

    pressDown(dir, "key:" + event.code);

});

window.addEventListener("keyup", event => {

    if (!keyMap[event.code]) return;

    pressUp("key:" + event.code);

});

// Losing focus counts as letting go
window.addEventListener("blur", releaseAll);

document.addEventListener("visibilitychange", () => {
    if (document.hidden) releaseAll();
});

/* =====================================================
   Feedback: popups and bursts
   ===================================================== */

function laneCenterX(dir) {

    const lane = laneByDir[dir];

    return lane.offsetLeft + lane.offsetWidth / 2;

}

function popup(dir, text, kind) {

    const el = document.createElement("div");

    el.className = "judgement " + kind;
    el.textContent = text;
    el.style.left = laneCenterX(dir) + "px";
    el.style.top = geo.targetY - 62 + "px";

    rhythmArea.appendChild(el);

    setTimeout(() => el.remove(), 1000);

}

function burst(dir) {

    const el = document.createElement("div");

    el.className = "burst";
    el.style.left = laneCenterX(dir) + "px";
    el.style.top = geo.targetY + "px";

    rhythmArea.appendChild(el);

    setTimeout(() => el.remove(), 600);

}

/* =====================================================
   Charge bar
   ===================================================== */

function chargeValue() {

    if (note && note.phase === "holding") {
        return Math.min(1, note.holdElapsed / note.duration);
    }

    return clock < chargeShowUntil ? 1 : 0;

}

function renderCharge() {

    const value = chargeValue();

    chargeFill.style.transform = "scaleY(" + value + ")";

    const pct = Math.floor(value * 100);

    if (pct !== lastChargePct) {
        chargeText.textContent = pct + "%";
        lastChargePct = pct;
    }

}

/* =====================================================
   Main loop
   ===================================================== */

// Breathing circle: follows the breath, whatever the rhythm game is doing
function renderOrb() {

    const stage = stages[stageIndex];

    let progress = 0;

    if (mode !== "play") {
        progress = 1;
    } else if (note && note.phase === "holding") {
        progress = Math.min(1, note.holdElapsed / note.duration);
    }

    const scale = stage.scaleFrom + (stage.scaleTo - stage.scaleFrom) * progress;

    orb.style.transform = "scale(" + scale + ")";

}

function update(dt) {

    clock += dt;

    if (mode === "finishing") {

        if (clock >= finishAt) {
            gameWon();
            return;
        }

    }

    if (note && mode === "play") {

        const stage = stages[stageIndex];

        if (note.phase === "falling") {

            const w = slack();
            const diff = clock - note.tHit;
            const inWindow = diff >= -w.early && diff <= w.late;

            arrowByDir[note.dir].classList.toggle("ready", inWindow);

            // Prompts follow the note's approach
            if (note.promptStep < 1 && diff >= -1.0) {
                note.promptStep = 1;
                setSubtext("Get ready to hold " + labels[note.dir]);
            }

            if (note.promptStep < 2 && diff >= -w.early) {
                note.promptStep = 2;
                setSubtext("Now — press and hold " + labels[note.dir]);
            }

            if (inWindow) {

                // Already holding the right arrow as the note arrives
                const heldId = findDown(note.dir);

                if (heldId !== null) {
                    startHold(heldId, "good");
                }

            }

            if (note && note.phase === "falling" && diff > w.late) {
                failNote("miss");
            }

        } else {

            if (note.releasedAt === null) {

                note.holdElapsed += dt;

                if (note.holdElapsed >= stage.duration) {
                    note.holdElapsed = stage.duration;
                    renderNote(note);
                    renderCharge();
                    completeStage();
                    return;
                }

            } else if (clock - note.releasedAt > slack().grace) {

                failNote("released");

            }

        }

    }

    if (note) renderNote(note);

    renderCharge();
    renderOrb();

}

function frame(timestamp) {

    if (!lastFrame) lastFrame = timestamp;

    const dt = Math.min((timestamp - lastFrame) / 1000, 0.05);

    lastFrame = timestamp;

    update(dt);

    if (mode !== "finished") {
        rafId = requestAnimationFrame(frame);
    }

}

/* =====================================================
   Start
   ===================================================== */

measure();
startStage(0, "Watch the arrow come down");

rafId = requestAnimationFrame(frame);
