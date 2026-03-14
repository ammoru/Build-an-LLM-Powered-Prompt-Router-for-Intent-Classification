import fs from 'fs/promises';
import { config } from './config.js';

export async function logRoute({ intent, confidence, userMessage, finalResponse, requestId = null, timestamp = new Date().toISOString() }) {
  const payload = {
    intent,
    confidence,
    user_message: userMessage,
    final_response: finalResponse,
    timestamp,
  };

  if (requestId) {
    payload.request_id = requestId;
  }

  const line = `${JSON.stringify(payload)}\n`;
  try {
    await fs.appendFile(config.routeLogPath, line, 'utf8');
  } catch (err) {
    console.error('Failed to write route log:', err.message);
  }
}
