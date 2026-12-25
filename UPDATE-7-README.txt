DANDELION UPDATE 7
=================

Changes:
- Adds a final 3D bouquet scene after the letter is tapped closed.
- Bouquet contains stylized miniature roses, lilies, white filler blooms, greenery,
  layered blush-pink wrapping and a yellow-gold bow.
- Flowers unfold progressively with gentle movement.
- Bouquet rotates slowly and can be rotated manually by dragging on touch or mouse.
- Letter paper now rises through the envelope pocket instead of sliding backward.
- Envelope palette and paper textures are softened; opening audio has layered
  existing WAV assets plus generated Web Audio paper/chime details.
- Existing project structure and dependencies are preserved.

Install:
1. Extract this ZIP in the project root, allowing files to merge/overwrite.
2. Run: npm run build
3. If build succeeds: npm run dev

Termux:
cd ~/projects/dandelion/dandelion
unzip -o "$(ls -t ~/storage/downloads/dandelion-update-7*.zip | head -1)" -d .
npm run build && npm run dev

Rollback:
Before extraction, keep a copy of src/App.tsx, src/styles.css,
src/sounds.ts, and src/scene/Envelope.tsx.
