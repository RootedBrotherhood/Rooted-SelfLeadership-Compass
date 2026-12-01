#!/usr/bin/env node
/**
 * Rooted Audiobook - ElevenLabs Audio Generator Pipeline
 * 
 * Renders book chapters to high-fidelity MP3 audio files using ElevenLabs
 * Voice Cloning or natural narrative models.
 * 
 * Usage:
 *   export ELEVENLABS_API_KEY="your-api-key"
 *   export ELEVENLABS_VOICE_ID="your-voice-clone-id"
 *   node scripts/generate-book-audio.js [chapter-number]
 * 
 * Example:
 *   node scripts/generate-book-audio.js 1
 *   node scripts/generate-book-audio.js all
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const API_KEY = process.env.ELEVENLABS_API_KEY || '';
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'pNInz6obpgDQGcFmaJgB'; // Adam / Narrative voice
const MODEL_ID = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
const OUTPUT_DIR = path.resolve(__dirname, '../public/audio');

// Sample Chapter texts matching src/data/bookChapters.ts
const CHAPTER_TEXTS = {
  1: {
    title: 'Kapitel 1: Die Wurzeln – Von der Betäubung zur Bodenhaftung',
    text: `Kapitel 1: Die Wurzeln. Von der Betäubung zur Bodenhaftung.

Wir leben in einer Zeit des ununterbrochenen Rauschens. Schon im ersten Augenblick des Erwachens greift die Hand wie fremdgesteuert nach dem leuchtenden Rechteck auf dem Nachttisch. Noch bevor der Atem den Körper ganz ausgefüllt hat, strömen die Nachrichten, Alarme, Meinungen und Reize von Millionen Fremden in unser Bewusstsein.

Ein Baum ohne tiefe Wurzeln wird vom ersten leisen Herbstwind entwurzelt. Erst die Verankerung im Unsichtbaren gibt die Kraft, in der sichtbaren Welt aufrecht zu stehen.

Es ist keine Bosheit oder Schwäche, die uns dorthin treibt. Es ist das uralte menschliche Bedürfnis nach Sicherheit und Zugehörigkeit, gekapert von einer Industrie, die von unserer ständigen Nervosität profitiert. Wir betäuben uns nicht nur mit Substanzen, sondern mit Information, mit ständiger Erreichbarkeit, mit dem süßen Gift des nächsten Klicks.

Das Fatale daran: Wer dauerhaft betäubt ist, spürt keinen Schmerz mehr – aber er verliert auch das Gespür für den eigenen Kompass.

Bodenhaftung – das Rooted-Prinzip – bedeutet nicht, der Welt zu entfliehen. Es bedeutet, mitten im Lebenssturm einen unerschütterlichen Ruhepol in sich selbst zu etablieren.`,
  },
  2: {
    title: 'Kapitel 2: Das innere Gesetz – Standards vs. fremde Erwartungen',
    text: `Kapitel 2: Das innere Gesetz. Standards versus fremde Erwartungen.

Der gefährlichste Verrat ist nicht der, den andere an uns verüben. Es ist der leise, alltägliche Selbstverrat. Ja zu sagen, wenn jede Faser unseres Wesens Nein schreit. Ein Lächeln aufzusetzen, um Konflikten auszuweichen. Die eigene Meinung herunterzuschlucken, damit der Raum harmonisch bleibt.

Ein Standard ist kein Wunschzettel. Ein Standard ist der Boden, unter den du dich weigerst zu sinken.

In der modernen Produktivitätskultur dreht sich alles um Ziele. Doch Ziele hängen von Variablen ab, die du nicht vollständig kontrollierst. Standards hingegen definieren deine Gegenwart.

Ziele ziehen dich nach vorn. Standards tragen dich, wenn alles andere wegbricht. Ein Mann ohne Standards ist käuflich. Behandle dein Wort an dich selbst mit derselben Heiligkeit wie einen Vertrag mit dem Menschen, den du am meisten respektierst.`,
  },
  3: {
    title: 'Kapitel 3: Die schamfreie Rückkehr – Wie man nach dem Fall wieder aufsteht',
    text: `Kapitel 3: Die schamfreie Rückkehr. Wie man nach dem Fall wieder aufsteht.

Jeder kennt diesen Moment: Du hattest dir vorgenommen, jeden Tag präsent zu sein, früh aufzustehen oder an deinem Lebenswerk zu bauen. Zwei Wochen lang läuft alles nach Plan. Und dann kommt dieser eine Tag: Erschöpfung, Ablenkung, ein alter Impuls. Und du fällst.

Nicht das Stolpern wirft dich aus der Bahn – sondern deine Reaktion auf das Stolpern.

Scham ist die giftigste Emotion auf dem Weg des Wachstums. Sie flüstert dir ein, du wärst kaputt, während du in Wahrheit nur ein Mensch beim Lernen bist. 

Das Protokoll der schamfreien Rückkehr ist einfach: Radikale Bestandsaufnahme ohne Drama. Das Zwei-Minuten-Reset zur kleinsten Version deines Commitments. Und das schamfreie Wiedererscheinen im Kreis. Die Kette ist nicht gerissen. Du bist noch immer im Spiel.`,
  },
};

function ensureDirectoryExists(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Verzeichnis erstellt: ${dir}`);
  }
}

async function renderSpeech(chapterNum, chapterData) {
  return new Promise((resolve, reject) => {
    console.log(`\n🎙️  Rendere ${chapterData.title}...`);
    console.log(`   Voice ID: ${VOICE_ID}`);
    console.log(`   Model:    ${MODEL_ID}`);

    const outputFile = path.join(OUTPUT_DIR, `chapter-${chapterNum}.mp3`);

    if (!API_KEY) {
      console.warn(`\n⚠️  HINWEIS: ELEVENLABS_API_KEY ist nicht gesetzt.`);
      console.log(`   Um echtes Audio zu rendern:`);
      console.log(`   export ELEVENLABS_API_KEY="dein-api-key"`);
      console.log(`   export ELEVENLABS_VOICE_ID="deine-voice-id" (optional, z.B. Stimme von Lasse)`);
      console.log(`\n   Erstelle Dummy-Audiodatei für Tests: ${outputFile}`);
      ensureDirectoryExists(OUTPUT_DIR);
      fs.writeFileSync(outputFile, Buffer.from('// ElevenLabs Audio Ready Placeholder'));
      return resolve(outputFile);
    }

    const payload = JSON.stringify({
      text: chapterData.text,
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.05,
        use_speaker_boost: true,
      },
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      port: 443,
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': API_KEY,
        'Content-Length': Buffer.byteLength(payload),
      },
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let errData = '';
        res.on('data', (d) => (errData += d));
        res.on('end', () => {
          reject(new Error(`ElevenLabs API returned ${res.statusCode}: ${errData}`));
        });
        return;
      }

      ensureDirectoryExists(OUTPUT_DIR);
      const fileStream = fs.createWriteStream(outputFile);
      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`✅ Erfolgreich generiert: ${outputFile}`);
        resolve(outputFile);
      });
    });

    req.on('error', (e) => reject(e));
    req.write(payload);
    req.end();
  });
}

async function main() {
  const target = process.argv[2] || 'all';

  console.log(`===============================================`);
  console.log(`📖 Rooted Audiobook ElevenLabs Generator`);
  console.log(`===============================================`);

  if (target === '--help' || target === '-h') {
    console.log(`\nVerwendung:`);
    console.log(`  node scripts/generate-book-audio.js [1 | 2 | 3 | all]\n`);
    process.exit(0);
  }

  ensureDirectoryExists(OUTPUT_DIR);

  try {
    if (target === 'all') {
      for (const [num, ch] of Object.entries(CHAPTER_TEXTS)) {
        await renderSpeech(num, ch);
      }
    } else {
      const num = parseInt(target, 10);
      if (CHAPTER_TEXTS[num]) {
        await renderSpeech(num, CHAPTER_TEXTS[num]);
      } else {
        console.error(`❌ Unbekanntes Kapitel: ${target}. Verfügbar: 1, 2, 3`);
        process.exit(1);
      }
    }
    console.log(`\n✨ Fertig! Die Audio-Dateien stehen unter public/audio/ bereit.`);
  } catch (err) {
    console.error(`\n❌ Fehler beim Rendern:`, err.message);
    process.exit(1);
  }
}

main();
