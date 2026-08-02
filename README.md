<div align="center">

![I/O Physics Countdown demo](screenshots/demo.gif)

</div>

# I/O Physics Countdown

A physics sandbox where the countdown to Google I/O falls apart — literally. Characters drop through slanted shelves, bounce off color-coded pegs, and trigger pentatonic synth notes on every collision. Record the chaos as a GIF.

![Physics in action](screenshots/mid-flight.png)

## Quick Start

```bash
git clone https://github.com/andrewvoirol/io-physics-countdown.git
cd io-physics-countdown
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), click **Initialize Physics Engine**, and watch it play.

## How It Works

Click the start button → the countdown message (e.g., "Google I/O is in 3d 7h 42m") splits into individual characters → each character spawns as a rigid body at the top of a Matter.js world → they tumble through angled shelves and bounce off springy pegs → every collision triggers a note on a pentatonic scale via Tone.js.

The countdown is frozen at a demo offset (~3 days out) so the sandbox always has interesting text to drop.

Hit **RECORD** to capture a 3-second burst as a GIF. Toggle audio between Xylophone mode and Muted in the footer.

![Start screen](screenshots/initial-state.png)

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 |
| UI | React 19, TypeScript |
| Physics | Matter.js |
| Audio | Tone.js (pentatonic synth) |
| Animation | Framer Motion |
| Styling | Tailwind CSS v4 |
| Recording | gifshot |
