KARTU GATE — best-soccer-game-20261207-1600
Rank key:      judge pairwise win-rate (Bradley-Terry; two calls per pair, both slot orders, margin 1–5 → 0.6–1.0 per call). Judge sees ONE contact sheet of the 3–4 screenshots (cover large on top) + a short source outline (file paths, sizes, first declarations) — screenshots carry most of the 1,536-token judge view.
Gate:          (a) scorer Valid=1 — game_files, references, screenshots, dossier_matches all pass; (b) dev-board TOP-200 cut to reach the final heat (field: 6,763 submissions at build time; final heat takes the 200 highest dev-board entrants; cut entries take no place); (c) screenshots visibly satisfy judge criterion 1 (pitch, two goals, two teams, ball, scoreboard, clock, match can end) in EVERY shot, and score strong on criteria 2–5 by self-judge. Local proxy (no server grade-local for program/v1): kit `check` pass + clean live play-test in headless Firefox (no console errors, no network requests beyond localhost) + screenshot self-review vs the 5 criteria.
Tempat berbayar: 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1; total $100 USDC, escrow open)
Grade lokal:   [diisi setelah build]
Margin vs gate: [diisi setelah build]
Teknik:        D (judge-format, metric-first-win §3): read the judge rubric; generate ≥5 DIFFERENT concepts, self-judge vs the 5 official criteria, pick 1.
Fee:           $0 — no capital; the 99.99% rule does not apply.
Keputusan submit: [GO / NO-GO — diisi setelah build; submit step itself is the parent's, DO NOT SUBMIT in this task]

## Teknik D — 6 konsep, self-judge vs 5 kriteria resmi
Kriteria: 1=complete soccer game in shots (pitch, 2 goals, 2 teams, ball, scoreboard, clock, match can end) · 2=fun/depth (passing, pressing, shooting, stamina rewarding shaping a move) · 3=feel/polish (pass travels, shot rises, crowd reacts) · 4=look/originality (marked pitch, readable kits, ball reads at speed, scoreboard; original, no commercial copy) · 5=structure (source split into files, one job each, named for what they do)

| # | Konsep | C1 | C2 | C3 | C4 | C5 | Verdict |
|---|--------|----|----|----|----|----|---------|
| A | VOLTA ARENA — 5v5 arcade top-down: you + 4 AI teammates vs 5 AI; kickoff, 3-min clock, scoreboard, stamina sprint, through-passes, power shots, keeper dives, crowd roars on goals, full-time screen | 5 | 5 | 5 | 5 | 5 | **PICK** — every C1 element on screen in EVERY shot; C2 depth (pass/press/shoot/stamina) is the rubric's own vocabulary; C3 crowd + rising shots; C4 original teams (Volta Reds vs Azure FC), marked pitch; C5 ~12 files one job each |
| B | Street Kings 3v3 — walled street pitch, tricks, first-to-3 wins | 4 | 3 | 4 | 4 | 5 | Walls + tricks are fun, but no clock/scoreboard pressure and no full-match arc; reads smaller and thinner than A when shrunk |
| C | Penalty Legends — penalty shootout only (aim, power, keeper dive) | 2 | 2 | 4 | 3 | 5 | Not a complete soccer game: no pitch play, no teams moving, no match that ends properly — loses C1 outright vs any full game |
| D | Golden Boot Manager — pick formation/tactics, watch 11v11 sim | 2 | 3 | 2 | 3 | 5 | Mostly UI panels, not a playable game on the pitch; screenshots read as menus, C1 fails |
| E | Neon Rocket Soccer — boost cars/ball, arcade power-ups | 4 | 3 | 5 | 3 | 5 | Spectacle is high but it reads as Rocket-League clone, not soccer; ball-at-speed and kits less readable; originality weaker than A |
| F | Beach Volley Soccer — 2v2 beach, headers only, no keeper | 3 | 2 | 3 | 4 | 5 | Thin depth (headers only), no real passing/pressing game; C2 weak |

PICK: A — VOLTA ARENA. Original names (Volta Reds vs Azure FC), original canvas art, no commercial copy. Win condition: outscore Azure FC in 3 minutes → FULL-TIME result screen with stats + restart.
