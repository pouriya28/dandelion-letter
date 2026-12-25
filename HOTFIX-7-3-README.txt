DANDELION HOTFIX 7.3

Fixes the recurring TypeScript EventTarget/setPointerCapture error.
Removes the unnecessary pointer-capture call; keeps pointer drag rotation handlers.
Includes the Bouquet.tsx changes from hotfix 7.2.

Only replaces:
- src/scene/Bouquet.tsx

From the project root:
unzip -o "$(ls -t ~/storage/downloads/dandelion-hotfix-7-3*.zip | head -1)" -d .
npm run build && npm run dev
