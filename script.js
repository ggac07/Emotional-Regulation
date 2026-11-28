
let score = 0;

const button = document.getElementById("gameButton");
const scoreText = document.getElementById("score");

button.addEventListener("click", function() {
    score++;

    scoreText.textContent = "Score: " + score;
});
