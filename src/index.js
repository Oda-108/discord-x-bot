import { Events } from 'discord.js';
import { createDiscordClient } from './discord/client.js';
import { handleCommand, registerCommands } from './discord/commands.js';
import { handleButton } from './discord/buttons.js';
import { startScheduler } from './scheduler/cron.js';
import { validateConfig } from './config/settings.js';

async function main() {
  validateConfig();

  const client = createDiscordClient();

  client.once(Events.ClientReady, async (c) => {
    console.log(`[Bot] Logged in as ${c.user.tag}`);
    await registerCommands();
    startScheduler();
    console.log('[Bot] Ready.');
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isChatInputCommand()) {
        await handleCommand(interaction);
      } else if (interaction.isButton()) {
        await handleButton(interaction);
      }
    } catch (err) {
      console.error('[Bot] Interaction error:', err);
    }
  });

  client.on(Events.Error, (err) => {
    console.error('[Bot] Client error:', err);
  });

  await client.login(process.env.DISCORD_BOT_TOKEN);
}

main().catch((err) => {
  console.error('[Bot] Fatal error:', err);
  process.exit(1);
});
