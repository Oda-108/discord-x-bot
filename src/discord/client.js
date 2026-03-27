import { Client, GatewayIntentBits, Partials } from 'discord.js';
import { config } from '../config/settings.js';

let discordClient = null;

export function createDiscordClient() {
  discordClient = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
    ],
    partials: [Partials.Message, Partials.Channel],
  });
  return discordClient;
}

export function getDiscordClient() {
  if (!discordClient) throw new Error('Discord client not initialized');
  return discordClient;
}

export async function getTargetChannel() {
  const client = getDiscordClient();
  const channel = await client.channels.fetch(config.discord.channelId);
  if (!channel) throw new Error(`Channel not found: ${config.discord.channelId}`);
  return channel;
}
