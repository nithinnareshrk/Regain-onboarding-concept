/**
 * Pre-generates Rega's voice clips into public/audio/voice/*.mp3 using either
 * ElevenLabs TTS API (ELEVENLABS_API_KEY) or OpenAI TTS API (OPENAI_API_KEY)
 * so Rega speaks in the exact same voice across every OS, phone, and browser
 * without exposing API keys in client code.
 *
 * Usage:
 *   ELEVENLABS_API_KEY=xxx npm run generate:voice
 *   # or
 *   OPENAI_API_KEY=xxx npm run generate:voice
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/audio/voice');

const VOICE_LINES = {
  '01-welcome': 'Block distractions and study better with Regain.',
  '02-hi': "Hi, I'm Rega. A few quick questions so I can build your focus plan.",
  '08-concern': "That's months of study time every year. Your phone is quietly taking it.",
  '11-comfort':
    "It isn't about willpower. Phones are built to pull you in. Coming here is already a good first step.",
  '12-meet': "Meet Rega, your focus buddy. Right beside you whenever it's time to study.",
  '15-relief': 'Protect your year. Regain blocks the apps pulling you away.',
  '19-gift': 'A starter badge, and Day 1 of your streak is already counted.',
  '21-blocked': "Instagram is blocked during focus. See? I've got it covered.",
  '23-win': 'You focused. Your apps stayed blocked.',
};

const elevenKey = process.env.ELEVENLABS_API_KEY?.trim();
const elevenVoice = process.env.ELEVENLABS_VOICE_ID?.trim() || 'EXAVITQu4vr4xnSDxMaL';
const openaiKey = process.env.OPENAI_API_KEY?.trim();

if (!elevenKey && !openaiKey) {
  console.error(
    'Set ELEVENLABS_API_KEY or OPENAI_API_KEY before running `npm run generate:voice`.\n' +
      'Without pre-generated MP3s, the app automatically falls back to browser Web Speech TTS.'
  );
  process.exit(1);
}

async function synthesizeClip(text) {
  if (elevenKey) {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${elevenVoice}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': elevenKey,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_turbo_v2_5',
          voice_settings: { stability: 0.55, similarity_boost: 0.78 },
        }),
      }
    );
    if (!res.ok) {
      throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
    }
    return Buffer.from(await res.arrayBuffer());
  }

  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openaiKey}`,
    },
    body: JSON.stringify({
      model: 'tts-1',
      voice: 'nova',
      input: text,
      response_format: 'mp3',
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI TTS failed (${res.status}): ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

await fs.mkdir(OUT_DIR, { recursive: true });

for (const [key, line] of Object.entries(VOICE_LINES)) {
  const outPath = path.join(OUT_DIR, `${key}.mp3`);
  console.log(`Generating ${key}.mp3 ...`);
  const buffer = await synthesizeClip(line);
  await fs.writeFile(outPath, buffer);
}

console.log(`Done! Saved ${Object.keys(VOICE_LINES).length} MP3 files in public/audio/voice/`);
