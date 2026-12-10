# Console Empire — Design & Architecture

## Vision
An original portrait-first console-industry tycoon built with HTML, CSS and vanilla JavaScript, packaged for Android with Capacitor. The experience combines tactile hardware design, a living market simulation and an AI-driven editorial layer.

## Product pillars
- **Build:** design consoles, controllers, handhelds and VR systems from era-aware components.
- **Create:** develop original games and engines, negotiate publishing contracts and operate a digital store.
- **Compete:** manage offices, staff, research, marketing, rivals, launches and supply shocks.
- **Understand:** transparent score formulas, critic reviews, awards and historical statistics.
- **Present:** stage multi-step product reveals with slides, press questions and crowd response.
- **JARVIS:** optional AI assistance with deterministic offline fallbacks and immutable cached reviews.

## Architecture
- `src/app.js`: application bootstrap, navigation and shared state.
- `src/modules/`: one module per game system; modules expose small render/action APIs.
- `src/ai/jarvis.js`: timeout-bounded AI gateway, cache and offline templates.
- `src/ai/config.js`: public endpoint configuration only; never ship credentials.
- `src/data/`: balance, component catalogs, rivals and localization JSON.
- `src/styles/`: design tokens and responsive portrait UI.
- `android/`: generated Capacitor Android wrapper.
- `.github/workflows/android-apk.yml`: build on every push, upload artifact and update rolling GitHub prerelease.

## Simulation rules
All tunable balance values live in JSON. Product review scores are computed from published weighted factors (era performance, value, thermals, noise, battery, reliability, library and launch stability). Critic voices change wording, not scores. Review payloads are cached by product/spec revision and never regenerated once published.

## Delivery sequence
1. Foundation, design doc, mobile shell and CI.
2. Office, staffing, research and economy.
3. Product-family designers and component data.
4. Game studio, contracts and store.
5. Market, rivals, marketing, sales and events.
6. Reviews, awards, press conference and JARVIS expansion.
7. Polish, accessibility, sound and device QA.

## Current milestone
Foundation scaffold: playable dashboard, save/load, language selection, original visual system, starter economy and Android debug APK pipeline. Large systems are intentionally modular and will be expanded in follow-up commits rather than faked as completed.
