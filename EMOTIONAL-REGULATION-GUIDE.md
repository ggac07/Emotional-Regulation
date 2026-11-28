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

The page randomly chooses from this list. Each emotion already has a matching mini-game in `app.js`. Incorrect guesses cost one heart; the game begins when the player identifies the matching emotion.

## How the sound works

- Press **Play calming audio** to start or stop sound. It does not autoplay.
- Choose lo-fi, binaural beats, or both, and adjust the volume with the slider.
- The sounds are made by the browser with Web Audio; the app does not load music files.
- Button interactions play a quiet chime while calming audio is on.
- Binaural beats use slightly different tones in the left and right channels. Headphones are recommended. This is background ambience, not treatment.
