## Deutsch Meister 3.16.0

### What's new in 3.16.0

- Fixed flashcard editor focus restoration after saving; the outer card no longer receives the unintended focus outline, while accessible keyboard focus indicators are retained.
- Stories paragraphs use German-aware full justification and automatic hyphenation for a more book-like reading experience.
- Progress Activity chart spacing and bar sizing now reserve clear space below the title and keep numeric labels visible.
- Vocabulary Status now uses a semantic Category / Words table with consistently aligned counts and working category drill-down.

## What's new in 3.15.0

- Learning sessions save the remaining queue and current position in IndexedDB. A refresh or interruption restores the same SM-2/Leitner session; the review schedule, review log and next-card checkpoint commit atomically.
- Repeated Home renders no longer reinitialize or replay the current card. Rating is guarded against duplicate submissions, and a missing vocabulary record pauses the session instead of silently skipping it.
- Daily Activity counts completed vocabulary review records only and displays each day's numeric review count. Quiz and other log events no longer inflate the chart; historical review logs are retained.
- Progress distribution uses an aligned two-column layout.
- Flashcard verb Präsens forms appear in a compact two-row table with six pronoun columns.
- Flashcard vocabulary typography shrinks only when a word exceeds the available card width; short and ordinary words retain the default size.
- Stories adds persistent Read and Listen modes, adjustable 14–24 px text size, and bold clickable highlighting for words found in the personal Library, including supported inflected forms.

## What's new in 3.14.0

- Flashcards pronounce nouns together with their grammatical article (for example, “das Buch”); other parts of speech are pronounced without an article. The same rule applies to automatic playback and the speaker button.
- Every vocabulary editor input, select and textarea uses a stable 16px text size and no focus scaling, preventing iPhone Safari zoom while keeping dimensions consistent.
- The flashcard edit shortcut now has its own reserved toolbar row, separate from meanings, examples and grammar details.
- Verb present-tense forms are arranged in a compact two-column Person / Präsens table. Existing field IDs and save behaviour are preserved, so imported vocabulary and learning history are unaffected.

## What's new in 3.13.0

- Flashcards automatically pronounce the German word when a new card appears. Flipping the card plays the German example sentence first, followed by the English word meaning; grammatical details are not narrated.
- Any review rating immediately cancels active System or Phonon playback before the next card appears.
- The back of each flashcard has an edit shortcut. It opens the existing vocabulary editor in a modal; saving updates the current card and library while preserving its ID, schedules and review history. The same card remains active and its audio is not restarted. Cancel leaves the saved entry untouched.
- The Library search field uses a 16px focus size to prevent iOS Safari's automatic input zoom.

# Deutsch Meister 3.9.0

## What's new in 3.9.0

- Added a personal Stories library with DOCX and plain-text import. The repository story `Deutsc_geschafte.docx` can be loaded directly from the app.
- Detects `Teil` and `Kapitel` headings and preserves paragraph boundaries.
- Added tap-to-look-up words, personal-vocabulary matching, pronunciation, paragraph and sentence playback, adjustable speed and spoken-sentence highlighting.
- Tracks encountered words, reading position and completed chapters in separate IndexedDB stores. Story activity never changes Leitner or SM-2 review dates, schedules or review history.
- Existing vocabulary and review stores remain untouched; IndexedDB is upgraded additively.


Deutsch Meister is an offline-first German vocabulary PWA. It contains no bundled vocabulary: learners add words manually or import their own CSV/TSV files.

## What's new in 3.8.0

- Imported CSV batches can be exported with stable word IDs, corrected and updated in place.
- Retained entries keep their IDs, Leitner and SM-2 schedules, review logs and batch metadata. New entries get fresh schedules; removed entries are shown for confirmation and their review logs are deleted only after confirmation.
- Batch updates detect duplicate German words, duplicate IDs, IDs from other batches and collisions with words outside the selected batch before any changes are saved.
- Batch updates write vocabulary changes and remove linked logs in one IndexedDB transaction.
- Settings now tests each Phonon voice through the same on-device model, speaker embedding and playback path used for normal pronunciation.
- Selected Phonon voices no longer silently fall back to browser speech. Choose System voice explicitly when you want the browser's speech engine.

## Phonon pronunciation

Four on-device voices are available: Nele and Anton (German), Zoey and Easton (US English). Neural downloads are user-initiated. The shared multilingual q8 model is downloaded once; only selected voice embeddings are loaded. Downloaded model and voice files can be deleted without affecting vocabulary or learning progress.

The runtime is vendored locally so its JavaScript and WebAssembly files are available offline after the app shell has been installed.

### Install the local Phonon runtime

Node.js 20+ is recommended. From the repository root:

```bash
npm install
npm run vendor:phonon
```

This copies the exact pinned `phonon-tts@0.4.2` package, including its WebAssembly modules and licence notices, into `vendor/phonon-tts`. Commit that generated directory when preparing the static GitHub Pages release. The script refuses to vendor a different runtime version.

The Phonon 40M multilingual checkpoint and voice embeddings are stored in `models/phonon`. The model is CC BY-NC 4.0 and must not be used commercially without appropriate permission. See `PHONON-LICENSE-NOTICE.md` and `PHONON-RUNTIME-NOTICE.md`.

## Build automation

GitHub Actions runs the syntax checks and automated regression suite on pushes to `main`. The release checks also verify the vendored Phonon runtime and required WebAssembly assets.

## Existing learning features

The two learning methods retain independent schedules for every word. Leitner uses five boxes (1, 2, 4, 7 and 14 days); Forgot returns a word to Box 1 and Remembered advances one box. Classic SM-2 uses Again=1, Hard=3, Good=4, Easy=5; successful intervals begin at 1 day and 6 days, then use the updated ease factor. Due dates use local calendar dates.

The app continues to use the existing IndexedDB database, vocabulary, review history, CSV/TSV import/export, JSON backup/restore, challenges, quizzes, deletion, progress and PWA features. The pronunciation migration does not intentionally modify vocabulary or scheduler data.

## Run locally

Serve this folder from localhost or HTTPS; do not open `index.html` as a `file://` URL.

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Automated checks

```bash
npm test
```

Tests are source-level and mocked checks; they do not prove actual audio generation on a physical device. Before release, run the vendor command, run the full suite, then test a fresh install, cached offline startup, voice switching, deletion and playback on iPhone Safari/iOS 26. No iPhone 16 / iOS 26 verification is claimed until that test has actually been performed.

## Session recovery and reading preferences

Active flashcard sessions are checkpointed in IndexedDB after every successfully saved review. If the app reloads unexpectedly, it restores the remaining queue and the original review method. The schedule, review log and session checkpoint are written atomically. Stories reading mode and text size are saved as user settings.

## 3.16.0 validation scope

The regression suite covers flashcard editor focus restoration, German justified story typography, Progress chart geometry and the semantic Vocabulary Status table. Automated checks do not replace a final visual check in desktop browsers and iPhone Safari; the flashcard editor return-focus behaviour should be confirmed on the target iPhone before treating the reported device-specific border as fully resolved.
