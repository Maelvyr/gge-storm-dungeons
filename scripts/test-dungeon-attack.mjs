import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { detectDungeonAttack } = require('../apps/collector/dist/dungeon-attack.js');

const fail = (message) => {
  console.error(`FAIL: ${message}`);
  process.exit(1);
};
const base = { last_attacker_id: 10, global_available_at: '2026-11-28T12:00:00.000Z' };
if (detectDungeonAttack(base, { attacker_id: null, global_available_at: '2026-11-28T12:00:00.000Z' })) fail('no attacker must not count');
if (!detectDungeonAttack({ ...base, last_attacker_id: null }, { attacker_id: 10, global_available_at: base.global_available_at })) fail('first attacker must count');
if (!detectDungeonAttack(base, { attacker_id: 11, global_available_at: '2026-11-28T12:00:00.000Z' })) fail('attacker change must count');
if (!detectDungeonAttack(base, { attacker_id: 10, global_available_at: '2026-11-28T13:00:00.000Z' })) fail('cooldown reset must count');
if (detectDungeonAttack(base, { attacker_id: 10, global_available_at: '2026-11-28T11:00:00.000Z' })) fail('natural cooldown decrease must not count');
console.log('PASS: dungeon attack detection');
