import { buttonLabel } from '../game/Bindings';

// Front and rear of the two-stick Steam Controller. Use the same button
// indices as tritonPad, with right on the viewer's left in the rear view.
const outline = 'M80 9 Q150 6 220 9 C257 10 270 24 281 67 C291 105 299 159 293 187 C289 205 270 212 252 211 C231 211 239 168 211 168 H89 C61 168 69 211 48 211 C30 212 11 205 7 187 C1 159 9 105 19 67 C30 24 43 10 80 9Z';

const shell = (controls: string) => `<svg viewBox="0 0 300 220" aria-hidden="true">
  <path fill="#102d33" transform="translate(0 5)" d="${outline}"/>
  <path fill="#285158" stroke="#14383d" stroke-width="1.5" d="${outline}"/>
  ${controls}
</svg>`;

function button(index: number, x: number, y: number, w = 23, h = 23) {
  const legend = buttonLabel(index, 'steam');
  return `<g data-button="${index}" transform="translate(${x} ${y})">
    <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}"/>
    <text font-size="${legend.length > 3 ? 12 : 15}">${legend}</text>
  </g>`;
}

function stick(index: number, x: number) {
  return `<circle cx="${x}" cy="68" r="23" fill="#112e34" stroke="#66878a" stroke-width="2"/>
    ${button(index, x, 68, 37, 37)}`;
}

const dpad = [12, 15, 13, 14].map((index, i) => `<g data-button="${index}" transform="translate(58 49) rotate(${90 * i})">
  <path d="M-9 -9V-23Q-9 -26 -6 -26H6Q9 -26 9 -23V-9L0 0Z"/>
  <path fill="currentColor" d="M-5 -14L0 -21L5 -14Z"/>
</g>`).join('');

const trackpad = (x: number, angle: number) => `<rect x="${x - 31}" y="96" width="62" height="62" rx="10"
  fill="#1e4147" stroke="#608085" stroke-width="1.5" transform="rotate(${angle} ${x} 127)"/>`;

export const STEAM_FRONT = shell(`
  <path fill="#315c62" stroke="#5d8082" d="M49 211Q32 209 39 151T66 82H234Q254 86 261 151T251 211Q239 209 234 188Q229 168 211 168H89Q71 168 66 188Q61 209 49 211Z"/>
  ${dpad}
  ${button(8, 104, 27, 39, 20)}${button(9, 196, 27, 39, 20)}
  <circle cx="150" cy="25" r="2" fill="#a7e3d3"/>
  ${button(16, 150, 49, 42, 23)}
  ${stick(10, 109)}${stick(11, 191)}
  ${button(3, 242, 26)}${button(1, 265, 49)}${button(0, 242, 72)}${button(2, 219, 49)}
  ${trackpad(88, 10)}${trackpad(212, -10)}${button(21, 150, 127, 30, 18)}
`);

export const STEAM_REAR = shell(`
  <path fill="#1e4147" stroke="#608085" d="M47 54Q150 32 253 54Q203 66 212 168H88Q97 66 47 54Z"/>
  <rect x="139" y="12" width="22" height="5" rx="2.5" fill="#102d33"/>
  <rect x="118" y="21" width="64" height="18" rx="9" fill="#18383e" stroke="#577479"/>
  <path stroke="#b3a078" stroke-width="4" stroke-dasharray="3 4" d="M138 30H165"/>
  ${button(5, 70, 24, 54, 22)}${button(4, 230, 24, 54, 22)}
  ${button(7, 62, 52, 62, 26)}${button(6, 238, 52, 62, 26)}
  ${button(18, 68, 103, 37, 34)}${button(17, 232, 103, 37, 34)}
  ${button(20, 57, 148, 34, 34)}${button(19, 243, 148, 34, 34)}
`);
