/** What a browser may write, the one that plays nearly everywhere first. */
export const VIDEO_TYPES = ['video/mp4;codecs=avc1.64002A,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];

/** The kind of file this browser writes; undefined where it can't record the game at all. The menus ask before the recorder itself (`rideFilm.ts`) is fetched. */
export function videoType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof HTMLCanvasElement.prototype.captureStream !== 'function') return undefined;
  return VIDEO_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
}
