window.hold = async () => { for (let n = 0; n < 900 && !window.movieHold; n += 1) await new Promise((d) => setTimeout(d, 100)); return window.movieHold; };
window.cams = (h) => {
  const at = h.hooks.mode.camera.camera, C = at.constructor, r = h.hooks.mode, p = at.position, out = { play: at };
  return out;
};
window.put = async (name, q = 0.93, type = 'image/jpeg') => { const c = window.movieHold.hooks.canvas, b = await new Promise((r) => c.toBlob(r, type, q)); await fetch(`${new URLSearchParams(location.search).get('receiver')}/upload?name=${name}.${type === "image/png" ? "png" : "jpg"}`, { method: 'POST', body: b }); return b.size; };
window.look = async (name, { time = 'midday', light = true, camera, type, q } = {}) => {
  const h = await window.hold(), H = h.hooks;
  await H.setBigWaveLight(light); await H.setTimeOfDay(time);
  for (let n = 0; n < 3; n += 1) { H.renderView(camera ?? h.camera); await new Promise((d) => setTimeout(d, 30)); }
  H.renderView(camera ?? h.camera);
  await window.put(name, q, type);
  return `${name} ${H.canvas.width}x${H.canvas.height}`;
};
// Cameras round the surfer: from = [metres toward +x, up, metres toward the beach], to = the same, fov.
window.shot = (from, to = [0, 0.6, 0], fov = 45) => { const m = movieHold.hooks.mode, at = m.surfer.group.position, C = m.camera.camera.constructor, c = window.free ??= new C(fov, 16 / 9, 0.1, 6000); c.fov = fov; c.aspect = movieHold.hooks.canvas.width / movieHold.hooks.canvas.height; c.updateProjectionMatrix(); c.position.set(at.x + from[0], from[1], at.z + from[2]); c.lookAt(at.x + to[0], at.y + to[1], at.z + to[2]); c.updateMatrixWorld(); return c; };
window.next = async () => { const was = movieHold.step; movieHold.go(); for (let n = 0; n < 900 && (!window.movieHold || movieHold.step === was); n += 1) await new Promise((d) => setTimeout(d, 100)); return movieHold.step; };
return 'ready';
