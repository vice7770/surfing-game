import base from './vite.config';
import { defineConfig, mergeConfig } from 'vite';
/** Scratch: the dev server without page reloads, so an edit never stops a run. */
export default defineConfig((env) => mergeConfig((base as (e: typeof env) => object)(env), { server: { hmr: false } }));
