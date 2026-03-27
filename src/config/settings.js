import 'dotenv/config';

export const config = {
  discord: {
    token: process.env.DISCORD_BOT_TOKEN,
    channelId: process.env.DISCORD_CHANNEL_ID,
    guildId: process.env.DISCORD_GUILD_ID,
    appId: process.env.DISCORD_APP_ID ?? '1486943476301168660',
    publicKey: process.env.DISCORD_PUBLIC_KEY ?? 'b1a8c00dfcb9c578dfdfbf1133a53be4afeca5c3fa1dbbffa28352d89b35c4f9',
  },
  twitter: {
    apiKey: process.env.TWITTER_API_KEY,
    apiSecret: process.env.TWITTER_API_SECRET,
    accessToken: process.env.TWITTER_ACCESS_TOKEN,
    accessSecret: process.env.TWITTER_ACCESS_SECRET,
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: 'claude-opus-4-6',
  },
  schedule: {
    morning: '0 7 * * *',
    noon: '0 12 * * *',
    evening: '0 21 * * *',
  },
};

export function validateConfig() {
  const required = [
    ['DISCORD_BOT_TOKEN', config.discord.token],
    ['DISCORD_CHANNEL_ID', config.discord.channelId],
    ['TWITTER_API_KEY', config.twitter.apiKey],
    ['TWITTER_API_SECRET', config.twitter.apiSecret],
    ['TWITTER_ACCESS_TOKEN', config.twitter.accessToken],
    ['TWITTER_ACCESS_SECRET', config.twitter.accessSecret],
    ['ANTHROPIC_API_KEY', config.anthropic.apiKey],
  ];

  const missing = required.filter(([, val]) => !val).map(([key]) => key);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
