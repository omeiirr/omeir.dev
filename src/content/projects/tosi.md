---
title: tosi
tagline: What you really spent, read from your bank SMS.
summary: >
  An Android-first, on-device expense tracker for India. It reads bank SMS, learns your merchants in a few taps,
  and strikes through what doesn't count (self-transfers, card bills, refunds) so the number left is what you really spent.
category: Finance
year: 2026
featured: true
order: 3
status: private
stack: [Expo SDK 58, React Native, Expo Router, expo-sqlite, Reanimated, expo-notifications, Custom native module, Jest]
learned:
  - Parsing messy real-world bank SMS, and letting the user teach the parser in a few taps.
  - Reconciling self-transfers, card bills and refunds across accounts.
  - Native Android SMS access through a custom Expo module and config plugin.
  - On-device, privacy-first backups.
links:
  note: Android · APK on request
# media: run scripts/media.sh tosi --stage screen1.png screen2.png screen3.png, then add:
#   poster: /media/projects/tosi/poster.jpg
accent: '#a8510d'
---
