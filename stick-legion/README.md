# Stick Legion

A modular, asset-free HTML5 Canvas lane RTS prototype.

## Run locally
From the `stick-legion` directory, run:

```bash
python -m http.server 8080
```

Then open http://localhost:8080 in a modern browser. ES modules require a local HTTP server; do not open `index.html` with `file://`.

## Controls
- Click a friendly unit to possess it.
- A / D move the possessed unit.
- Space attacks or uses its primary attack.
- Esc releases possession.
- Use the stance buttons to change the blue army's behaviour.
- Train units, cast Meteor, use Rally, upgrade weapons, and cycle skins.

## Included
- Six trainable unit types, queue and population cap.
- Gold-mining loop, opposing army AI, statue health and win/loss.
- Defend, Garrison and Attack stances.
- Direct possession, keyboard controls and projectile combat.
- Meteor and Rally abilities, weapon upgrade and ten skin modifiers.
- Campaign, Endless Deads and Tournament mode selectors, three difficulties.
- Procedural Web Audio API effects and mute toggle.
- Responsive iframe-friendly interface and localStorage progression.
- Safe no-op CrazyGames adapter.

This is a self-contained original prototype. It uses original simple vector stick-figure art rather than copying Stick War: Legacy assets. Portal SDK integration is intentionally a no-op unless the portal SDK is supplied by the host.
