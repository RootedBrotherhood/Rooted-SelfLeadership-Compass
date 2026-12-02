#!/usr/bin/env node
/**
 * Rooted Audiobook - Audio Generator Pipeline (OpenAI TTS & ElevenLabs)
 *
 * Reads the authentic visible chapters directly from src/data/bookChapters.ts,
 * cleans Markdown for natural narration, chunks long texts safely (< 3900 chars),
 * and renders MP3 files locally into public/audio/<chapter-id>.mp3.
 *
 * Usage:
 *   Dry run (0 credits, prints char counts & estimated cost):
 *     node scripts/generate-book-audio.js --dry-run
 *
 *   OpenAI TTS (recommended, ~1-2 USD for Prolog + Teil I + Chapters 1-5):
 *     export OPENAI_API_KEY="sk-..."
 *     export OPENAI_TTS_MODEL="tts-1-hd"   # or "tts-1"
 *     export OPENAI_TTS_VOICE="onyx"       # onyx | nova | alloy | fable | echo | shimmer
 *     node scripts/generate-book-audio.js all
 *     node scripts/generate-book-audio.js kapitel-3
 *
 *   ElevenLabs TTS:
 *     export ELEVENLABS_API_KEY="..."
 *     export ELEVENLABS_VOICE_ID="..."
 *     node scripts/generate-book-audio.js --provider=elevenlabs all
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOOK_DATA_PATH = path.resolve(__dirname, '../src/data/bookChapters.ts');
const OUTPUT_DIR = path.resolve(__dirname, '../public/audio');

function loadVisibleChapters() {
  const src = fs.readFileSync(BOOK_DATA_PATH, 'utf-8');
  const start = src.indexOf('[\n');
  const end = src.indexOf('\n];\n\n// Aktuell') + 2;
  if (start === -1 || end <= start) {
    throw new Error('Could not parse ALL_BOOK_CHAPTERS from src/data/bookChapters.ts');
  }
  const allChapters = JSON.parse(src.slice(start, end));
  const sliceMatch = src.match(/ALL_BOOK_CHAPTERS\.slice\(0,\s*(\d+)\)/);
  const limit = sliceMatch ? parseInt(sliceMatch[1], 10) : 7;
  return allChapters.slice(0, limit);
}

function cleanMarkdownForSpeech(md) {
  return md
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^---$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function chunkText(text, maxChars = 3900) {
  if (text.length <= maxChars) return [text];
  const paragraphs = text.split(/\n\n+/);
  const chunks = [];
  let current = '';

  for (const para of paragraphs) {
    if ((current + '\n\n' + para).trim().length <= maxChars) {
      current = current ? `${current}\n\n${para}` : para;
    } else {
      if (current) chunks.push(current);
      if (para.length <= maxChars) {
        current = para;
      } else {
        const sentences = para.match(/[^.!?]+[.!?]+(\s|$)/g) || [para];
        let sentBuf = '';
        for (const s of sentences) {
          if ((sentBuf + ' ' + s).trim().length <= maxChars) {
            sentBuf = sentBuf ? `${sentBuf} ${s}` : s;
          } else {
            if (sentBuf) chunks.push(sentBuf.trim());
            sentBuf = s.trim();
          }
        }
        current = sentBuf.trim();
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeOpenAIChunk(text, apiKey, model, voice) {
  const res = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      voice,
      input: text,
      response_format: 'mp3',
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI TTS error (${res.status}): ${errText}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function synthesizeElevenLabsChunk(text, apiKey, voiceId, modelId) {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: { stability: 0.5, similarity_boost: 0.78 },
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ElevenLabs error (${res.status}): ${errText}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const providerArg = args.find((a) => a.startsWith('--provider='));
  const provider = providerArg ? providerArg.split('=')[1] : 'openai';
  const target = args.find((a) => !a.startsWith('--')) || 'all';

  const chapters = loadVisibleChapters();
  const selected =
    target === 'all'
      ? chapters
      : chapters.filter((c) => c.id === target || String(c.number) === target);

  if (selected.length === 0) {
    console.error(`No matching chapter for "${target}". Available: ${chapters.map((c) => c.id).join(', ')}`);
    process.exit(1);
  }

  let totalChars = 0;
  for (const ch of selected) {
    const clean = cleanMarkdownForSpeech(ch.contentMarkdown);
    const chunks = chunkText(clean, provider === 'openai' ? 3900 : 4500);
    totalChars += clean.length;
    console.log(`• ${ch.id.padEnd(18)} | ${clean.length.toString().padStart(6)} chars | ${chunks.length} chunk(s) | ${ch.title}`);
  }

  console.log(`\nTotal characters: ${totalChars.toLocaleString()}`);
  console.log(`Estimated OpenAI cost: ~$${((totalChars / 1_000_000) * 15).toFixed(2)} (tts-1) / ~$${((totalChars / 1_000_000) * 30).toFixed(2)} (tts-1-hd)`);

  if (dryRun) {
    console.log('\n[Dry run] No files written and no API calls made.');
    return;
  }

  const openaiKey = process.env.OPENAI_API_KEY || '';
  const elevenKey = process.env.ELEVENLABS_API_KEY || '';

  if (provider === 'openai' && !openaiKey) {
    console.error('\nMissing OPENAI_API_KEY. Run with --dry-run to preview, or export OPENAI_API_KEY="sk-..."');
    process.exit(1);
  }
  if (provider === 'elevenlabs' && !elevenKey) {
    console.error('\nMissing ELEVENLABS_API_KEY. Run with --dry-run to preview, or export ELEVENLABS_API_KEY="..."');
    process.exit(1);
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const openaiModel = process.env.OPENAI_TTS_MODEL || 'tts-1-hd';
  const openaiVoice = process.env.OPENAI_TTS_VOICE || 'onyx';
  const elevenVoice = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB';
  const elevenModel = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';

  for (const ch of selected) {
    const clean = cleanMarkdownForSpeech(ch.contentMarkdown);
    const chunks = chunkText(clean, provider === 'openai' ? 3900 : 4500);
    const buffers = [];
    console.log(`\nRendering ${ch.id} (${chunks.length} chunks via ${provider})...`);
    for (let i = 0; i < chunks.length; i++) {
      process.stdout.write(`  chunk ${i + 1}/${chunks.length}... `);
      const buf =
        provider === 'openai'
          ? await synthesizeOpenAIChunk(chunks[i], openaiKey, openaiModel, openaiVoice)
          : await synthesizeElevenLabsChunk(chunks[i], elevenKey, elevenVoice, elevenModel);
      buffers.push(buf);
      console.log(`done (${(buf.length / 1024).toFixed(1)} KB)`);
    }
    const outFile = path.join(OUTPUT_DIR, `${ch.id}.mp3`);
    fs.writeFileSync(outFile, Buffer.concat(buffers));
    console.log(`Saved -> ${outFile}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
