---
title: Glideslope
tagline: Air traffic control in your browser, with voice.
summary: >
  Work a real airport's approach and tower by talking to the traffic. Speech recognition and radio voices run entirely in the browser,
  and a forgiving phraseology parser turns what you say into clearances.
category: Simulation
year: 2026
featured: true
order: 1
status: live
stack: [TypeScript, Vite, Preact, Canvas 2D, three.js, Whisper (transformers.js), Piper TTS, Vitest]
learned:
  - Running Whisper and Piper in Web Workers on WebGPU/WASM, with model caching so the second visit is instant.
  - Writing a forgiving ICAO phraseology and separation parser that accepts how people actually talk.
  - Lazy-loading a 3D tower view and OpenStreetMap airport data without slowing the radar.
  - Synthesising engine and radio audio in the browser instead of shipping samples.
links:
  live: https://omeiirr.github.io/glideslope/
  repo: https://github.com/omeiirr/glideslope
media:
  video: /media/projects/glideslope/preview
  poster: /media/projects/glideslope/poster.jpg
accent: '#4fb3ff'
---
