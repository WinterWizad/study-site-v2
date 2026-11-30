import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateReels, cleanForTTS } from './reel-adapter.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIST_DIR = path.join(ROOT, 'dist', 'reels');

const args = new Set(process.argv.slice(2));
const targetSubject = Array.from(args).find(a => a.startsWith('--subject='))?.split('=')[1];

async function main() {
  const contentIndexPath = path.join(DIST_DIR, 'content.json');
  if (!fs.existsSync(contentIndexPath)) {
    throw new Error('Run "npm run build" first — dist/reels/content.json not found.');
  }
  const contentIndex = JSON.parse(fs.readFileSync(contentIndexPath, 'utf8'));

  const manifestPath = path.join(DIST_DIR, 'narration-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest.aiTranscript?.segments) {
    throw new Error('No aiTranscript in merged manifest.');
  }

  const allEntries = [];
  const payloads = new Map();
  
  // Load persisted Groq transcripts and apply to manifest (redundant safety if build missed any)
  const groqTranscriptsPath = path.join(ROOT, 'reels', 'groq-transcripts.json');
  let persistedGroq = {};
  if (fs.existsSync(groqTranscriptsPath)) {
    persistedGroq = JSON.parse(fs.readFileSync(groqTranscriptsPath, 'utf8'));
    let applied = 0;
    for (const [segId, segment] of Object.entries(manifest.aiTranscript.segments)) {
      if (segment.id?.startsWith('aiseg-') && segment.text && persistedGroq[segId]) {
        const gt = persistedGroq[segId];
        segment.originalText = segment.text;
        segment.groqTranscriptRaw = gt.transcript;
        segment.text = cleanForTTS(gt.transcript);
        segment.chars = segment.text.length;
        segment.groqModel = gt.model;
        segment.groqCached = gt.cached;
        segment.groqGeneratedAt = gt.generatedAt;
        applied++;
      }
    }
    if (applied > 0) console.log(`  ↳ Applied ${applied} persisted Groq transcripts to manifest`);
  }
  
  for (const subject of contentIndex.subjects) {
    const payloadPath = path.join(DIST_DIR, subject.payloadUrl);
    if (!fs.existsSync(payloadPath)) continue;
    const payload = JSON.parse(fs.readFileSync(payloadPath, 'utf8'));
    payloads.set(subject.id, { payload, path: payloadPath });
    
    for (const entry of payload.entries) {
      if (entry.aiTranscript?.transcript) {
        const segmentId = entry.aiTranscript.transcript;
        const note = manifest.aiTranscript.segments[segmentId]?.text;
        if (note && note.trim().length > 0) {
          allEntries.push({ subjectId: subject.id, entry, note, segmentId });
        }
      }
    }
  }

  console.log(`Found ${allEntries.length} entries with AI transcript across ${payloads.size} subjects.`);

  const entriesToProcess = targetSubject 
    ? allEntries.filter(e => e.subjectId === targetSubject)
    : allEntries;
  
  if (!entriesToProcess.length) {
    throw new Error(`No entries found for subject: ${targetSubject}`);
  }
  
  console.log(`Processing ${entriesToProcess.length} entries for ${targetSubject || 'all subjects'}.`);

  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not set.');
  }

  // Process entries one at a time, saving progress incrementally
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  let alreadyDone = 0;

  console.log('\nGenerating Groq transcripts...');
  
  for (let i = 0; i < entriesToProcess.length; i++) {
    const entryData = entriesToProcess[i];
    
    // Skip already-processed entries
    const existingSegment = manifest.aiTranscript.segments[entryData.segmentId];
    if (existingSegment?.groqGeneratedAt) {
      alreadyDone++;
      console.log(`  ⏭ ${entryData.entry.id} (already done) [${i + 1}/${entriesToProcess.length}]`);
      continue;
    }
    
    // Per-entry timeout: if Groq hangs on an entry, skip it rather than stalling forever
    let result;
    try {
      const results = await withEntryTimeout(
        generateReels([{ note: entryData.note, entryId: entryData.entry.id }]),
        45000,
        `entry ${entryData.entry.id}`
      );
      result = results[0];
    } catch (err) {
      console.log(`  ⏱ ${entryData.entry.id}: entry timed out, skipping`);
      failed++;
      continue;
    }

    if (result.skipped) {
      console.log(`  ⊘ ${result.entryId}: ${result.reason}`);
      skipped++;
    } else {
      const segment = manifest.aiTranscript.segments[entryData.segmentId];
      if (segment) {
        segment.originalText = segment.text;
        segment.groqTranscriptRaw = result.transcript;
        segment.text = cleanForTTS(result.transcript);
        segment.groqModel = result.model;
        segment.groqCached = result.cached;
        segment.groqGeneratedAt = new Date().toISOString();
        updated++;
        console.log(`  ✓ ${result.entryId} (${result.model}${result.cached ? ', cached' : ''}) [${i + 1}/${entriesToProcess.length}]`);
      } else {
        failed++;
        console.log(`  ⚠ ${result.entryId}: segment not found`);
      }
    }

    // Save progress every 5 entries (manifest/payloads), persisted file every entry
    const shouldSaveFull = (i + 1) % 5 === 0 || i === entriesToProcess.length - 1;
    const shouldSavePersisted = true; // every entry for durability
    
    if (shouldSaveFull) {
      // Update subject payloads
      const modifiedSubjects = new Set(entriesToProcess.slice(0, i + 1).map(e => e.subjectId));
      for (const subjectId of modifiedSubjects) {
        const { payload, path: payloadPath } = payloads.get(subjectId);
        const payloadSegments = { ...payload.aiTranscript.segments };
        for (const [segmentId, segment] of Object.entries(manifest.aiTranscript.segments)) {
          const entry = payload.entries.find(e => e.aiTranscript?.transcript === segmentId);
          if (entry && segment.groqGeneratedAt) {
            payloadSegments[segmentId] = segment;
          }
        }
        payload.aiTranscript = {
          ...payload.aiTranscript,
          segments: payloadSegments,
          segmentCount: Object.keys(payloadSegments).length,
          totalChars: Object.values(payloadSegments).reduce((sum, s) => sum + Number(s.chars || String(s.text || '').length), 0)
        };
        fs.writeFileSync(payloadPath, JSON.stringify(payload, null, 2));
      }
      
      // Re-merge and save
      const mergedAiTranscript = mergeAiTranscripts(
        Array.from(payloads.values()).map(p => p.payload.aiTranscript)
      );
      manifest.aiTranscript = mergedAiTranscript;
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
      
      console.log(`  💾 Progress saved at ${i + 1}/${entriesToProcess.length}`);
    }
    
    if (shouldSavePersisted) {
      // Also save to committed source file (survives rebuilds) - every entry
      const groqTranscripts = {};
      for (const [segId, seg] of Object.entries(manifest.aiTranscript.segments)) {
        if (seg.groqGeneratedAt) {
          groqTranscripts[segId] = {
            transcript: seg.groqTranscriptRaw || seg.text,
            model: seg.groqModel,
            cached: seg.groqCached,
            generatedAt: seg.groqGeneratedAt
          };
        }
      }
      fs.writeFileSync(groqTranscriptsPath, JSON.stringify(groqTranscripts, null, 2));
    }

    // Minimal pacing (Groq cached responses are instant)
    await new Promise(res => setTimeout(res, 50));
  }

  console.log(`\nSummary: ${updated} updated, ${skipped} skipped, ${failed} failed.`);
  console.log('\n✅ Done.');
}

function withEntryTimeout(promise, ms, msg) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`timeout: ${msg}`)), ms)
  );
  return Promise.race([promise, timeout]);
}

function mergeAiTranscripts(manifests) {
  const base = manifests[0];
  const segments = {};

  for (const manifest of manifests) {
    for (const [segmentId, segment] of Object.entries(manifest.segments || {})) {
      const existing = segments[segmentId];
      if (existing && (existing.text !== segment.text || existing.version !== segment.version)) {
        throw new Error(`Quick Reels AI transcript segment collision with different content: ${segmentId}`);
      }
      segments[segmentId] = existing
        ? {
            ...existing,
            prime: Boolean(existing.prime || segment.prime),
            static: Boolean(existing.static || segment.static)
          }
        : { ...segment };
    }
  }

  const allSegments = Object.values(segments);
  return {
    ...base,
    segments,
    segmentCount: allSegments.length,
    totalChars: allSegments.reduce((sum, segment) => sum + Number(segment.chars || String(segment.text || '').length), 0),
    cloudEnabled: manifests.some(manifest => manifest.cloudEnabled),
    staticAssets: manifests.every(manifest => manifest.staticAssets),
    primedAssets: allSegments.filter(segment => segment.static).length,
    generatedAt: new Date().toISOString()
  };
}

main().catch(err => {
  console.error('❌', err.message);
  process.exit(1);
});