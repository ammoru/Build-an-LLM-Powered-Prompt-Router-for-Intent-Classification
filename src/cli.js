#!/usr/bin/env node
import { handleMessage } from './service.js';

async function main() {
  const userInput = process.argv.slice(2).join(' ').trim();
  if (!userInput) {
    console.error('Usage: node src/cli.js "your message here"');
    process.exitCode = 1;
    return;
  }

  try {
    const result = await handleMessage(userInput);
    console.log(`Intent: ${result.intent}`);
    console.log(`Confidence: ${result.confidence.toFixed(2)}`);
    console.log('Response:\n');
    console.log(result.finalResponse);
  } catch (err) {
    console.error('Error while processing message:', err.message);
    process.exitCode = 1;
  }
}

main();
