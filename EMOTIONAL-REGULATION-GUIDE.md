# Emotional Regulation Guide
Hackathon 2026

## Adding scenarios

Open `app.js` and add each scenario to the `scenarios` array. Use the exact emotion label from the list (`Anxiety`, `Anger`, `Sadness`, `Embarrassed`, `Overwhelmed`, `Worried`, `Guilt`, or `Loneliness`):

```js
{
  emotion: "Anxiety",
  scenario: "You have to deliver a presentation in class.",
  urge: "I want to leave, run away, or lash out.",
  consequence: "Leaving could mean missing your chance to share."
}
```

The MVP randomly chooses from the Anxiety scenarios. Anxiety is the correct choice and opens the breathing game. Any other emotion costs one heart; the character looks more distressed after wrong guesses. The breathing screen shows the chosen emotion alongside its scenario and urge. Returning starts a different Anxiety scenario.

## Character images and rounds

The character appears in the center. The `emotionImages` object in `app.js` links each emotion to a PNG in the project folder. For the MVP, each round uses an Anxiety scenario and starts with Maya's anxious portrait. Wrong guesses move her expression to the overwhelmed and distressed portraits. The heart meter uses `Heart small.png` for remaining hearts and a faded `Heart big.png` for lost hearts.

The scenario list retains examples for all emotions, but only Anxiety scenarios are active in the MVP. After the player chooses Anxiety, the breathing game opens with the current scenario and urge. Returning starts a different Anxiety scenario when more than one is available. Add more Anxiety scenarios to the `scenarios` array to give the random picker more variety.

## How the sound works

- Press **Play calming audio** to start or stop sound. It does not autoplay.
- Choose lo-fi, binaural beats, or both, and adjust the volume with the slider.
- The sounds are made by the browser with Web Audio; the app does not load music files.
- Button interactions play a quiet chime while calming audio is on.
- Binaural beats use slightly different tones in the left and right channels. Headphones are recommended. This is background ambience, not treatment.
