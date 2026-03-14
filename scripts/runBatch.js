import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleMessage } from '../src/service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function loadMessages() {
  const messagesPath = path.join(__dirname, '..', 'tests', 'messages.json');
  const file = await fs.readFile(messagesPath, 'utf8');
  return JSON.parse(file);
}

async function main() {
  const messages = await loadMessages();
  console.log(`Running ${messages.length} test messages...`);

  for (const [index, message] of messages.entries()) {
    const requestId = `msg-${index + 1}`;
    try {
      const result = await handleMessage(message, requestId);
      console.log('---');
      console.log(`#${index + 1} (${requestId})`);
      console.log(`User: ${message}`);
      console.log(`Intent: ${result.intent}`);
      console.log(`Confidence: ${result.confidence.toFixed(2)}`);
      console.log(`Response: ${result.finalResponse}\n`);
    } catch (err) {
      console.error(`Error for message ${requestId}:`, err.message);
    }
  }
}

main();
