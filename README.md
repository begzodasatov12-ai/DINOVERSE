# DINOVERSE — Living Planet (Prototype 0.1)

A first playable 3D Telegram Mini App prototype built with React, TypeScript, Three.js and React Three Fiber.

## Features
- Procedural 3D island with jungle, lagoon and futuristic landmarks.
- Four clickable dinosaur prototypes.
- Virtual joystick and tap-to-move.
- Third-person orbit camera.
- Telegram WebApp initialization.
- Responsive panels for Lab, Arena, Robots, Chat, Map, Friends and Inventory.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Telegram Mini App
Deploy the built `dist/` folder to an HTTPS host, then configure that URL in BotFather.

Telegram identity must be validated server-side in production.

## Prototype limitations
Dinosaur meshes are placeholder geometry, not final AAA assets. Persistent accounts, real-time multiplayer, AI memory, lab crafting, PVP combat and marketplace are not connected yet. Validate currency, inventory, battle outcomes and Telegram initData on the server.
