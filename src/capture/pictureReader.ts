import type { Size } from './rideFilm';

/*
 * The game's picture out of the graphics card, without holding up the sea. The waves are worked out on the same card, and whatever takes the game's canvas as a whole
 * right after a picture (drawing it onto another canvas, a VideoFrame of it, its stream) makes them wait: a third of their steps came late, and the game then gives up
 * size to keep pace. Here the picture is copied and turned into film colours (NV12) inside the game's own context, where that costs next to nothing, and it is read a
 * moment later, when it is finished. The numbers are in docs/magazine-menus/README.md.
 *
 * The context is three.js's. Everything changed here is put back, so three.js finds it as it left it.
 */

/** So long after a picture it is read, ms: by then the card has drawn it, and nobody waits. */
const SETTLED = 8;
/** Pictures under way at once. When the card is so late that all are, a picture is left out of the film. */
const UNDER_WAY = 4;
/** The last pictures are waited for this long at the end, ms. */
const PATIENCE = 400;

const CORNERS = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;

/**
 * The film's bytes as the encoder wants them, four to a dot of the target: the light of every dot, and under it the two colours in turn, at half the size (BT.709, the
 * usual range of a film). The first row is the top of the picture.
 */
const COLOURS = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D game, strip;
uniform vec2 film;
uniform vec4 place, note;
out vec4 bytes;
vec3 at(vec2 dot) {
  vec2 g = (dot - place.xy) / place.zw, n = (dot - note.xy) / max(note.zw, vec2(1.));
  if (note.z > 0. && all(greaterThanEqual(n, vec2(0.))) && all(lessThan(n, vec2(1.)))) return textureLod(strip, n, 0.).rgb;
  if (any(lessThan(g, vec2(0.))) || any(greaterThan(g, vec2(1.)))) return vec3(0.);
  return textureLod(game, vec2(g.x, 1. - g.y), 0.).rgb;
}
float light(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec2 colours(vec2 dot) { vec3 c = at(dot); return vec2((c.b - light(c)) / 1.8556, (c.r - light(c)) / 1.5748); }
void main() {
  vec2 p = floor(gl_FragCoord.xy);
  if (p.y < film.y) {
    vec2 first = vec2(p.x * 4., p.y) + .5;
    bytes = (16. + 219. * vec4(light(at(first)), light(at(first + vec2(1., 0.))), light(at(first + vec2(2., 0.))), light(at(first + vec2(3., 0.))))) / 255.;
  } else {
    vec2 first = vec2(p.x * 4., (p.y - film.y) * 2.) + 1.;
    bytes = (128. + 224. * vec4(colours(first), colours(first + vec2(2., 0.)))) / 255.;
  }
}`;

/** A small picture laid over the film, and where its upper left corner stands. */
export interface Note { picture: HTMLCanvasElement; x: number; y: number }
export type Place = readonly [x: number, y: number, width: number, height: number];
interface Target { texture: WebGLTexture; frame: WebGLFramebuffer }
interface Load { buffer: WebGLBuffer; at: number; sync?: WebGLSync }

export class PictureReader {
  private readonly program: WebGLProgram;
  private readonly corners: WebGLVertexArrayObject;
  private readonly strip: WebGLTexture;
  private readonly small: Target;
  private whole?: Target & { width: number; height: number };
  private noted?: HTMLCanvasElement;
  private readonly free: Load[];
  private readonly sent: Load[] = [];
  /** Pictures drawn that nobody has asked the card for yet. */
  private due = 0;
  private readonly bytes: Uint8Array<ArrayBuffer>;
  private over = false;

  /** `size`: the film's, its width a multiple of four and its height of two. `taken` gets each picture's bytes (only for the length of the call) and when it was drawn. */
  constructor(private readonly gl: WebGL2RenderingContext, private readonly size: Size, private readonly taken: (bytes: Uint8Array<ArrayBuffer>, at: number) => void) {
    const [width, height] = size, { drawingBufferWidth, drawingBufferHeight } = gl;
    while (gl.getError() && !gl.isContextLost()) { /* Not ours. */ }
    const back = this.keep();
    this.bytes = new Uint8Array(width * height * 1.5);
    this.program = this.make();
    this.corners = gl.createVertexArray();
    this.strip = this.texture();
    this.small = this.target(gl.RGBA8, width / 4, height * 1.5);
    this.free = Array.from({ length: UNDER_WAY }, () => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, this.bytes.length, gl.STREAM_READ);
      return { buffer, at: 0 };
    });
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    // Once for trial: a card that won't have it says so now, not in the middle of the film.
    this.copy([drawingBufferWidth, drawingBufferHeight]);
    const linked = gl.getProgramParameter(this.program, gl.LINK_STATUS) as boolean, error = gl.getError();
    back();
    if (linked && !error) return;
    const why = linked ? `error ${error}` : gl.getProgramInfoLog(this.program);
    this.end();
    throw new Error(`The game’s picture can’t be read: ${why}`);
  }

  /** The game has just drawn a picture `drawn` large, and it still stands in the context's own buffer; in the film it stands at `place`. */
  picture(at: number, drawn: Size, place: Place, note?: Note): void {
    // The game still draws once or twice before it hears that its card is gone, and a lost context answers nothing.
    if (this.gl.isContextLost()) return;
    const { gl } = this, back = this.keep(), four = (name: string, values: Place) => gl.uniform4f(gl.getUniformLocation(this.program, name), ...values);
    this.copy(drawn);
    for (const flag of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(flag);
    gl.colorMask(true, true, true, true);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.small.frame);
    gl.viewport(0, 0, this.size[0] / 4, this.size[1] * 1.5);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.corners);
    four('place', place);
    four('note', note ? [note.x, note.y, note.picture.width, note.picture.height] : [0, 0, 0, 0]);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.strip);
    if (note && note.picture !== this.noted) this.load(this.noted = note.picture);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.whole!.texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    back();
    this.due += 1;
    setTimeout(() => this.read(at), SETTLED);
  }

  /** The last pictures are still on their way when the player stops: they belong into the film. */
  async rest(): Promise<void> {
    const until = performance.now() + PATIENCE;
    while ((this.due || this.sent.length) && !this.gl.isContextLost() && performance.now() < until) {
      this.collect();
      await new Promise((done) => setTimeout(done, 4));
    }
  }

  end(): void {
    if (this.over) return;
    this.over = true;
    const { gl } = this;
    gl.deleteProgram(this.program);
    gl.deleteVertexArray(this.corners);
    gl.deleteTexture(this.strip);
    for (const target of [this.small, this.whole]) if (target) this.drop(target);
    for (const { buffer, sync } of [...this.free, ...this.sent]) {
      gl.deleteBuffer(buffer);
      if (sync) gl.deleteSync(sync);
    }
  }

  /** The canvas's own picture into a texture that can be read from; it stays bound as the frame drawn into. */
  private copy([width, height]: Size): void {
    const { gl } = this;
    if (this.whole?.width !== width || this.whole.height !== height) {
      if (this.whole) this.drop(this.whole);
      // It has to have the canvas's own kind of dots.
      this.whole = { ...this.target(gl.getContextAttributes()?.alpha === false ? gl.RGB8 : gl.RGBA8, width, height), width, height };
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.whole.frame);
    gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  }

  /** Asks for the bytes, and takes up those that have come meanwhile: nothing here waits for the card. */
  private read(at: number): void {
    this.due -= 1;
    if (this.over || this.gl.isContextLost()) return;
    this.collect();
    const { gl } = this, load = this.free.shift();
    if (!load) return;
    const was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.small.frame);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, load.buffer);
    gl.readPixels(0, 0, this.size[0] / 4, this.size[1] * 1.5, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was);
    this.sent.push(Object.assign(load, { at, sync: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) ?? undefined }));
    gl.flush();
  }

  private collect(): void {
    const { gl, sent } = this;
    while (sent[0]?.sync && gl.getSyncParameter(sent[0].sync, gl.SYNC_STATUS) === gl.SIGNALED) {
      const load = sent.shift()!;
      gl.deleteSync(load.sync!);
      load.sync = undefined;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, load.buffer);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.bytes);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      this.free.push(load);
      this.taken(this.bytes, load.at);
    }
  }

  private make(): WebGLProgram {
    const { gl } = this, program = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, COLOURS]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, 'film'), ...this.size);
    gl.uniform1i(gl.getUniformLocation(program, 'game'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'strip'), 1);
    return program;
  }

  private texture(): WebGLTexture {
    const { gl } = this, texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
    return texture;
  }

  private target(kind: number, width: number, height: number): Target {
    const { gl } = this, texture = this.texture(), frame = gl.createFramebuffer();
    gl.texStorage2D(gl.TEXTURE_2D, 1, kind, width, height);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, frame };
  }

  private drop({ texture, frame }: Target): void {
    this.gl.deleteFramebuffer(frame);
    this.gl.deleteTexture(texture);
  }

  /** A note's picture into the texture bound now, whatever three.js wants of the pictures it loads itself. */
  private load(picture: HTMLCanvasElement): void {
    const { gl } = this, wants = [gl.UNPACK_FLIP_Y_WEBGL, gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL], were = wants.map((want) => gl.getParameter(want) as boolean);
    for (const want of wants) gl.pixelStorei(want, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    wants.forEach((want, i) => gl.pixelStorei(want, were[i]));
  }

  /** What three.js has set of all that is changed here; the function given puts it back. */
  private keep(): () => void {
    const { gl } = this, get = (name: number) => gl.getParameter(name);
    const flags = [gl.SCISSOR_TEST, gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE].map((flag) => [flag, gl.isEnabled(flag)] as const);
    const draw = get(gl.DRAW_FRAMEBUFFER_BINDING), read = get(gl.READ_FRAMEBUFFER_BINDING), program = get(gl.CURRENT_PROGRAM), corners = get(gl.VERTEX_ARRAY_BINDING);
    const [x, y, width, height] = get(gl.VIEWPORT) as Int32Array, mask = get(gl.COLOR_WRITEMASK) as [boolean, boolean, boolean, boolean], unit = get(gl.ACTIVE_TEXTURE);
    const textures = [gl.TEXTURE1, gl.TEXTURE0].map((one) => { gl.activeTexture(one); return [one, get(gl.TEXTURE_BINDING_2D)] as const; });
    return () => {
      for (const [flag, on] of flags) if (on) gl.enable(flag); else gl.disable(flag);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, draw);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, read);
      gl.useProgram(program);
      gl.bindVertexArray(corners);
      gl.viewport(x, y, width, height);
      gl.colorMask(...mask);
      for (const [one, texture] of textures) { gl.activeTexture(one); gl.bindTexture(gl.TEXTURE_2D, texture); }
      gl.activeTexture(unit);
    };
  }
}
