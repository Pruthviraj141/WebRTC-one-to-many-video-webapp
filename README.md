# One-to-Many WebRTC Video Streaming

A simple web app that relays a single broadcaster's camera stream to multiple viewers using WebRTC, Node.js and Express.

## Run locally

```bash
npm install
node server.js
```

1. Open `http://localhost:9000/broadcaster.html` in a browser and grant camera access.
2. Open `http://localhost:9000/consumer.html` in a second browser tab after the broadcaster starts.

The Express server exchanges SDP offers and answers and uses `wrtc` to relay the broadcaster's tracks to consumers. This prototype keeps one active broadcaster stream in memory.

## Files

- `server.js`: HTTP signaling routes and WebRTC relay.
- `public/broadcaster.html` and `public/broadcaster.js`: camera broadcasting page.
- `public/consumer.html` and `public/consumer.js`: viewer page.

Localhost is suitable for testing. A public deployment would need secure HTTPS, TURN infrastructure for restricted networks, authentication and stream lifecycle management.
