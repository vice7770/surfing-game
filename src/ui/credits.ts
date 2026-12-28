import { skies } from '../../public/assets/skies/skies.json';
import { songs } from '../../public/music/songs.json';
import { t, type StringKey } from './strings';

interface Credit {
  title: string;
  maker: string;
  licence: string;
  licenceUrl: string;
  page: string;
  files: string[];
}

const cc0 = { licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' };
const mit = { licence: 'MIT', licenceUrl: 'https://opensource.org/license/mit' };
const ofl = { licence: 'OFL 1.1', licenceUrl: 'https://openfontlicense.org/' };

export const credits: { heading: string; note?: string; entries: Credit[] }[] = [
  { heading: t('settings.music'), note: t('credits.changed'), entries: songs.map(({ title, maker, licence, page, file }) => ({
    title, maker, licence, page, files: [`public/music/${file}`],
    licenceUrl: licence === 'CC BY 4.0' ? 'https://creativecommons.org/licenses/by/4.0/' : '',
  })) },
  { heading: t('credits.type'), entries: [
    { title: 'Barlow Condensed', maker: 'The Barlow Project Authors', ...ofl, page: 'https://github.com/jpt/barlow',
      files: ['src/ui/magazine/fonts/barlow-condensed-{700.woff2,OFL.txt}'] },
    { title: 'Source Serif 4', maker: 'The Source Serif 4 Project Authors', ...ofl, page: 'https://github.com/adobe-fonts/source-serif',
      files: ['src/ui/magazine/fonts/source-serif-4-{400.woff2,400-italic.woff2,OFL.txt}'] },
  ] },
  { heading: t('credits.skies'), entries: skies.map(sky => ({
    title: t(`cond.time.${sky.timeOfDay}` as StringKey), maker: sky.author, ...cc0, page: sky.source,
    files: [`public/assets/${sky.hdr}`, `public/assets/${sky.background}`],
  })) },
  { heading: t('credits.surfers'), entries: [
    { title: t('credits.models'), maker: 'MakeHuman team', ...cc0, page: 'https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html',
      files: ['public/assets/surfers/surfer[1-5].glb'] },
    { title: 'Human Base Meshes 1.4.1', maker: 'Blender Studio', ...cc0, page: 'https://studio.blender.org/characters/',
      files: ['public/assets/surfers/new/surfer[1-5].glb'] },
    { title: 'Bi Stretch', maker: 'Poly Haven', ...cc0, page: 'https://polyhaven.com/a/bi_stretch',
      files: ['src/scene/character/stretch-fabric.webp'] },
  ] },
  { heading: t('credits.beach'), entries: [
    { title: 'Weathered Brown Planks', maker: 'Poly Haven', ...cc0, page: 'https://polyhaven.com/a/weathered_brown_planks',
      files: ['public/assets/medao/wood-[12]k{,-normal}.jpg'] },
    { title: 'Coast Sand 01', maker: 'Poly Haven', ...cc0, page: 'https://polyhaven.com/a/coast_sand_01',
      files: ['public/assets/medao/sand-[12]k{,-normal}.jpg'] },
    { title: 'Sand 03', maker: 'Poly Haven', ...cc0, page: 'https://polyhaven.com/a/sand_03',
      files: ['src/scene/water/textures/canyon-sand-detail.webp'] },
    { title: 'Ground 061', maker: 'ambientCG', ...cc0, page: 'https://ambientcg.com/view?id=Ground061',
      files: ['src/scene/water/textures/canyon-sand-detail.webp'] },
  ] },
  { heading: t('credits.sounds'), entries: [
    { title: t('credits.effects'), maker: 'ElevenLabs Sound Effects', licence: t('credits.terms'), licenceUrl: 'https://elevenlabs.io/terms-of-use',
      page: 'https://elevenlabs.io/sound-effects', files: ['public/assets/audio/{roar,distant,bubbles,lipJet,lipRoller,paddle,plunge}-[12].m4a'] },
  ] },
  { heading: t('credits.code'), entries: [
    { title: 'three.js', maker: 'three.js authors', ...mit, page: 'https://github.com/mrdoob/three.js', files: ['node_modules/three/LICENSE'] },
    { title: 'meshoptimizer', maker: 'Arseny Kapoulkine', ...mit, page: 'https://github.com/zeux/meshoptimizer', files: ['node_modules/meshoptimizer/LICENSE.md'] },
    { title: 'mp4-muxer', maker: 'Vanilagy', ...mit, page: 'https://github.com/Vanilagy/mp4-muxer', files: ['node_modules/mp4-muxer/LICENSE'] },
    { title: t('credits.decoder'), maker: 'Sam Lantinga, Valve', licence: 'zlib', licenceUrl: 'https://opensource.org/license/zlib',
      page: 'https://github.com/libsdl-org/SDL', files: ['src/game/steam/tritonProtocol.ts'] },
  ] },
];
