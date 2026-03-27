import { REST, Routes, SlashCommandBuilder } from 'discord.js';
import { config } from '../config/settings.js';
import { generateAllContent } from '../content/generator.js';
import { sendContentToDiscord } from './buttons.js';
import { getTargetChannel } from './client.js';

const commands = [
  new SlashCommandBuilder()
    .setName('generate')
    .setDescription('コンテンツを今すぐ生成してDiscordに送信する')
    .addStringOption((opt) =>
      opt
        .setName('timeslot')
        .setDescription('時間帯（朝/昼/夜）')
        .setRequired(false)
        .addChoices(
          { name: '朝', value: '朝7時' },
          { name: '昼', value: '昼12時' },
          { name: '夜', value: '夜21時' },
        ),
    ),
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Botの状態を確認する'),
].map((cmd) => cmd.toJSON());

export async function registerCommands() {
  const rest = new REST({ version: '10' }).setToken(config.discord.token);

  try {
    console.log('[Commands] Registering slash commands...');
    await rest.put(
      Routes.applicationGuildCommands(config.discord.appId, config.discord.guildId),
      { body: commands },
    );
    console.log('[Commands] Slash commands registered.');
  } catch (err) {
    console.error('[Commands] Failed to register commands:', err.message);
  }
}

export async function handleCommand(interaction) {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'generate') {
    await interaction.deferReply({ ephemeral: true });
    const timeSlot = interaction.options.getString('timeslot') ?? '通常';

    try {
      const posts = await generateAllContent(timeSlot);
      const channel = await getTargetChannel();
      await sendContentToDiscord(channel, posts, timeSlot);
      await interaction.editReply(`${posts.length}件のコンテンツを生成・送信しました。`);
    } catch (err) {
      console.error('[Commands] Generate error:', err);
      await interaction.editReply(`エラーが発生しました: ${err.message}`);
    }
  }

  if (interaction.commandName === 'status') {
    await interaction.reply({
      content: 'Bot稼働中。スケジュール: 朝7時 / 昼12時 / 夜21時',
      ephemeral: true,
    });
  }
}
