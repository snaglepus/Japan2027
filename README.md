# Japan 2027

One scrolling page for a family winter trip to Japan, 30 January to 14 February 2027.
It is served by GitHub Pages at https://snaglepus.github.io/Japan2027/

## Changing the plan

All the words are in `index.html`. Each stop is a `<section class="ch">` holding cards.

- **Mark something as booked:** change the card's label from `seal open` to `seal booked`, and swap the character and word inside it (`未` To decide, `仮` Pencilled in, `決` Decided, `済` Booked, `案` Idea).
- **Keep four places in step:** the card, the route list (`.legs`), the day-by-day table (`#plan`) and the to-do list (`#todo`).
- **Side quests:** each day's quests sit at the bottom of its card, in a `<details class="q">`. One `<li data-t="…">` is one place. `data-t` is the quest: `vinyl`, `clothes`, `bars`, `food`, `cars`, `shoes`, `animals` or `drinks`. The labels are `<em class="top">`, `<em class="book">` and `<em class="shut">`. The sheet, the counts and the tag that follows the scroll all read from there. Closing days show only where they fall on the trip's dates.
- **Ski guide:** the same kind of ticket on the Hakuba cards, in a `<details class="q g">`. `data-tab` sets the order of the tabs. Prices are for the 2026/27 season, per adult, checked on 25 December 2026.
- **New Japanese characters:** the fonts in `fonts/` hold only the characters used on the page. Add a character that isn't there and it falls back to the device's own Japanese font.

The repository is public. Leave out street addresses (the two Kyoto check-in addresses are there on purpose), booking references, what we paid, phone numbers, emails and surnames.

## How it is made

- `css/site.css`: the look and layout. Without JavaScript, or with reduced motion switched on, the page shows still pictures from `img/`.
- `js/main.js`: ties the scroll position to the scenes, clouds, map and station sign.
- `js/quests.js`: gathers the side quests into one sheet, by day or by quest, and the ski guide into another. Without JavaScript, each one opens on the card itself.
- `js/world.js`: draws one 3D scene at a time, and lowers the detail on slow devices.
- `js/scenes/`: one file for each 3D scene. `js/kit.js` holds the shared paper-model parts.
- `vendor/three-subset.min.js`: the parts of [three.js](https://threejs.org) r188 that the page uses (MIT).

There is no build step. Serve the folder with any static server to work on it.

## Credits

Illustrations and 3D models were made for this page. Fonts: Dela Gothic One and Zen Kaku Gothic New (SIL Open Font License, in `fonts/`). Map outline: Natural Earth (public domain).
