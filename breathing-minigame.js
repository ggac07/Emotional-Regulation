
const chargeButton = document.getElementById("chargeButton");
const chargeFill = document.getElementById("chargeFill");
const chargeText = document.getElementById("chargeText");

let charge = 0;
let charging = false;

chargeButton.addEventListener("pointerdown", function(event) {
    event.preventDefault();
    charging = true;
});

window.addEventListener("pointerup", function() {
    charging = false;
});

window.addEventListener("pointercancel", function() {
    charging = false;
});

function updateCharge() {

    if (charging) {
        charge += 0.5;

        if (charge >= 100) {
            charge = 100;
            charging = false;
        }
    }

    chargeFill.style.height = charge + "%";
    chargeText.textContent = Math.floor(charge) + "%";

    requestAnimationFrame(updateCharge);
}

updateCharge();

