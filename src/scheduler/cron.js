import cron from 'node-cron';
import { config } from '../config/settings.js';
import { generateAllContent } from '../content/generator.js';
import { sendContentToDiscord } from '../discord/buttons.js';
import { getTargetChannel } from '../discord/client.js';

const TIME_SLOTS = {
  [config.schedule.morning]: '朝7時',
  [config.schedule.noon]: '昼12時',
  [config.schedule.evening]: '夜21時',
};

async function runScheduledGeneration(timeSlot) {
  console.log(`[Scheduler] Starting generation for ${timeSlot}`);
  try {
    const posts = await generateAllContent(timeSlot);
    const channel = await getTargetChannel();
    await sendContentToDiscord(channel, posts, timeSlot);
    console.log(`[Scheduler] Done: ${posts.length} posts sent for ${timeSlot}`);
  } catch (err) {
    console.error(`[Scheduler] Error during ${timeSlot} generation:`, err);
  }
}

export function startScheduler() {
  for (const [cronExpr, timeSlot] of Object.entries(TIME_SLOTS)) {
    cron.schedule(cronExpr, () => runScheduledGeneration(timeSlot), {
      timezone: 'Asia/Tokyo',
    });
    console.log(`[Scheduler] Registered: ${timeSlot} (${cronExpr})`);
  }
}
