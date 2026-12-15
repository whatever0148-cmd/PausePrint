# PausePrint

[Watch the captioned walkthrough](https://whatever0148-cmd.github.io/PausePrint/demo.mp4) · [Open the live demo](https://whatever0148-cmd.github.io/PausePrint/)

A local poetry press for InnovArt. The space before a letter becomes part of its shape.

1. Open index.html in a recent browser with scripting enabled. No install or server is needed.
2. Click Start fresh to clear the simulated example. Type a short poem. Wait a moment before an important word.
3. Click Replay. Click Pause or drag the slider to inspect an earlier state.
4. Choose an ink and click Export SVG to download the displayed frame. Move the slider fully right for the finished poem.

The editor remains on the current poem during replay. Editing resumes from that poem. Editing the simulated example retains its study label and timing. Use Start fresh for an original.

## Method

Only input events in the visible textarea create frames. The first edit starts at zero. Later edits use elapsed milliseconds from the previous edit. Leaving the box breaks the timing interval. The first edit on return adds one millisecond for ordering. The program compares matching starts and ends of successive grapheme sequences. The first inserted character receives the gap. Longer pauses increase letter size, spacing and the radius and weight of nearby ellipses. The footer records the remaining characters as vertical marks. Visual strength saturates at 2.4 seconds. Replay uses the full intervals.

## Privacy and limits

No network requests, audio, analytics, key listeners or application storage. Text snapshots including deletions stay in memory for replay until reset or reload. Browser form restoration, keyboard services and downloads are outside the app. The SVG includes the chosen frame as readable text in its title and artwork.

The editor allows 180 UTF16 units. Short lines work best. The print wraps after 16 graphemes, omits blank rows and can split words. Many rows shrink the type. System fonts vary by viewer. Paste, composition and autocorrect can group letters. Repeated letters can make edit positions ambiguous. Deletion timing survives in replay. Large numbers of edits increase memory use. Timing reflects input events and cannot establish intent or emotion.

## Checks

From this folder run `node --test test.js` with Node 24. Tests use built in modules and a simulated document. Browser layout and actual downloads require a manual check.

## Walkthrough credits

The clip uses the app’s own sample data, English captions, Google Gemini text to speech and original instrumental audio. Codex assisted with the script and production.
