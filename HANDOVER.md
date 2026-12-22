# Card Jailer — source handover

The source of truth is this folder plus `card-jailer.html` (the built single file,
143933 bytes, md5 cafdd4be180ccebdd2b88124c490fdb7). All files sit at the repo root.

## Build
    bash rebuild.sh          # p1.js + p2.js + p3.js + p4.js injected into tpl.html
Never hand-edit card-jailer.html.

- `tpl.html` — markup + CSS, contains `<!--GAMEJS-->` where the JS is injected, and the
  portal SDK loader in `<head>` (GamePix SDK + `GamePixConfig`, loaded only on a GamePix
  host or with `?debug=1&sdk=gamepix`).
- `p1.js` — i18n (English default), canvas, layout, glow, background.
- `p2.js` — creature art.
- `p3.js` — types, state, SFX (WebAudio only), waves, combat, capture, allies.
- `p4.js` — render, HUD, flow, input, **SDK adapter + ad watchdog**, debug hooks.

## The portal layer worth copying (p4.js, `const SDK = {...}` around lines 830-1100)
- `AD_WATCHDOG_MS = 40000` and `AD_WATCHDOG_HARD_MS = 90000` (lines ~851-852). The watchdog
  never releases a pause while an ad element is on screen — releasing mid-ad reads as ad fraud.
- Per-portal adapters: `gamemonetize` (window.SDK_OPTIONS + sdk.showBanner, pause on
  SDK_GAME_PAUSE, resume on SDK_GAME_START), `gamepix` (GamePix.ads.interstitial/reward,
  lifecycle 'manual', gameplayStart/gameplayStop, happyMoment/sadMoment), `crazygames`
  (gameplayStart/gameplayStop), `gamedistribution` (gdsdk events).
- `SDK.midgame(auto)` has a 180s cooldown and a 2-wave gap so an ad never lands mid-wave.
- `SDK.rewarded(cb)` is always opt-in (player taps a button); GameMonetize has no rewarded API
  so it returns false there.
- The SDK is never a hard dependency: every call goes through `safe()`; the game runs with no SDK.
- Debug: `?debug=1` shows SDK state and ad log (`__cj.fakeAd()`, `__cj.sdklog()`).

## Rules this game follows (portals check them)
- English is the default language, and **no Arabic is visible before the player opts in** —
  not in the title, not in a button, not in a loading message. Arabic is a toggle.
- Single HTML file, no external assets, under 250KB, CSS/SVG/Canvas only.
- Mobile-first, works portrait and landscape.
