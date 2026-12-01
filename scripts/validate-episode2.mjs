import fs from 'node:fs';
import assert from 'node:assert/strict';

const file = new URL('../production/PUTRI-TUJUH-EPISODE-2-PACKAGE.json', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
const appSource = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(appSource, /expectedVoiceBySpeaker=\{[^}]*'ratu cik sima':'Gacrux'[^}]*'pangeran empang kuala':'Alnilam'[^}]*'utusan pangeran':'Rasalgethi'/, 'Importer must enforce the approved Master Voice presets');
assert.match(appSource, /voiceMismatches\.length\)throw new Error/, 'Importer must block a Master Voice mismatch');
assert.ok(appSource.includes("const byNames=(c.characterNames||[])"), 'Prompt builder must recover selected characters by canonical names when clip IDs are missing');
assert.ok(appSource.includes("const costumeAssets=assets.filter(x=>x.category==='Kostum dan tekstil')"), 'Costume references must use a separate costume-library collection');
assert.ok(appSource.includes("(!isUtusan||/wajah|portrait|face|headshot|referensi depan/i.test(x.title||''))"), 'Utusan identity cards must match portrait/face assets only, never wardrobe images');
assert.ok(appSource.includes("const pool=kind==='costume'?costumeAssets:(kind==='character'?charAssets:sceneAssets)"), 'Costume requirements must match only costume-library assets');
assert.ok(appSource.includes("const isUtusan=/utusan pangeran/i.test(ch.name)"), 'Legacy Utusan images must not be displayed as Episode 2 wardrobe references');
assert.ok(appSource.includes('Acuan wajah terpisah — kostum Episode 2 wajib diverifikasi'), 'Utusan face and Episode 2 costume references must be separated');
assert.ok(appSource.includes('Kebutuhan properti dikenali dari judul/deskripsi klip lokal'), 'Legacy local clips with explicit prop needs must still show a reference card');
assert.ok(appSource.includes('HOLD — JANGAN RENDER'), 'Reference guide must visibly hold clips with unapproved references');
assert.ok(appSource.includes('Google Flow menghasilkan hanya dialog persis dari karakter yang ditetapkan beserta ambience, SFX, dan Foley'), 'Episode 2 Master Bible must define the Google Flow scene-audio scope');
assert.ok(appSource.includes('BGM terpisah per klip') && appSource.includes('master BGM berkesinambungan ditambahkan di CapCut'), 'Episode 2 Master Bible must route BGM to CapCut');
assert.ok(appSource.includes('Narration is excluded from Google Flow and recorded separately') || appSource.includes('DO NOT generate BGM or narration in Google Flow'), 'Episode 2 workflow must exclude narration from Google Flow');
assert.equal((appSource.match(/const episodeTwoPlusAudio=episodeNumber>=2/g)||[]).length, 2, 'Episode 2 audio workflow must remain the default for later PUTRI TUJUH episodes');
const flowPromptBuilder = appSource.slice(appSource.indexOf('function buildPrompt(c,p){'), appSource.indexOf('function buildAudioPrompt(c,p){'));
assert.ok(flowPromptBuilder.includes('BACKGROUND MUSIC / BGM: DO NOT GENERATE IN GOOGLE FLOW'), 'Google Flow prompt must exclude per-clip BGM');
assert.ok(flowPromptBuilder.includes('DO NOT generate BGM or narration in Google Flow'), 'Google Flow prompt must exclude BGM and narration');
assert.ok(appSource.includes('separately recorded narration using a producer-selected voice') || appSource.includes('voice selected by the producer'), 'Narration voice must remain producer-selected, not hard-locked');

assert.equal(pkg.type, 'lehan-ai-film-studio-episode-package');
assert.equal(pkg.schemaVersion, 1);
assert.equal(Number(pkg.episode?.number), 2);
assert.equal(pkg.episode?.title, 'Pinangan dari Negeri Seberang');
assert.equal(pkg.clips?.length, 20, 'Episode 2 must contain exactly 20 clips');

const expectedVoices = {
  'Ratu Cik Sima': 'Gacrux',
  'Pangeran Empang Kuala': 'Alnilam',
  'Utusan Pangeran': 'Rasalgethi'
};
const expectedTitles = [
  'PERINTAH SANG PANGERAN',
  'TEPAK SIRIH KEBESARAN',
  'AMANAH KERAJAAN',
  'MENINGGALKAN EMPANG KUALA',
  'PERJALANAN KE NEGERI SERI BUNGA TANJUNG',
  'ISTANA SERI BUNGA TANJUNG',
  'KEDATANGAN UTUSAN DI GERBANG ISTANA',
  'MENGHADAP RATU CIK SIMA',
  'SAMBUTAN SANG RATU',
  'PENYAMPAIAN PINANGAN',
  'TEPAK SIRIH DITERIMA',
  'TUJUH BUAH COMBOL',
  'ISI COMBOL TERBESAR',
  'ENAM COMBOL KOSONG',
  'ADAT TUJUH PUTRI',
  'UTUSAN MEMAHAMI ISYARAT ADAT',
  'JAWABAN RATU CIK SIMA',
  'UTUSAN MENERIMA JAWABAN',
  'KEMBALI KE EMPANG KUALA',
  'KABAR YANG MEMBAWA AMARAH'
];
const required = ['visual','shot','motion','lighting','transition','narration','narrationLanguage','renderMethod','bgm','ambience','sfx','foley','mix','referenceRequirements'];
const titles = new Set();
const methods = { 'Ingredient to Video': 0, 'Frame-to-Frame': 0 };
let totalSeconds = 0;
let dialogueCount = 0;

pkg.clips.forEach((clip, index) => {
  const n = index + 1;
  assert.equal(Number(clip.number), n, `Clip ${n}: numbering must be sequential`);
  assert.equal(Number(clip.duration), 10, `Clip ${n}: duration must be 10 seconds`);
  assert.equal(clip.title, expectedTitles[index], `Clip ${n}: title must match the approved Master Storyline exactly`);
  totalSeconds += Number(clip.duration);
  assert.ok(clip.title?.trim(), `Clip ${n}: missing title`);
  assert.ok(!titles.has(clip.title), `Clip ${n}: duplicate title`);
  titles.add(clip.title);

  for (const field of required) assert.ok(String(clip[field] ?? '').trim(), `Clip ${n}: missing ${field}`);
  assert.ok(Array.isArray(clip.referenceRequirements) && clip.referenceRequirements.length > 0, `Clip ${n}: every clip must have explicit reference requirements`);
  assert.equal(clip.narrationVoice, '', `Clip ${n}: narration voice must remain unassigned until producer selects it`);
  assert.ok(['Ingredient to Video','Frame-to-Frame'].includes(clip.renderMethod), `Clip ${n}: invalid render method`);
  assert.doesNotMatch(clip.mix, /Charon|Bella|Matilda|Will|Daniel/i, `Clip ${n}: narrator voice must not be hard-coded into Flow audio mix`);
  assert.match(clip.mix, /suara narator belum dipilih/i, `Clip ${n}: narration voice must remain producer-selected`);
  assert.match(clip.bgm, /BELUM DISETUJUI/i, `Clip ${n}: unapproved BGM must remain unassigned`);
  assert.doesNotMatch(clip.bgm, /gambus|rebab|bebano|gong/i, `Clip ${n}: do not invent BGM instrumentation or arrangement before approval`);
  for (const ref of clip.referenceRequirements) assert.ok(ref.kind && ref.title && ref.status, `Clip ${n}: reference item needs kind, title, and verification status`);
  methods[clip.renderMethod]++;
  if (clip.renderMethod === 'Frame-to-Frame') assert.ok(clip.frameReference?.trim(), `Clip ${n}: missing source frame`);

  const cast = clip.characterNames ?? [];
  const speakers = clip.voiceCharacterNames ?? [];
  assert.ok(Array.isArray(cast) && Array.isArray(speakers), `Clip ${n}: cast/voice lists must be arrays`);
  if (String(clip.dialogue ?? '').trim()) {
    dialogueCount++;
    assert.equal(speakers.length, 1, `Clip ${n}: dialogue must have exactly one assigned speaker`);
    assert.ok(cast.includes(speakers[0]), `Clip ${n}: speaker must be present in scene cast`);
    assert.ok(expectedVoices[speakers[0]], `Clip ${n}: unknown speaker voice mapping`);
    assert.ok(String(clip.dialogue).includes(expectedVoices[speakers[0]]), `Clip ${n}: dialogue label must name the approved voice preset`);
  } else {
    assert.equal(speakers.length, 0, `Clip ${n}: silent clip must not have a voice mapping`);
  }

  if (cast.includes('Utusan Pangeran')) {
    assert.match(clip.visual, /hijau tua/i, `Clip ${n}: Utusan wardrobe must be dark green`);
    assert.match(clip.visual, /emas/i, `Clip ${n}: Utusan wardrobe must include gold embroidery`);
  }
  if (cast.includes('Pangeran Empang Kuala')) {
    assert.match(clip.visual, /marun/i, `Clip ${n}: Pangeran wardrobe must remain maroon`);
  }
});

assert.equal(totalSeconds, 200, 'Episode 2 total runtime must be 200 seconds');
assert.equal(methods['Frame-to-Frame'], 8, 'Expected eight Frame-to-Frame clips');
assert.equal(methods['Ingredient to Video'], 12, 'Expected twelve Ingredient clips');
assert.equal(dialogueCount, 9, 'Expected nine dialogue clips');
assert.equal(pkg.clips.reduce((sum, clip) => sum + clip.referenceRequirements.length, 0), 70, 'Expected structured reference mapping including Episode 2 Utusan wardrobe locks');
assert.equal(pkg.clips.filter(clip => (clip.characterNames||[]).includes('Utusan Pangeran')).length, 15, 'Utusan appears in 15 Episode 2 clips');
for (const clip of pkg.clips.filter(clip => (clip.characterNames||[]).includes('Utusan Pangeran'))) {
  assert.ok(clip.referenceRequirements.some(ref => ref.kind === 'costume' && /hijau tua bersulam emas/i.test(ref.title)), `Clip ${clip.number}: missing explicit dark-green Utusan costume reference`);
}

const visual = pkg.clips.map(c => c.visual).join('\n');
assert.match(pkg.clips[0].visual, /TERTUTUP/i, 'Clip 01 must show the closed tepak as the entrusted prop');
assert.match(pkg.clips[9].visual, /tetap tertutup/i, 'Clip 10 must keep tepak closed');
assert.match(pkg.clips[10].visual, /tepak tetap tertutup/i, 'Clip 11 must keep tepak closed');
assert.match(pkg.clips[11].visual, /tepat tujuh combol/i, 'Clip 12 must reveal exactly seven combol');
assert.match(pkg.clips[11].visual, /pinang dan gambir/i, 'Largest combol must contain pinang and gambir');
assert.match(pkg.clips[11].visual, /enam combol kecil kosong/i, 'Six smaller combol must remain empty');
assert.match(pkg.clips[17].shot, /Utusan/i, 'Clip 18 shot must center the departing Utusan');
assert.doesNotMatch(pkg.clips[17].shot, /Ratu tetap terbaca/i, 'Clip 18 must not include Ratu in the shot');

console.log('Episode 2 package validation PASSED');
console.log(JSON.stringify({ clips: pkg.clips.length, seconds: totalSeconds, dialogueCount, methods }, null, 2));

assert.ok(appSource.includes('AMBIGU — lebih dari satu gambar cocok'), 'Reference guide must not auto-select ambiguous scene assets');
assert.ok(appSource.includes('TIDAK ADA Kecocokan yang cukup spesifik') || appSource.includes('TIDAK ADA KECocokan yang cukup spesifik'), 'Reference guide must hold when no sufficiently specific asset match exists');
assert.ok(appSource.includes('approvedMatches.length===1'), 'Reference guide must require a unique approved character image');
