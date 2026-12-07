# Stellar Cartographer

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/milantan555pkg/tiny-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/milantan555pkg/tiny-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Chart the Kestrel system. **Stellar Cartographer** is a complete, original 2D space
exploration game that plays offline in a desktop browser from its own files — an
entry for make.fun's [“Make the best space exploration game”](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
bounty ($175 USDC).

## The game

You fly the survey ship *Cartographer* through the Kestrel system: six bodies
worth reaching — the desert world Ember Prime, the ocean world Tidewater, the
ringed ice moon Frostfall, the jungle world Verdant, the derelict Shipyard, and
the light-bending anomaly called The Maw. Each one has its own look, its own
story, and a yield of xenocrystals.

- **Fly** with `W` / `↑` to thrust and `←` `→` to steer; `Space` brakes.
- **Scan** with `E` near a body: survey it, read its log entry, and harvest its
  crystals. Loose crystals drift between the bodies — fly through them to
  gather more.
- **Mind the rocks**: the asteroid belt hurts. Hull at 0% ends the mission.
- **Win** by surveying all six bodies and holding 40 xenocrystals.

The HUD shows hull integrity, the xenocrystal count, how many bodies are
surveyed, a discovery log of everything found, and a live system map. The
game has a title screen, pause, a mission-complete screen and a ship-lost
screen, and restarts with `R`.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files
(`game/index.html` plus ES modules under `game/src/`).

## Screenshots

`screenshots/` holds three real renders of the game in a browser: the title
screen (`1-start.jpg`), a mid-mission flight near Tidewater (`2-play.jpg`),
and the completed mission (`3-end.jpg`).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts` (the kit's copy, unchanged):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
