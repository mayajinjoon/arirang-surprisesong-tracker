import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTourModel, canonicalSongKey, isFirstAppearance, projectPoint } from '../app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/tour.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const model = buildTourModel(data);

assert.match(html, /https:\/\/www\.tiktok\.com\/@mayajoonofficial/, 'TikTok profile link must be present on the opening page');
assert.match(html, /rel="noopener noreferrer"/, 'External TikTok link must not retain opener access');

// Compare the model against the canonical dataset instead of freezing live tour totals.
assert.equal(model.shows.length, data.dataset.totalShows);
assert.equal(model.completed.length, data.dataset.completedShows);
assert.equal(model.upcoming.length, data.dataset.upcomingShows);
const expectedUniqueSongs = new Set(data.shows.filter(show => show.status === 'completed')
  .flatMap(show => show.surpriseSongs.map(song => canonicalSongKey(song.title))));
assert.equal(model.occurrencesBySong.size, expectedUniqueSongs.size);
assert.equal(model.completed.at(-1).label, data.dataset.completedThroughLabel);
assert.equal(model.completed.at(-1).date, data.dataset.completedThrough);
assert.ok(model.upcoming.every(show => show.surpriseSongs.length === 0), 'future shows must not contain songs');

const bogota1 = model.shows.find(show => show.id === '2026-10-02-bogota-d1');
const bogota2 = model.shows.find(show => show.id === '2026-10-03-bogota-d2');
const lima1 = model.shows.find(show => show.id === '2026-10-07-lima-d1');
const lima2 = model.shows.find(show => show.id === '2026-10-09-lima-d2');
const lima3 = model.shows.find(show => show.id === '2026-10-10-lima-d3');
const santiago1 = model.shows.find(show => show.id === '2026-10-14-santiago-d1');
const santiago2 = model.shows.find(show => show.id === '2026-10-16-santiago-d2');
const santiago3 = model.shows.find(show => show.id === '2026-10-17-santiago-d3');
const buenosAires1 = model.shows.find(show => show.id === '2026-10-21-buenos-aires-d1');
const buenosAires2 = model.shows.find(show => show.id === '2026-10-23-buenos-aires-d2');
const buenosAires3 = model.shows.find(show => show.id === '2026-10-24-buenos-aires-d3');
const saoPaulo1 = model.shows.find(show => show.id === '2026-10-28-sao-paulo-d1');
const saoPaulo2 = model.shows.find(show => show.id === '2026-10-30-sao-paulo-d2');
const saoPaulo3 = model.shows.find(show => show.id === '2026-10-31-sao-paulo-d3');
const kaohsiung1 = model.shows.find(show => show.id === '2026-11-19-kaohsiung-d1');
const kaohsiung2 = model.shows.find(show => show.id === '2026-11-21-kaohsiung-d2');
const kaohsiung3 = model.shows.find(show => show.id === '2026-11-22-kaohsiung-d3');
const bangkok1 = model.shows.find(show => show.id === '2026-12-03-bangkok-d1');
assert.deepEqual(bangkok1.surpriseSongs.map(song => song.title), ['Outro: Love Is Not Over', 'Boyz With Fun']);
assert.equal(isFirstAppearance(model, bangkok1.id, 'Outro: Love Is Not Over'), true);
assert.equal(isFirstAppearance(model, bangkok1.id, 'Boyz With Fun'), false);
assert.deepEqual(bogota2.surpriseSongs.map(song => song.title), ['We Are Bulletproof Pt.2', 'Mikrokosmos']);
assert.deepEqual(lima1.surpriseSongs.map(song => song.title), ['HOME', 'Outro: Wings']);
assert.deepEqual(lima2.surpriseSongs.map(song => song.title), ['Paldogangsan', 'We Are Bulletproof: The Eternal']);
assert.deepEqual(lima3.surpriseSongs.map(song => song.title), ['House of Cards', 'UGH!']);
assert.deepEqual(santiago1.surpriseSongs.map(song => song.title), ['RUN', 'Save ME']);
assert.deepEqual(santiago2.surpriseSongs.map(song => song.title), ['Telepathy', 'Heartbeat']);
assert.deepEqual(santiago3.surpriseSongs.map(song => song.title), ['Jump', 'Spine Breaker']);
assert.deepEqual(buenosAires1.surpriseSongs.map(song => song.title), ['Hold Me Tight', 'Dionysus']);
assert.deepEqual(buenosAires2.surpriseSongs.map(song => song.title), ['Attack on Bangtan', 'Epilogue: Young Forever']);
assert.deepEqual(buenosAires3.surpriseSongs.map(song => song.title), ['Lost', 'BTS Cypher 4']);
assert.deepEqual(saoPaulo1.surpriseSongs.map(song => song.title), ['Black Swan', 'Silver Spoon (Baepsae)']);
assert.deepEqual(saoPaulo2.surpriseSongs.map(song => song.title), ['Airplane Pt.2', 'I NEED U']);
assert.deepEqual(saoPaulo3.surpriseSongs.map(song => song.title), ['Ddaeng', 'BTS Cypher Pt.3: Killer']);
assert.deepEqual(kaohsiung1.surpriseSongs.map(song => song.title), ['DNA', 'Answer: Love Myself']);
assert.deepEqual(kaohsiung2.surpriseSongs.map(song => song.title), ['Sea', 'Boy In Luv']);
assert.deepEqual(kaohsiung3.surpriseSongs.map(song => song.title), ['Embarrassed (Blanket Kick)', 'Boy With Luv']);
assert.equal(isFirstAppearance(model, kaohsiung3.id, 'Embarrassed (Blanket Kick)'), true);
assert.equal(isFirstAppearance(model, kaohsiung3.id, 'Boy With Luv'), false);
assert.equal(isFirstAppearance(model, kaohsiung2.id, 'Sea'), true);
assert.equal(isFirstAppearance(model, kaohsiung2.id, 'Boy In Luv'), false);
assert.equal(isFirstAppearance(model, kaohsiung1.id, 'DNA'), false);
assert.equal(isFirstAppearance(model, kaohsiung1.id, 'Answer: Love Myself'), true);
assert.equal(isFirstAppearance(model, saoPaulo3.id, 'Ddaeng'), false);
assert.equal(isFirstAppearance(model, saoPaulo3.id, 'BTS Cypher Pt.3: Killer'), true);
assert.equal(isFirstAppearance(model, saoPaulo2.id, 'Airplane Pt.2'), false);
assert.equal(isFirstAppearance(model, saoPaulo2.id, 'I NEED U'), false);
assert.equal(isFirstAppearance(model, saoPaulo1.id, 'Black Swan'), false);
assert.equal(isFirstAppearance(model, saoPaulo1.id, 'Silver Spoon (Baepsae)'), false);
assert.equal(isFirstAppearance(model, buenosAires3.id, 'Lost'), true);
assert.equal(isFirstAppearance(model, buenosAires3.id, 'BTS Cypher 4'), true);
assert.equal(isFirstAppearance(model, buenosAires2.id, 'Attack on Bangtan'), false);
assert.equal(isFirstAppearance(model, buenosAires2.id, 'Epilogue: Young Forever'), false);
assert.equal(isFirstAppearance(model, buenosAires1.id, 'Hold Me Tight'), true);
assert.equal(isFirstAppearance(model, buenosAires1.id, 'Dionysus'), false);
assert.equal(isFirstAppearance(model, santiago3.id, 'Jump'), false);
assert.equal(isFirstAppearance(model, santiago3.id, 'Spine Breaker'), false);
assert.equal(isFirstAppearance(model, santiago2.id, 'Telepathy'), false);
assert.equal(isFirstAppearance(model, santiago2.id, 'Heartbeat'), true);
assert.equal(isFirstAppearance(model, santiago1.id, 'RUN'), false);
assert.equal(isFirstAppearance(model, santiago1.id, 'Save ME'), false);
assert.equal(isFirstAppearance(model, bogota1.id, "I'm Fine"), true);
assert.equal(isFirstAppearance(model, bogota2.id, 'We Are Bulletproof Pt.2'), false);
assert.equal(isFirstAppearance(model, bogota2.id, 'Mikrokosmos'), false);
assert.equal(isFirstAppearance(model, lima1.id, 'HOME'), false);
assert.equal(isFirstAppearance(model, lima1.id, 'Outro: Wings'), false);
assert.equal(canonicalSongKey('  Spring   Day '), 'spring day');

for (const city of model.cities.values()) {
  const point = projectPoint(city.coordinates.latitude, city.coordinates.longitude);
  assert.ok(point.x >= 0 && point.x <= 1000 && point.y >= 0 && point.y <= 500, `map point out of bounds: ${city.city}`);
}

for (const relative of ['./styles.css','./app.js','./assets/original/maya-pop-purple.jpeg']) {
  assert.ok(html.includes(relative), `missing relative GitHub Pages path: ${relative}`);
}
assert.ok(app.includes('./data/tour.json'), 'dataset URL must remain relative for GitHub Pages');
assert.ok(!/(?:src|href)="\/(?!\/)/.test(html), 'root-absolute asset path breaks project-site deployment');
assert.match(html, /role="tablist"/);
assert.match(html, /aria-live="polite"/);
assert.match(html, /<main id="main">/);
assert.match(html, /class="skip-link"/);
assert.match(css, /@media \(max-width: 560px\)/);
assert.match(css, /@media print/);
assert.match(css, /prefers-reduced-motion/);
assert.match(app, /fetch\(DATA_URL/);
assert.ok(!/fetch\(\s*['"]https?:\/\//.test(app), 'runtime app must not call external services');

console.log('OK — model, functional, accessibility hooks, responsive CSS, print CSS, privacy and GitHub Pages paths');

const bangkok2 = model.shows.find(s => s.label === 'Bangkok D2');
const bangkok3 = model.shows.find(s => s.label === 'Bangkok D3');
assert.deepEqual(bangkok2.surpriseSongs.map(s => s.title), ['Pied Piper', 'Whalien 52', 'Anpanman']);
assert.deepEqual(bangkok3.surpriseSongs.map(s => s.title), ['24/7=Heaven', 'So What']);
assert.equal(isFirstAppearance(model, bangkok3.id, '24/7=Heaven'), true);

const kualaLumpur1 = model.shows.find(s => s.id === '2026-12-12-kuala-lumpur-d1');
assert.deepEqual(kualaLumpur1.surpriseSongs.map(s => s.title), ['Look Here', 'Attack on Bangtan']);
assert.equal(isFirstAppearance(model, kualaLumpur1.id, 'Look Here'), true);
assert.equal(isFirstAppearance(model, kualaLumpur1.id, 'Attack on Bangtan'), false);

const kualaLumpur2 = model.shows.find(s => s.id === '2026-12-13-kuala-lumpur-d2');
assert.deepEqual(kualaLumpur2.surpriseSongs.map(s => s.title), ['Path', 'I NEED U']);
assert.equal(isFirstAppearance(model, kualaLumpur2.id, 'Path'), true);
assert.equal(isFirstAppearance(model, kualaLumpur2.id, 'I NEED U'), false);

const singapore1 = model.shows.find(s => s.id === '2026-12-17-singapore-d1');
assert.deepEqual(singapore1.surpriseSongs.map(s => s.title), ['Let Me Know', "I'm Fine"]);
assert.equal(isFirstAppearance(model, singapore1.id, 'Let Me Know'), true);
assert.equal(isFirstAppearance(model, singapore1.id, "I'm Fine"), false);

const singapore2 = model.shows.find(s => s.id === '2026-12-19-singapore-d2');
assert.deepEqual(singapore2.surpriseSongs.map(s => s.title), ['Coffee', 'Blood Sweat & Tears']);
assert.equal(isFirstAppearance(model, singapore2.id, 'Coffee'), true);
assert.equal(isFirstAppearance(model, singapore2.id, 'Blood Sweat & Tears'), false);

const japan2027 = model.shows.filter(show => show.leg === 'japan-2027');
assert.deepEqual(japan2027.map(show => [show.date, show.label]), [["2027-03-27","Sapporo D1"],["2027-03-28","Sapporo D2"],["2027-04-08","Tokyo D3"],["2027-04-10","Tokyo D4"],["2027-04-11","Tokyo D5"],["2027-04-24","Tokyo D6"],["2027-04-25","Tokyo D7"],["2027-04-27","Tokyo D8"],["2027-04-28","Tokyo D9"]]);
assert.ok(japan2027.every(show => show.status === 'upcoming' && show.surpriseSongs.length === 0 && show.scheduleSourceIds.includes('weverse-japan-2027-additional')));
assert.equal(model.cities.get('Tokyo|JP').shows.length, 9);
