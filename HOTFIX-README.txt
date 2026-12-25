DANDELION UPDATE 7.1 HOTFIX
Only replaces src/scene/Bouquet.tsx.
Fixes TypeScript EventTarget typing for pointer capture without removing drag rotation.

From project root:
unzip -o "$(ls -t ~/storage/downloads/dandelion-hotfix-7-1*.zip | head -1)" -d .
npm run build && npm run dev
