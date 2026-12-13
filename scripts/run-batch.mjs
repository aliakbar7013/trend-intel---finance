import { fetchFinancialTopics } from './fetch-topics.mjs';
import { generatePostFromTopic } from './generate-post.mjs';

function resolveDailyTarget() {
  const raw = (process.env.POSTS_PER_RUN || 'auto').trim().toLowerCase();
  if (raw !== 'auto') {
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 2;
  }

  // Weighted random daily volume: 25% -> 1 post, 50% -> 2 posts, 25% -> 3 posts
  const roll = Math.random();
  if (roll < 0.25) return 1;
  if (roll < 0.75) return 2;
  return 3;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const targetCount = resolveDailyTarget();
  console.log(`[run-batch] Selected daily target: ${targetCount} briefing(s)`);

  const topics = await fetchFinancialTopics(targetCount);
  if (!topics || topics.length === 0) {
    console.log('[run-batch] No fresh topics retrieved; exiting cleanly.');
    return;
  }

  let created = 0;
  for (const topic of topics.slice(0, targetCount)) {
    try {
      await generatePostFromTopic(topic);
      created++;

      if (created < targetCount) {
        const pauseMs = 8000 + Math.floor(Math.random() * 14000);
        console.log(`[run-batch] Waiting ${(pauseMs / 1000).toFixed(1)}s before next briefing...`);
        await sleep(pauseMs);
      }
    } catch (err) {
      console.error('[run-batch] Skipping topic due to error:', err.message);
    }
  }

  console.log(`[run-batch] Completed batch: ${created}/${targetCount} briefings published.`);
}

main().catch((err) => {
  console.error('[run-batch] Fatal error:', err);
  process.exit(1);
});
