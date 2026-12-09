/**
 * 3.9m: the stability report's ride (`scripts/stability-ride.ts`, imported unchanged) with the board-volume knobs read from
 * `KNOBS` first (`knobs-env.ts`). Build it and pass it to the report with `--ride-bundle`:
 *
 *   rolldown docs/research/stability/board-volume/tools/stability-ride-knobs.ts -o <scratch>/39m/rep/stability-ride.mjs --format esm --platform node
 *   KNOBS=boardVolume=32 node <scratch>/39m/rep/stability-report.mjs --ride-bundle <scratch>/39m/rep/stability-ride.mjs ...
 */
import './knobs-env';
import '../../../../../scripts/stability-ride';
