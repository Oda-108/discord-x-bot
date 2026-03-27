import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} from 'discord.js';
import { postOriginal, postReply, postQuoteRepost } from '../twitter/post.js';
import { regeneratePost } from '../content/generator.js';
import { CONTENT_TYPE_LABELS } from '../content/templates.js';

// Button custom IDs
// フォーマット: action:type:messageId
export const BUTTON_POST = 'post';
export const BUTTON_REGEN = 'regen';
export const BUTTON_DISMISS = 'dismiss';

function buildButtons(type, messageId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`${BUTTON_POST}:${type}:${messageId}`)
      .setLabel('投稿')
      .setStyle(ButtonStyle.Success)
      .setEmoji('✅'),
    new ButtonBuilder()
      .setCustomId(`${BUTTON_REGEN}:${type}:${messageId}`)
      .setLabel('修正')
      .setStyle(ButtonStyle.Primary)
      .setEmoji('✏️'),
    new ButtonBuilder()
      .setCustomId(`${BUTTON_DISMISS}:${type}:${messageId}`)
      .setLabel('却下')
      .setStyle(ButtonStyle.Danger)
      .setEmoji('❌'),
  );
}

function buildEmbed(post, timeSlot) {
  const typeLabel = CONTENT_TYPE_LABELS[post.type] ?? post.type;
  const charCount = post.content.length;

  return new EmbedBuilder()
    .setTitle(`【${typeLabel}】`)
    .setDescription(post.content)
    .setColor(typeColor(post.type))
    .addFields(
      { name: '文字数', value: `${charCount}文字`, inline: true },
      { name: '時間帯', value: timeSlot, inline: true },
    )
    .setTimestamp();
}

function typeColor(type) {
  const colors = {
    quote_repost: 0x1da1f2,
    original: 0x00c851,
    reply: 0xff6600,
  };
  return colors[type] ?? 0x888888;
}

export async function sendContentToDiscord(channel, posts, timeSlot) {
  for (const post of posts) {
    const embed = buildEmbed(post, timeSlot);
    const msg = await channel.send({ embeds: [embed] });
    const row = buildButtons(post.type, msg.id);
    await msg.edit({ embeds: [embed], components: [row] });
  }
}

export async function handleButton(interaction) {
  if (!interaction.isButton()) return;

  const [action, type, originalMessageId] = interaction.customId.split(':');
  await interaction.deferUpdate();

  const message = interaction.message;

  if (action === BUTTON_DISMISS) {
    await message.delete();
    return;
  }

  if (action === BUTTON_POST) {
    const embed = message.embeds[0];
    const content = embed?.description;

    if (!content) {
      await interaction.followUp({ content: '投稿内容が見つかりません。', ephemeral: true });
      return;
    }

    try {
      let result;
      if (type === 'reply') {
        // リプライは reply_to_id が必要だが、ここでは簡易的にオリジナル投稿として扱う
        // 実際の運用では reply_to_id を embed に埋め込む必要あり
        result = await postOriginal(content);
      } else if (type === 'quote_repost') {
        result = await postOriginal(content);
      } else {
        result = await postOriginal(content);
      }

      const postedEmbed = EmbedBuilder.from(embed)
        .setColor(0x888888)
        .setFooter({ text: `投稿済み | Tweet ID: ${result.id}` });

      await message.edit({ embeds: [postedEmbed], components: [] });
    } catch (err) {
      console.error('[Buttons] Post error:', err);
      await interaction.followUp({
        content: `投稿エラー: ${err.message}`,
        ephemeral: true,
      });
    }
    return;
  }

  if (action === BUTTON_REGEN) {
    try {
      const embed = message.embeds[0];
      const timeField = embed?.fields?.find((f) => f.name === '時間帯');
      const timeSlot = timeField?.value ?? '通常';

      const newPost = await regeneratePost(type, timeSlot);

      const newEmbed = buildEmbed(newPost, timeSlot);
      const newRow = buildButtons(newPost.type, message.id);

      await message.edit({ embeds: [newEmbed], components: [newRow] });
    } catch (err) {
      console.error('[Buttons] Regen error:', err);
      await interaction.followUp({
        content: `再生成エラー: ${err.message}`,
        ephemeral: true,
      });
    }
    return;
  }
}
