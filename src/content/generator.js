import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/settings.js';
import {
  QUOTE_REPOST_PROMPT,
  ORIGINAL_POST_PROMPT,
  REPLY_PROMPT,
} from './templates.js';

const anthropic = new Anthropic({ apiKey: config.anthropic.apiKey });

async function generateContent(prompt, timeSlot) {
  const contextPrompt = `現在の時間帯: ${timeSlot}\n\n${prompt}`;

  const stream = await anthropic.messages.stream({
    model: config.anthropic.model,
    max_tokens: 4096,
    thinking: { type: 'adaptive' },
    messages: [{ role: 'user', content: contextPrompt }],
  });

  const response = await stream.finalMessage();
  const textBlock = response.content.find((b) => b.type === 'text');
  if (!textBlock) throw new Error('No text block in response');

  const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in response');

  return JSON.parse(jsonMatch[0]);
}

export async function generateAllContent(timeSlot = '通常') {
  console.log(`[Generator] Generating content for: ${timeSlot}`);

  const [quoteData, originalData, replyData] = await Promise.all([
    generateContent(QUOTE_REPOST_PROMPT, timeSlot),
    generateContent(ORIGINAL_POST_PROMPT, timeSlot),
    generateContent(REPLY_PROMPT, timeSlot),
  ]);

  const allPosts = [
    ...quoteData.posts,
    ...originalData.posts,
    ...replyData.posts,
  ];

  console.log(`[Generator] Generated ${allPosts.length} posts total`);
  return allPosts;
}

export async function regeneratePost(type, timeSlot = '通常') {
  console.log(`[Generator] Regenerating post of type: ${type}`);

  const promptMap = {
    quote_repost: QUOTE_REPOST_PROMPT,
    original: ORIGINAL_POST_PROMPT,
    reply: REPLY_PROMPT,
  };

  const prompt = promptMap[type];
  if (!prompt) throw new Error(`Unknown content type: ${type}`);

  const data = await generateContent(prompt, timeSlot);
  const posts = data.posts;

  // 再生成時はランダムに1つ選ぶ
  return posts[Math.floor(Math.random() * posts.length)];
}
