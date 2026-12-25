DANDELION HOTFIX 7.2

Fixes:
1. Keeps the bouquet in the main Three.js scene and positions it in front of the active camera each frame.
   This avoids camera-child reparenting issues and keeps the bouquet in view on mobile aspect ratios.
2. Raises the letter along the envelope's local front-facing axis, instead of moving it behind the envelope pocket.

Only replaces:
- src/scene/Bouquet.tsx
- src/scene/Envelope.tsx

Run from the project root:
unzip -o "$(ls -t ~/storage/downloads/dandelion-hotfix-7-2*.zip | head -1)" -d .
npm run build && npm run dev

If the ZIP is not in Downloads, download it from the ChatGPT link first.
