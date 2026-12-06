# Owlbearsheet

Build an Owlbear Rodeo extension: a D&D 5e (2024 rules) character sheet with automated 3D dice rolls. UI language: Hungarian.



TECH

- React + Vite + TypeScript, @owlbear-rodeo/sdk, static hosting, public /manifest.json.

- IMPORTANT: do NOT alias or stub the Node "events" package in vite.config (it breaks the SDK's MessageBus: "Class extends value undefined").



MVP SCOPE

1. Character sheet (popover/action panel):

   - name, class, level, species, background

   - 6 abilities with auto-computed modifiers, proficiency bonus, 18 skills and 6 saves with proficiency/expertise toggles, AC, HP (current/max/temp), speed, initiative

   - attacks list (name, ability, proficiency, damage formula, damage type), editable

   - all derived values recalculate automatically

2. Storage: save the sheet in OBR.player.metadata under a namespaced key, with a localStorage fallback. Export/import the sheet as JSON.

3. Rolls: clicking a skill, save, ability check, attack or damage builds a formula (e.g. 1d20+5). Add advantage/disadvantage buttons; nat 20 doubles damage dice.

4. Dice animation: open a transparent full-screen modal with OBR.modal.open (fullScreen, hidePaper, hideBackdrop, disablePointerEvents). Use @3d-dice/dice-box with a transparent canvas: dice tumble across the screen, show the total large, then fade out after ~3s and the modal closes.

5. Sync: broadcast each roll (who, label, formula, results) via OBR.broadcast so every player sees the same dice animation and result. Also show a small roll log.



STRUCTURE

- Keep rules data (classes, species, backgrounds, skills) in separate JSON files, SRD 5.2 content only, so the 2024 character creator wizard (class → origin: background + species → ability scores → details) can be added next.

- Do NOT implement D&D Beyond import yet.



Work in small steps and make sure each one builds and runs inside Owlbear before moving on.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://owlbearsheet.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ea1e6cd3-f23d-4466-9ee7-3ef92d163f58).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
