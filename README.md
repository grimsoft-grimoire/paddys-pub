# Paddy’s Pub

A first-person browser walkthrough of the Paddy’s Pub television set from *It’s Always Sunny in Philadelphia*.

## Install and run

Install Node.js and npm. The documented setup uses Node.js 22.18.0 and npm 10.9.3 on Windows.

From the project directory:

```sh
npm ci
node serve.mjs
```

Open [the walkthrough](http://127.0.0.1:8766/) in your browser and keep the server running. On Windows you can also start the server by double-clicking [Start-Paddys-Pub.cmd](Start-Paddys-Pub.cmd) after installing dependencies. Open [the standalone HTML](Paddys-Pub.html) in a browser for offline walking. **Compare with FX** uses the local server and streams the original tour from YouTube.

Use **WASD** to move, drag or use the arrow keys to look, and scroll to change the field of view. Press **R** to reset or **H** to hide the controls.

## Verify

Run these from the project directory with the server running:

```sh
node check-walk.mjs
node verify.mjs
```

The first command checks movement and collisions. The second checks that the server delivers the saved walkthrough versions and returns 404 for unsupported paths.
