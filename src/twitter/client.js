import { TwitterApi } from 'twitter-api-v2';
import { config } from '../config/settings.js';

let twitterClient = null;

export function getTwitterClient() {
  if (!twitterClient) {
    twitterClient = new TwitterApi({
      appKey: config.twitter.apiKey,
      appSecret: config.twitter.apiSecret,
      accessToken: config.twitter.accessToken,
      accessSecret: config.twitter.accessSecret,
    });
  }
  return twitterClient.readWrite;
}
