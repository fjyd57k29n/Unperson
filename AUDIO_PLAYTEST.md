# Full-campaign audio update

The approved score and interaction sounds now cover the title, tutorial, Days 1–10, dreams, Room 101 ambience, ending cards, and credits. Music unlocks on a keyboard or pointer interaction. Four-second crossfades taper between arrangements without waiting for a loop to finish. When adjacent scenes use the same arrangement, the music continues without restarting. Daily variants use the actual day number; trusted Jules scenes keep the stable warm cue.

Music and effects levels and mute remain under Menu > Sound and persist independently of save slots. Audio mutes in a hidden window. Decoded audio uses a bounded cache to keep memory use under control during long sessions.

Room 101 uses the already auditioned room tone under the final question. The routine and reprogramming epilogues use the selected audition arrangements and synchronized closing captions; the fatal epilogue fades into silence. Routine and Rewritten credits use the late personal theme; the fatal ending credits remain silent. The approved distant Rewritten mix now uses the user-supplied scream. The approved routine mix and interactive heartbeat/release/impact are also integrated. Ending music and effects use separate buses, so their respective sliders still work.

## Dreams

A wrong submitted radio answer, memory-order choice, door clue, light sequence, object match, letter, or table placement ends that night's dream. Reaching a dead end on the stepping-stone route also loses the dream. Empty radio entries, editing digits, inspecting clues, picking up an object before placing it, and disabled or already-used controls are not wrong answers. The token already spent is not refunded; no memory or recovery bonuses are awarded. Earlier recovered memories and their bonuses remain intact. The loss survives loading a save, and a second attempt is blocked that night. Wake up proceeds to the following day. The first exploration dream has no arbitrary penalty for walking around.

## Testing focus

Try long waits on a scene (at least two loop cycles), quick scene transitions, a trusted Jules conversation late in the campaign, loading saves and switching slots, volume/mute persistence, and a wrong answer in each dream. After a failed dream, compare the Personal file to confirm older memories remain. Existing story saves remain compatible.

## Editing

`audio.js` controls scene mapping and mixing; `audio-assets.js` holds the approved embedded Ogg data. `game.js`, `dream-controls.js`, and `endgame.js` implement the dream-loss rule. `credits.js` retains the named playtesters. Windows packaging is checked on Linux; native playback should still be verified on Windows.

## Automatic ending flow

Routine and Rewritten play their 28-second closing sequences and then roll credits. The secret ending uses an interactive looping heartbeat while the player completes the abstract key sequence, fades through a six-second blackout with the final pulse and impact, shows its closing text for 16 seconds, then rolls credits. No button is required to start credits. Credits finish after 48 seconds and return to the title automatically. Skip credits is optional. The completed record stays in its save slot. Loading it replays its ending; loading a mid-sequence save resumes from its saved elapsed time. Pause and hidden windows stop the cinematic audio and resume at the correct point.
