// For long-watch.mjs --stand --page=near-ride.js: first the surfer lies in the line-up and the camera stands 3 m from them (NEAR seconds), then the game's own camera and a standing surfer on waves.
// What was shown when stands in window.__led: [page clock, part (0 near, 1 the game's camera), the surfer's phase, metres from the camera to the board, sea second], four times a second.
const NEAR = window.__nearSeconds ?? 30, K = window.__weak, mode = window.breaklineDiagnostics.mode, view = mode.camera, cam = view.camera, own = view.update, led = (window.__led = []);
const began = performance.now(), kept = cam.position.clone(), turned = cam.quaternion.clone();
let near = true, first = true;
K.standing = false;
const board = () => { const p = view.__board; return p ? Math.hypot(cam.position.x - p.x, cam.position.y - p.y, cam.position.z - p.z) : null; };
view.update = function (scene, focus, dt, follow) {
  // The game's own camera goes on from where it stood itself.
  if (!first) { cam.position.copy(kept); cam.quaternion.copy(turned); }
  own.call(this, scene, focus, dt, follow);
  first = false; kept.copy(cam.position); turned.copy(cam.quaternion);
  if (follow) view.__board = follow.position;
  if (!near || !follow) return;
  const p = follow.position, ahead = [Math.sin(follow.heading), Math.cos(follow.heading)], x = p.x + 2.6 * ahead[1] + 0.8 * ahead[0], z = p.z - 2.6 * ahead[0] + 0.8 * ahead[1];
  cam.position.set(x, Math.max(p.y + 1.2, scene.heightAt(x, z) + 0.3), z); cam.lookAt(p.x, p.y + 0.15, p.z); cam.updateMatrixWorld();
};
const note = () => { const s = mode.host.snapshot.status; led.push([Math.round(performance.now()), near ? 0 : 1, s.ride?.phase ?? 'none', board() === null ? null : +board().toFixed(2), +s.seaTime.toFixed(2)]); };
const timer = setInterval(() => { if (near && performance.now() - began > NEAR * 1000) { near = false; first = true; cam.position.copy(kept); K.standing = true; } note(); }, 250);
note(); void timer;
return { near: NEAR, view: view.view };
