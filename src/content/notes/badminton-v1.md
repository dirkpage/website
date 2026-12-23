---
title: Badminton V1
pitch: A one-life arcade badminton match against the computer, built in four days as my first game.
status: Shipped
dates: January 2023
platform: Browser (desktop, keyboard and mouse)
link: /badminton/
tags: TypeScript, React, SVG, Game AI, State machines, Easing curves
---

## Inspiration

I play badminton and love it, so I wanted a game where you actually get to play it. It was my first game, and I built it to prove I could take what I knew and ship a complete game in pure React, with its own physics, from start to finish.

## End goal

A working product end to end, with a clear finish line: first to 11 points (win by 2), then reset and go again. It didn't have to be perfect. It had to be done.

## Techniques

- **Game state machine.** A match moves through four states (service, rally, dead ball and game over), and each state decides what can happen next: who can swing, when the score updates and when the next serve starts.
- **Pseudo-3D height (2.5D) with easing curves.** The court is flat and top-down, so the shuttle's height is shown by scaling its sprite along a cubic Bézier easing curve, to about 3.4 times its size at the top of the arc. A second easing curve makes shots leave the racket fast and slow toward landing, approximating a shuttle's drag.
- **State-driven sprite swapping.** My first animation work, and the part I'm proudest of. I started with a single shuttle SVG and hand-edited it into the other viewing angles (five views in all), then had the game pick a view from how far along its flight the shuttle is, so the view follows the height arc instead of a timer. Drawing those angles by hand was the hardest part of the build.
- **Normalised movement vectors.** Every moving object steps a fixed distance along its heading, split into x and y with cosine and sine, so speed is the same in every direction.
- **Artificial stupidity.** The computer knows where every shot will land, so I injected human error: it lets 10% of shots near the line go, swings at 10% of shots going out, misses 5% of swings and serves short 5% of the time.

## Design decisions and tradeoffs

- **Tuned error over simulated judgement.** Perfect knowledge plus tuned mistakes was simpler to build and easier to balance than an opponent that reads the shuttle's flight. The cost is an opponent that never anticipates, only reacts.
- **Making real tactics the dominant strategy.** I tuned the opponent's speed and reach so the way to win is the core of singles: make your opponent cover long distances with very little time. The player's hitbox is twice the opponent's, a deliberate leniency that offsets its perfect read.
- **Size as a telegraph.** Nobody can hit the shuttle while it is above a set size, so the visual cue for height is also the rule for timing: a high clear has to come down before it can be returned.
- **Twin-stick-style controls.** WASD moves, the mouse aims and swings, so you play with both hands at once: one gets you to the shuttle, the other places the shot. Rallies come in bursts, like HIIT for both sides of your brain. Every shot is a single clear to the crosshair, which kept the scope to four days at the cost of smashes, drops and touch.

## Playtesting

- **Difficulty tuning by feel.** Through my own play, opponent speed went 8, 9, 20, then 15, and its reaction time 100, 200, then back to 100 ms, until the match was hard but winnable with concentration.
- **Fixed what play exposed.** Shots travelled faster at some angles than others, the one bug that surprised me (the fix was normalising the movement vectors). Shots could also land exactly on the net, and the shuttle could be hit from across it.
- **External playtest.** It was the only thing on dirkpage.dev, and I sent it to friends. All but maybe one lost, which was the challenge I wanted for a one-life arcade match.

## What I learned

- **My model of winning was naive.** Moving the opponent wins at a casual level, but strong players anticipate and absorb passive play. A smarter opponent would read the player's patterns, not just chase the shuttle. But the simple AI suits the mechanics: with only one kind of shot, both sides are limited in what they can do, and an opponent that anticipates would be too smart for an already difficult game.
- **Draft, confirm or cut: one loop, one rulebook.** Every moving object ran on its own timer, and the in/out rules were written out more than once. Next time I'd use one fixed-timestep game loop and keep the rules in one place.

## Future work

The game continues in Badminton V2: rigged characters, swings driven by tracked poses and a round of quality-of-life fixes. It has its own notes.
