# Willow Days

A calm, browser-based cognitive games and memory-assistance demo for older adults, with a caregiver dashboard. This is an educational prototype, not a medical device or treatment.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173). Keep the terminal open while using the site. To stop it, press `Ctrl + C`.

## Activities included

- Memory Lane Walk, Garden Sort, Music Moves and Tea Time
- Jigsaw Puzzle: 10 picture levels with progressively larger grids (4 to 42 pieces), drag-and-drop and tap-to-place support
- Sea Friends Matching: pastel sea-creature pairs, with more pairs as levels progress
- Word Garden: word search with horizontal and vertical words; grid size and word count increase across seven levels
- Memory Box: a keepsake-box introduction, five reminiscence prompts and five demo tune quizzes (three Indian traditional/classical selections and two international public-domain melodies). The audio is synthesized in-browser for this demo; it is not a commercial recording.
- Balloon Pop Reach, Seated Garden Dance and Simon Says – Gentle
- A short, themed welcome screen before every activity

## Camera and privacy

Camera movement tracking is optional and must be enabled in setup or caregiver settings. The browser asks for permission only when a camera-based activity starts. Pose landmarks are processed in the browser using MediaPipe; the app does not record or upload video. Camera use requires localhost or HTTPS, good lighting and the person to be visible in the camera frame. Detection uses simple movement heuristics and may not recognise every movement reliably. A large tap-based alternative is available. Activities can always be stopped or skipped.

## Data

Profile and session data are stored locally in this browser using localStorage. The caregiver area is protected by the PIN created during setup. Export is available from caregiver settings.

## Accessibility and safety

Large controls, gentle feedback, optional voice guidance, no countdowns and a rest/home action are used throughout. Movement activities are intended to be gentle and seated; users should only move within a comfortable range and stop if they feel discomfort, dizziness or fatigue. The app does not diagnose, monitor clinical progression or replace professional advice.

## Notes

The puzzle library contains ten distinct scenes. Three are the supplied landscape references; the remaining scenes are locally bundled vector illustrations. The demo music uses generated tones rather than copyrighted recordings. Replace these with recordings you have the rights to use if you later want authentic song clips.

## Recent activity navigation update

The patient home screen now lists all available activities in an open library. There is no daily routine or forced sequence; a player can choose any activity at any time. Garden Sort has been removed from the activity library. Tea Time is now a drag-and-drop ordering activity, with tap-to-select/tap-to-place and up/down controls as accessible alternatives. Selecting a Tea Time tile highlights it in dark green.
