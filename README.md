Couch 2048 - Multiplayer
==========

[*Couch 2048*][0] is a physics-based puzzle, loosely related to the original [*2048*][1] game. Now with multiplayer support!

## Multiplayer Features

- **Real-time Online Play**: Support 2-8 players in real-time battles
- **Two Game Modes**: 
  - Timed Mode: Compete for highest score in 3 minutes
  - Classic Mode: Be the first to reach target score (default 2048)
- **Room Management**: Create/join rooms, set passwords, spectator mode, and reconnection
- **Real-time Sync**: All players' game screens are synchronized in real-time
- **Advanced Scoring System**: 
  - Base score: merge value × 10
  - Combo bonus: consecutive merges × 1.5x
  - Time bonus: last 30 seconds of timed mode × 2x
  - Collaboration bonus: all players get extra points when someone reaches 2048

## Technology Stack

- **Client**: TypeScript, HTML5 Canvas, WebSocket
- **Server**: Go, WebSocket
- **Build**: TypeScript Compiler, npm

## Installation

1. Install Node.js and npm
2. Install TypeScript: `npm install -g typescript`
3. Install Go (version 1.15 or higher)
4. Install dependencies: `npm install`

## Running the Game

### Development Mode

1. Start the TypeScript compiler in watch mode: `npm run dev`
2. In a separate terminal, start the Go server: `npm run server`
3. Open a web browser and navigate to `http://localhost:8080`

### Production Build

1. Build the project: `npm run build`
2. Start the server: `npm run server`
3. Open a web browser and navigate to `http://localhost:8080`

## Original Game Information

Written by [Mark Vasilkov][2] for js13kGames–2016.

## Compatibility

Any modern browser should work. <sub>Even MS Edge. Especially MS Edge.</sub>

The game is CPU-intensive, which is why there is the *High Quality* toggle on the title screen.

Any modern browser should work. <sub>Even MS Edge. Especially MS Edge.</sub>

The game is CPU-intensive, which is why there is the *High Quality* toggle on the title screen.

## Kudos

Many thanks to [Marcus Geelnard][3] for the music! Both the [Sonant JS synthesizer][4] and the song were authored by this amazingly talented person.

The Verlet physics engine is heavily inspired by the work of [Gerard Ferrandez][5].

Sound FX code is based on the [blog post][6] by Jack Rugile.

I'm also extremely grateful to Natalia Vasilkov, Michael Reyfman and Amnon Grossman for beta-testing and support.

[0]: http://mvasilkov.ovh/glitch2016/
[1]: https://gabrielecirulli.github.io/2048/
[2]: https://github.com/mvasilkov
[3]: https://twitter.com/m_bitsnbites
[4]: https://gitorious.org/js-sonant/js-sonant
[5]: https://twitter.com/ge1doot
[6]: http://codepen.io/jackrugile/post/arcade-audio-for-js13k-games
