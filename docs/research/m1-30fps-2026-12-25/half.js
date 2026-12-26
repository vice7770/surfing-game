// For moments.mjs --script=...: from here on the pictures are half as wide and half as high, so what a part still costs is not its pixels.
if (!H.halved) { H.halved = true; R.setPixelRatio(R.getPixelRatio() * 0.5); }
const gl = R.getContext(); return { size: `${gl.drawingBufferWidth} x ${gl.drawingBufferHeight}` };
