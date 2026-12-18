# Notch Island

Dynamic Island-style productivity pill for macOS/Windows/Linux. Electron + React + Vite + Tailwind + Framer Motion.

## Dev
```
npm install
npm run dev
```

## Build macOS .dmg
```
npm run dist:mac
```
Artifacts land in `release/` (dmg + zip, arm64 + x64).

GitHub Actions workflow at `.github/workflows/build-mac.yml` builds on every push and uploads the mac bundle as an artifact.

## Behavior
- Collapsed: 220×36 pill at top-center with time/date + cloud mascot. Clicks outside the pill pass through.
- Hover expands to 420×260 with 5 tabs: Dashboard, Prayers, Tasks, Focus/Tasbih, File Shelf.
- All state persists in `localStorage`.
- AirDrop button is macOS-only (launches Finder share flow via AppleScript).
