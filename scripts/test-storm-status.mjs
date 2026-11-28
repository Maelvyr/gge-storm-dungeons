import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { stormDelayMs, stormIncompleteMessage } = require('../apps/collector/dist/storm-status.js');

const fail = (message) => {
  console.error(`FAIL: ${message}`);
  process.exit(1);
};
if (stormIncompleteMessage({ complete: true, failedTiles: 0, saturatedTiles: 0 }) !== null) fail('complete scan must not fail');
const message = stormIncompleteMessage({ complete: false, failedTiles: 17, saturatedTiles: 2 });
if (!message || !message.includes('17') || !message.includes('2')) fail('partial scan must report failed/saturated tiles');
if (stormDelayMs(250, 1000, () => 0) !== 250) fail('delay minimum');
if (stormDelayMs(250, 1000, () => 1) !== 1000) fail('delay maximum');
if (stormDelayMs(250, 1000, () => 0.5) !== 625) fail('delay midpoint');
if (stormDelayMs(1000, 250, () => 0) !== 250) fail('delay reversed bounds');
console.log('PASS: storm partial status and pacing bounds');
