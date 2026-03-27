import { getTwitterClient } from './client.js';
import { CONTENT_TYPES } from '../content/templates.js';

export async function postToTwitter(content, type, replyToId = null, quoteUrl = null) {
  const client = getTwitterClient();

  const params = { text: content };

  if (type === CONTENT_TYPES.REPLY && replyToId) {
    params.reply = { in_reply_to_tweet_id: replyToId };
  }

  if (type === CONTENT_TYPES.QUOTE_REPOST && quoteUrl) {
    params.quote_tweet_id = quoteUrl;
  }

  try {
    const result = await client.v2.tweet(params);
    console.log(`[Twitter] Posted tweet ID: ${result.data.id}`);
    return result.data;
  } catch (err) {
    console.error('[Twitter] Failed to post:', err.message);
    throw err;
  }
}

export async function postOriginal(content) {
  return postToTwitter(content, CONTENT_TYPES.ORIGINAL);
}

export async function postReply(content, replyToId) {
  return postToTwitter(content, CONTENT_TYPES.REPLY, replyToId);
}

export async function postQuoteRepost(content, quoteTweetId) {
  return postToTwitter(content, CONTENT_TYPES.QUOTE_REPOST, null, quoteTweetId);
}
