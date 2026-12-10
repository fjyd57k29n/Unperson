# Ending and credits editing guide

The day 0–10 campaign now has three conclusions. Existing saves remain compatible.

## Routes (spoilers)

- **Ending 1: Tomorrow, again.** Before the van scene on Day 10, suspicion must be 45 or less, the player must not be a network member, and they must not have left their account in the envelope. The player goes home to an indefinite routine without entering Room 101.
- **Ending 2: Rewritten.** Other routes enter Room 101. Answering Love Big Brother at the final question results in reprogramming and readmission.
- **Secret ending: No final answer.** Wait 30 seconds of visible, unpaused game time at the final question. The fatal Stop breathing choice appears only at zero. An abstract six-letter memory minigame accepts keyboard A/S/D/F or matching button clicks. Wrong inputs can be retried; there are no physical breathing instructions. The room darkens, then fades to black, followed by a closing text scene and credits.

Ending 1 and 2 run 28-second synchronized closing sequences before credits roll automatically. The secret ending shows its final card for 16 seconds. The credit roll lasts 48 seconds, can be finished early, and pauses in the menu or a hidden window. After credits, the game returns automatically to the title. The completed record remains saved and can be loaded to replay the ending.

## Files

- `endgame.js`: route eligibility, final question, countdown, key sequence, and three epilogues.
- `credits.js`: names and acknowledgments in `gameCredits`, plus credit timing and roll.
- `game.css`: final clock, fade, key prompts, and credits styling. Reduced-motion mode uses a readable scroll area.
- `game.js`: integration with story progression, save migration, and inputs.

Credits now name Michael Bolorkhuu and Maximilian Egdorf for playtesting. Credits also name Jack Jones for concept and creative direction, disclose ChatGPT programming assistance and AI scene artwork, acknowledge George Orwell’s Nineteen Eighty-Four as literary inspiration, and thank playtesters generally. Replace that general line with names only after confirming how those people want to be credited. Add music, sound, fonts, or external asset credits when they are actually used. Runtime license notices remain in the Windows runtime folder.

Credits do not claim endorsement or affiliation. This is an independent work of fiction.
