import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../js/app.js', import.meta.url), 'utf8');

test('the app has six main pages and five bottom navigation items', () => {
  assert.equal((html.match(/class="view(?: active)?"/g) || []).length, 6);
  assert.equal((html.match(/class="nav-item/g) || []).length, 5);
});

test('the interface has no CEFR or collection navigation', () => {
  assert.doesNotMatch(html, /CEFR|A1|A2|B1|B2|Collections|collection/i);
});

test('the library uses bounded rendering and retains individual and batch deletion', () => {
  assert.match(app, /libraryLimit=100/);
  assert.match(app, /slice\(0,libraryLimit\)/);
  assert.match(html, /id="loadMoreWords"/);
  assert.match(app, /data-delete-import-batch/);
  assert.match(app, /data-delete=/);
});

test('CSV import remains in the Library and imported batches remain in Settings', () => {
  assert.match(html, /id="importCsvOpen"/);
  assert.match(html, /id="importCsv"/);
  assert.match(html, /id="importBatchList"/);
});

test('practice visibility depends on available imported data', () => {
  assert.match(app, /function renderPracticeAvailability\(\)/);
  assert.match(app, /import \{[^}]*inferPartOfSpeech[^}]*\} from '\.\/challenges\.js'/);
  assert.match(app, /new Set\(words\.filter\(w=>String\(w\.translation/);
  assert.match(app, /pluralOptions\(w,words\)\.length>=3/);
  assert.match(app, /buildVerbQuestions\(buildVerbBank\(words\)\)/);
});

test('the redesigned pages remove redundant home shortcuts and library filters', () => {
  assert.doesNotMatch(html, /home-links|categoryFilter|favoritesOnly/);
  assert.match(html, /id="wordSearch"/);
  assert.match(html, /id="addWordOpen"/);
  assert.match(html, /id="importCsvOpen"/);
  assert.match(html, /id="progressDue"/);
});

test('V3.8.0 exposes live Phonon voice previews, voice selection and cache deletion', async () => {
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const app=await readFile(new URL('../js/app.js',import.meta.url),'utf8');
 const manager=await readFile(new URL('../js/voice-manager.js',import.meta.url),'utf8');
 for(const id of ['nele','anton','zoey','easton'])assert.ok(html.includes('data-voice-preview="'+id+'"'));
 assert.match(html,/id="downloadVoiceModels"/);assert.match(html,/id="deleteVoiceModels"/);
 assert.match(app,/downloadSelectedVoices/);assert.match(app,/deleteDownloadedVoices/);
 assert.match(app,/speakNeural\(voice,text/);assert.match(manager,/deleteAllNeuralVoices/);
 assert.doesNotMatch(html,/assets\/voice-samples\/.*\.ogg/);
});
test('V3.6.2 keeps the home dashboard separate from a full-screen flip-card review', () => {
  assert.match(html, /id="studyCardInner"/);
  assert.match(html, /class="study-card-face study-card-front"/);
  assert.match(html, /class="study-card-face study-card-back"/);
  assert.match(html, /id="endReview"/);
  assert.match(app, /classList\.toggle\('reviewing',hasCurrent\)/);
  assert.match(app, /classList\.add\('is-flipped'\)/);
  assert.match(app, /card-swipe-out/);
});

test('V3.6.2 includes tactile interaction states and respects reduced-motion preferences', async () => {
  const css = await readFile(new URL('../css/app.css', import.meta.url), 'utf8');
  assert.match(css, /rotateY\(180deg\)/);
  assert.match(css, /cardSwipeLeft/);
  assert.match(css, /cardSwipeRight/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /reviewing-session \.bottom-nav/);
});


test('review ratings are outside the flip-card and available before revealing the answer', () => {
  const sceneEnd = html.indexOf('</div>', html.indexOf('<div class="study-card-scene">'));
  const panel = html.indexOf('class="review-rating-panel"');
  assert.ok(panel > html.indexOf('class="study-card-scene"'));
  assert.ok(panel > html.indexOf('</div>\n        </div>', html.indexOf('<div class="study-card-scene">')));
  assert.match(html, /id="ratingPrompt"/);
  assert.match(html, /id="ratingHelp"/);
});

test('review rating labels and descriptions are selected from the active algorithm', () => {
  assert.match(app, /ratingButtonInfo\(w,rating,method\)/);
  assert.match(app, /Did you remember this word\\?/);
  assert.match(app, /How well did you remember\?/);
});


test('Leitner review presents two outcomes while SM-2 presents four ratings', () => {
  assert.match(app, /button\.hidden=method==='leitner' && !\['again','good'\]\.includes\(rating\)/);
  assert.match(app, /leitner-rating-grid/);
  assert.match(html, /data-rating="again"/);
  assert.match(html, /data-rating="good"/);
  assert.match(html, /data-rating="hard"/);
  assert.match(html, /data-rating="easy"/);
});


test('imported CSV batches can be exported and safely updated by stable ID', async () => {
 const db=await readFile(new URL('../js/db.js',import.meta.url),'utf8');
 assert.match(app,/data-export-import-batch/);assert.match(app,/data-update-import-batch/);
 assert.match(app,/function updateImportBatch/);assert.match(app,/row\.id/);
 assert.match(app,/Duplicate word in CSV/);assert.match(app,/already exists outside this batch/);
 assert.match(db,/function replaceImportBatch/);assert.match(db,/transaction\(stores, 'readwrite'\)/);
});
test('failed Phonon playback does not silently switch to a system voice',()=>{assert.match(app,/No voice fallback was used/);assert.match(app,/This voice is not downloaded yet/);});

test('Stories provides a personal library, DOCX/TXT import, interactive reader and independent progress stores', async () => {
 const db=await readFile(new URL('../js/db.js',import.meta.url),'utf8');
 const stories=await readFile(new URL('../js/stories.js',import.meta.url),'utf8');
 assert.match(html,/data-nav="stories"/);assert.match(html,/id="storyLoadRepository"/);assert.match(html,/id="storyImportFile"/);
 assert.match(app,/function openStoryChapter/);assert.match(app,/function showStoryWord/);assert.match(app,/function playStorySentences/);
 assert.match(db,/createObjectStore\('storyProgress'/);assert.match(db,/createObjectStore\('storyEncountered'/);
 assert.match(stories,/export function parseStoryText/);assert.match(stories,/export async function extractDocxText/);
 assert.match(app,/storyProgress/);assert.match(app,/storyEncountered/);
});

test('Stories has explicit continuous narration controls and playback state',()=>{
 for(const id of ['storyPlayPause','storyRepeatSentence','storyStop','storyPlaybackStatus'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(!html.includes('id="storyPlayAll"'));
 assert.ok(app.includes('new SpeechSynthesisUtterance(text)'));
 assert.ok(app.includes('u.onboundary'));
 assert.ok(app.includes('speechSynthesis.pause()'));
 assert.ok(app.includes('speechSynthesis.resume()'));
 assert.doesNotMatch(app,/waitStory\\(560,token\\)/);
 assert.ok(app.includes("speakNeuralSegments(voice,plan.segments,rate,event"));
});
test('Story vocabulary popups remove universal underlines and support dictionary-form confirmation',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.ok(css.includes('.story-word { border:0 !important; text-decoration:none !important'));
 assert.ok(app.includes('function findStoryVocabularyEntry'));
 assert.ok(app.includes('dictionaryHref(key)'));
 assert.ok(app.includes('id="storyWordLemma"'));
 assert.ok(app.includes('This dictionary form is already in your vocabulary'));
 assert.ok(app.includes('showStoryWord(w.dataset.storyWord,w)'));
});


test('Stories vocabulary lookup normalizes punctuation and matches inflected forms against stored lemmas',()=>{
 assert.match(app,/normalize\('NFC'\)/);
 assert.match(app,/function storyLookupForms/);
 assert.match(app,/STORY_IRREGULAR_FORMS/);
 assert.match(app,/storyGeneratedForms/);
 assert.match(app,/storyFieldForms/);
 assert.match(app,/presentEr/);
});
test('Story word popups render before optional encounter tracking and support English translation fields',()=>{
 assert.match(app,/info\.hidden=false;info\.style\.display='block'/);
 assert.match(app,/entry\?\.translation_en/);
 assert.match(app,/Could not save story word encounter/);
});
test('Story playback has no artificial paragraph delay',()=>{
 assert.doesNotMatch(app,/waitStory\(560,token\)/);
});


test('Stories narrates a chapter as one continuous utterance with global sentence offsets',()=>{
 assert.match(app,/currentStoryNarrationText=currentStoryChapter\.paragraphs\.join/);
 assert.match(app,/globalStart:globalOffset/);
 assert.match(app,/speakSystemStoryParagraph\(plan.text,plan.startOffset,token\)/);
 assert.doesNotMatch(app,/for\(let pi=first\.paragraphIndex/);
 assert.doesNotMatch(app,/waitStory\(/);
});
test('Stories vocabulary matching checks saved forms and common irregular and regular German verb forms',()=>{
 assert.match(app,/STORY_IRREGULAR_FORMS/);
 assert.match(app,/gegangen/);
 assert.match(app,/function storyGeneratedForms/);
 assert.match(app,/presentEr/);
});
test('Story word popup closes on outside tap and Escape without closing when tapped inside',()=>{
 assert.match(app,/document\.addEventListener\('pointerdown'/);
 assert.match(app,/!wordPopup\.contains\(event\.target\)/);
 assert.match(app,/event\.key==='Escape'/);
 assert.match(app,/wordPopup\.addEventListener\('pointerdown'.*stopPropagation/);
});


test('Story Phonon narration uses a continuous plain-text stream without paragraph newline tokens',()=>{
 assert.match(app,/currentStoryNarrationText=currentStoryChapter\.paragraphs\.join\(' '\)/);
 assert.match(app,/globalOffset\+=p\.length\+1/);
 assert.doesNotMatch(app,/currentStoryNarrationText=currentStoryChapter\.paragraphs\.join\('\\n\\n'\)/);
});
test('Separable verb particles are not matched as standalone vocabulary words',()=>{
 const start=app.indexOf('function normaliseStoryWord'),end=app.indexOf('function closeStoryWordPopup',start);
 const findFactory=new Function('words','stripArticle',app.slice(start,end)+';return findStoryVocabularyEntry');
 const separableVerb={german:'auffordern',presentEr:'fordert auf',partOfSpeech:'verb'};
 const findEntry=findFactory([separableVerb],value=>String(value||'').replace(/^(der|die|das)\s+/i,''));
 assert.equal(findEntry('Auf'),null);
 assert.equal(findEntry('auffordern'),separableVerb);
 assert.equal(findEntry('fordert auf'),separableVerb);
});


test('flashcards automatically speak the front and ordered back sequence, and stop playback on rating',()=>{
 assert.match(app,/function playStudySequence\(sequence\)/);
 assert.match(app,/playStudySequence\(\[\[studyPronunciationText\(w\),'de'\]\]\)/);
 assert.match(app,/playStudySequence\(\[\[currentWord\?\.example,'de'\],\[currentWord\?\.translation,'en'\]\]\)/);
 assert.match(app,/async function rateWord\(rating\)[\s\S]*?stopStudySpeech\(\)/);
 assert.match(app,/function stopStudySpeech\(\)[\s\S]*?speechSynthesis\.cancel\(\)[\s\S]*?stopNeuralSpeech\(\)/);
 assert.doesNotMatch(app,/playStudySequence\(\[\[currentWord\?\.exampleEn/);
});

test('flashcard editing preserves the active card, schedule and audio state',()=>{
 assert.match(html,/id="studyEditWord"/);assert.match(html,/id="wordEditorDialog"/);
 assert.match(app,/const editingCurrent=!!currentWord&&currentWord\.id===id/);
 assert.match(app,/studyQueue=studyQueue\.map\(item=>item\.id===id\?w:item\)/);
 assert.match(app,/showStudyWord\(\{autoplay:false,preserveFace:true\}\)/);
 assert.match(app,/await put\('words',w\)/);
});

test('library search remains at 16px on mobile focus to prevent iOS zoom',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(css,/#wordSearch\.search-field[^}]*font-size:16px/);
 assert.match(css,/#wordSearch\.search-field:focus[^}]*font-size:16px/);
});

test('noun flashcard autoplay and manual pronunciation share the article-aware speech text',()=>{
 assert.match(app,/studyPronunciationText\(w\)/);
 assert.match(app,/studyPronunciationText\(currentWord\|\|\{\}\)/);
});

test('vocabulary editor keeps every present-tense conjugation in a compact Person/Präsens table',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(html,/<table class="verb-conjugation-table">/);
 assert.match(html,/<th scope="col">Person<\/th><th scope="col">Präsens<\/th>/);
 for(const id of ['fieldPresentIch','fieldPresentDu','fieldPresentEr','fieldPresentWir','fieldPresentIhr','fieldPresentSie'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(css,/\.verb-conjugation-table/);
});

test('editor inputs and textareas retain a non-zooming 16px focus size',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(css,/#wordEditorDialog input\.field[^}]*font-size:16px/);
 assert.match(css,/#wordEditorDialog textarea\.field[^}]*font-size:16px/);
 assert.match(css,/#wordEditorDialog select\.field[^}]*font-size:16px/);
 assert.match(css,/#wordEditorDialog input\.field:focus[^}]*transform:none/);
});

test('flashcard edit control occupies a dedicated toolbar row above vocabulary content',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 const back=html.slice(html.indexOf('class="study-card-face study-card-back"'),html.indexOf('</section>',html.indexOf('class="study-card-face study-card-back"')));
 assert.ok(back.indexOf('study-card-back-tools')<back.indexOf('id="studyAnswer"'));
 assert.match(css,/\.study-card-back-tools\{display:flex/);
 assert.doesNotMatch(css,/\.study-card-back-tools\{position:absolute/);
});

test('learning sessions checkpoint the remaining queue atomically and restore after reload',async()=>{
 const db=await readFile(new URL('../js/db.js',import.meta.url),'utf8'),study=await readFile(new URL('../js/study-session.js',import.meta.url),'utf8');
 assert.match(app,/restoreStudySession\(savedSession,words\)/);assert.match(app,/checkpointStudySession\(activeStudySession/);
 assert.match(db,/transaction\(stores, 'readwrite'\)/);assert.match(db,/objectStore\('sessions'\)\.delete\('active-study-session'\)/);assert.match(db,/objectStore\('sessions'\)\.put\(sessionRecord\)/);
 assert.match(study,/export function createStudySession/);assert.match(study,/export function restoreStudySession/);
});
test('re-rendering the Home view does not replay or replace the active flashcard',()=>{
 assert.match(app,/if\(hasCurrent&&\$\('studyCard'\)\.dataset\.wordId!==String\(currentWord\.id\)\)showStudyWord\(\)/);
 assert.match(app,/studyRatingInFlight/);assert.match(app,/This vocabulary entry is no longer available/);
});
test('daily activity chart counts only completed vocabulary reviews and labels the quantity',()=>{
 assert.match(app,/for\(const log of logs\)if\(log\.type==='review'&&log\.date\)/);assert.match(app,/\$\{x\.n\} reviews on \$\{x\.date\}/);assert.match(app,/\$\{x\.n\} reviews/);
});
test('flashcard Präsens uses a two-row six-column table and adaptive word sizing',async()=>{
 const flash=await readFile(new URL('../js/flashcard.js',import.meta.url),'utf8'),css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(app,/flashcard-conjugation-table/);assert.match(flash,/export function presentConjugationColumns/);assert.match(app,/function fitStudyWord/);assert.match(app,/requestAnimationFrame\(fitStudyWord\)/);assert.match(css,/\.flashcard-conjugation-table/);
});
test('Stories provides persistent read/listen modes and adjustable text size',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 for(const id of ['storyReadingMode','storyListeningMode','storyTextSmaller','storyTextLarger','storyTextSize'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(app,/function applyStoryReaderPreferences/);assert.match(app,/setSetting\('storyTextSize',size\)/);assert.match(app,/setSetting\('storyReadingMode',mode\)/);assert.match(css,/\.story-reader\.reading-mode \.story-audio-toolbar/);
});
test('Stories highlights existing Library vocabulary while preserving clickable word lookup',()=>{
 assert.match(app,/findStoryVocabularyEntry\(m\[0\]\)/);assert.match(app,/known\?' in-library'/);assert.match(app,/function getStoryVocabularyIndex/);
});
test('progress distribution is a balanced two-column grid',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');assert.match(css,/\.method-snapshot\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});

test('starting a learning session is guarded against rapid repeated taps',()=>{assert.match(app,/studyStartInFlight/);assert.match(app,/if\(studyRatingInFlight\|\|studyStartInFlight\|\|currentWord\)return/);});


test('flashcard editor save restores focus to its edit control without suppressing card keyboard focus',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(app,/if\(editingCurrent\)requestAnimationFrame\(\(\)=>\{const trigger=\$\('studyEditWord'\);if\(trigger\?\.isConnected\)trigger\.focus\(\{preventScroll:true\}\);\}\)/);
 assert.match(app,/showStudyWord\(\{autoplay:false,preserveFace:true\}\)/);
 assert.match(css,/\.study-card:focus-visible\\s*\\{\\s*outline:\\s*2px solid var\\(--accent\\)/);
 assert.match(css,/#studyEditWord:focus-visible\{outline:2px solid var\(--accent\)/);
 assert.doesNotMatch(css,/\.study-card:focus-visible\{outline:none/);
});

test('Stories paragraphs use German-aware book-style justified alignment',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(app,/<p lang="de">/);
 assert.match(css,/\.story-paragraph p\{[^}]*text-align:justify/);
 assert.match(css,/text-justify:inter-word/);
 assert.match(css,/hyphens:auto/);
});

test('Progress activity chart reserves vertical space for its title and numeric labels',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(css,/\.progress-section h2\{margin-bottom:20px\}/);
 assert.match(css,/\.activity-chart\{height:150px;min-height:150px/);
 assert.match(css,/\.activity-column i\{max-height:calc\(100% - 40px\)\}/);
});

test('Vocabulary Status uses a semantic two-column Category and Words table',async()=>{
 const css=await readFile(new URL('../css/app.css',import.meta.url),'utf8');
 assert.match(app,/<table class="status-table"><thead><tr><th scope="col">Category<\/th><th scope="col">Words<\/th>/);
 assert.match(app,/class="status-category-link" data-distribution-index=/);
 assert.match(css,/\.status-table\{width:100%;border-collapse:collapse;table-layout:fixed/);
 assert.match(css,/\.status-table td:last-child\{font-variant-numeric:tabular-nums\}/);
});
