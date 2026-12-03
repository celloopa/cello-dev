// Run separately from the build: node scripts/now-fresh.mjs.
import { latestNowLog } from '../src/data/now-log.ts';
const newest = latestNowLog[0];
if (!newest) {
  console.error('No now log entries.');
  process.exitCode = 1;
} else {
  const days = Math.floor((Date.now() - Date.parse(`${newest.date}T00:00:00Z`)) / 86_400_000);
  console.log(`${days} days since the newest now entry (${newest.date}).`);
  if (days > 21) process.exitCode = 1;
}
