# Japan 2027

One scrolling page for a family winter trip to Japan, 30 January to 14 February 2027.
It is served by GitHub Pages at https://snaglepus.github.io/Japan2027/

## Changing the plan

All the words are in `index.html`. Each stop is a `<section class="ch">` holding cards.

- **Mark something as booked:** change the card's label from `seal open` to `seal booked`, and swap the character and word inside it (`未` To decide, `済` Booked, `案` Idea).
- **Keep four places in step:** the card, the route list (`.legs`), the day-by-day table (`#plan`) and the to-do list (`#todo`).
- **New Japanese characters:** the fonts in `fonts/` hold only the characters used on the page. Add a character that isn't there and it falls back to the device's own Japanese font.

The repository is public. Leave out street addresses, booking references, prices, phone numbers, emails and surnames.

## How it is made

- `css/site.css`: the look and layout. Without JavaScript, or with reduced motion switched on, the page shows still pictures from `img/`.
- `js/main.js`: ties the scroll position to the scenes, clouds, map and station sign.
- `js/world.js`: draws one 3D scene at a time, and lowers the detail on slow devices.
- `js/scenes/`: one file for each 3D scene. `js/kit.js` holds the shared paper-model parts.
- `vendor/three-subset.min.js`: the parts of [three.js](https://threejs.org) r188 that the page uses (MIT).

There is no build step. Serve the folder with any static server to work on it.

## Credits

Illustrations and 3D models were made for this page. Fonts: Dela Gothic One and Zen Kaku Gothic New (SIL Open Font License, in `fonts/`). Map outline: Natural Earth (public domain).
