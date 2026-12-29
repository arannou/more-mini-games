# Decisions — first playable slice (2026-12-28)

Related stories: MG-001, MG-002, MG-003, and the next ones in the backlog.
Write after "Answer:". Where a current choice is given, it stays until you
answer otherwise.

1. Is this toolchain fine: npm, Vite and Vitest, with no linter yet?
   Current choice: yes. Should ESLint be added?

   Answer: Yes, keep npm, Vite and Vitest, and add ESLint.

2. Level 1 arrows fly in a perfectly straight horizontal line, and how long the
   bow is drawn changes nothing. Should arrows drop with distance, or fly
   further when drawn longer?

   Answer: No, keep arrows straight. Draw time has no effect.

3. Opening the menu freezes the game, and so does hiding the page. Is that
   right? MG-002 leaves pausing out of scope.

   Answer: Yes.

4. Quitting during a level asks for confirmation, but quitting from the result
   screen does not. Is that right?

   Answer: Yes.

5. The browser's Back button leaves the site, even during a game. Should it
   instead go back one screen, with the quit confirmation during a game?

   Answer: Yes, Back goes back one screen, with the quit confirmation during a game.

6. There is no way to aim or shoot with a keyboard. Is one needed?

   Answer: Yes. Tracked in
   [MG-013](../specifications/features/backlog/MG-013-play-bow-and-arrow-with-a-keyboard.md).

7. MG-004: after level 1 is complete, does level 2 start by itself, or after
   the player presses a "Next level" button?

   Answer: With a "Next level" button.

8. MG-004: "arrows are added to your bag up to 15" is read as a refill to 15
   arrows before each level. Is that right?

   Answer: Yes, a refill to 15 arrows before each level.

9. MG-005 and MG-006: high scores need a signed-in account. Which service
   should store accounts and scores (for example Firebase)? "Google Play"
   sign-in works on Android only: what should the web and iOS use?

   Answer: Firebase. Focus on Google sign-in for now; Apple users will come later.

10. MG-008: which sound settings are needed (mute, volume, music, effects), and
    are they kept between launches?

    Answer: Mute and one volume slider, kept on the device between launches.
