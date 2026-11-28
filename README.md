Play at https://quantumsmarts-1415.github.io/book-of-mormon-8bit/ (mobile and desktop).

# The Book of Mormon — an 8-bit chronicle

A small browser game that follows the Book of Mormon from Lehi's departure through Moroni sealing the plates. It is a respectful paraphrase for personal reading, not a quotation of the scriptural text and not an official publication of The Church of Jesus Christ of Latter-day Saints.

Sacred scenes are narration only. The Savior's ministry in 3 Nephi, the brother of Jared seeing the finger of the Lord, Abinadi's martyrdom, and the burning of the believers in Ammonihah are never played and the Savior is never drawn.

## Run it

No build step. From this folder:

```bash
python3 -m http.server 8741
```

Open [http://127.0.0.1:8741](http://127.0.0.1:8741).

You can also open `index.html` directly in a browser. Saving progress and speech work either way in current browsers.

On a phone, open the same folder over http, or open the single file `book-of-mormon-8bit.html` from Files or Drive. The first screen says TAP TO START. That tap turns on sound and speech, which iOS will not play before a gesture. Add it to the home screen from the browser menu. The multi-file copy caches itself when it is served over http or https. The single file does not need a server and does not register a service worker.

Landscape fits a side-scroller best. Portrait still plays, and a small note asks you to rotate. Keyboard play on a desktop is unchanged. Touch controls appear on a phone and stay hidden for a mouse.

## Play

| | |
|---|---|
| Menus and story | Arrow keys, then Z, Enter, or Space |
| Journeys | Arrows or A/D move. Z, Space, or W jumps. Down drops through a thin ledge |
| Sebus brawl | Arrows move. Up jumps. Z swings. X throws the sling |
| Herding | Arrows step. Sheep move away. Push a rock if the next space is empty |
| Night maps | Arrows step. Bushes hide you. Z gives wine to a guard beside you |
| Battles | Arrows move the cursor. Z confirms. X cancels. C ends the phase |
| Pause | Esc |
| Mute | M, or the MUTE button |

On a phone, touch controls appear after the first tap. A confirms or jumps, B cancels or slings, C ends a phase.

Progress is stored in this browser under `bom8-chronicle`. Chapters unlock in order. From the chapter list, E erases the save.

## Order of the record

Each line is the chapter, the gameplay, and how it is won.

1. **Leaving Jerusalem** (1 Nephi). Side-scroller. Laman flees alone, then the four brothers run the rooftops for the city gate while the guards chase and throw spears.
2. **The Great Waters** (1 Nephi). Lehi's dream is narration. Side-scroller. Reach the helm.
3. **Words of a King** (Mosiah). Narration only, including Abinadi.
4. **Limhi's Escape** (Mosiah). Side-scroller past the drunken guards.
5. **Alma's People** (Mosiah). Side-scroller. Cross the camp after the deep sleep. Ammonihah is narration only.
6. **The Waters of Sebus** (Alma 17). Arena brawl, then a top-down herding puzzle. Ammon fights first. The servants gather the sheep after.
7. **The River Sidon** (Alma 43-44). Tactics. Lehi arrives on the flank. Defeat Zerahemnah.
8. **The Title of Liberty** (Alma 46 and 49). The title is narration. The battle is the fortified city of Noah. Defeat the captain.
9. **Teancum's Night** (Alma 51). Stealth. Reach the tent, then leave. The killing is not shown.
10. **The City of Mulek** (Alma 52). Tactics. A decoy holds. Seize the city tile.
11. **The City of Gid** (Alma 55). Stealth. Carry the wine, put the watch to sleep, reach the gate.
12. **Two Thousand Sons** (Alma 56-57). Tactics. Defeat the captain, then survive the siege of Cumeni for 4 turns.
13. **Zarahemla Regained** (Alma 62). Tactics. Seize the judgment seat. Then a night walk to Ammoron's tent.
14. **The March to Bountiful** (Helaman 1). Tactics. Stop Coriantumr the dissenter before the gold square.
15. **Samuel the Lamanite** (Helaman). Dodge stones on the city wall until the time runs out.
16. **From the Sign to the Ministry** (3 Nephi). The sign, then Gidgiddoni against Giddianhi, then the storms and the ministry as narration only.
17. **Mormon's Retreat** (Mormon). Tactics. Escort Mormon off the field. Cumorah is narration, not a battle you win.
18. **The Record of the Jaredites** (Ether). Narration only, including the brother of Jared.
19. **Moroni's Charge** (Moroni). Side-scroller. Hide the plates. A paraphrase of Moroni 10:4-5 closes the record.

## Checks

```bash
node test/sim.js
```

That walks every journey, the arena, the flock puzzles, the night maps, and every battle, then pages through every chapter to the title. It also checks a tapped battle move and a herding undo.

```bash
node tools/build-html.js
node test/mobile.js
```

`test/mobile.js` needs `playwright-core` and Chrome. It plays with touch on an emulated iPhone 13 and Pixel 7.

## Notes

- Battle damage is exact. Forests add 1 defense. Forts add 2. Water and mountains block movement.
- A gold square on a battle map is a place to seize, a city to deny, or the end of a retreat.
- The stripling warriors cannot fall below 1 HP. Helaman can. Losing a commander ends the battle.
- At Sebus the record says Ammon struck the raiders until they fled. The game knocks them into the water and does not show wounds.
- Music is original chiptune written for this game, not a hymn tune.
