// moments.mjs for pictures only (`--rounds=0 --shots=<folder>`): it needs the browser for itself, but no quiet machine, so by this name the tests of others go on beside it (quiet.mjs).
if (!process.argv.includes('--rounds=0')) throw new Error('shots.mjs takes pictures, no times: --rounds=0');
await import('./moments.mjs');
