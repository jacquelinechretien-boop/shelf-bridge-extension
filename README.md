# Shelf Bridge

A tiny Chrome extension that bridges your Goodreads "to be read" shelf to your local library. Upload your Goodreads library (CSV) once, and Shelf Bridge shows you a random handful of books from it with one-click search links into your library's catalog — an easy way to check what's actually available to borrow right now.

## Features

- Reads your Goodreads library export (CSV) entirely in your browser — nothing is uploaded anywhere
- Picks a random set of books from whichever shelf you choose (defaults to `to-read`)
- One click searches each title on your library's own catalog site
- Works with any library catalog: just paste in a search URL from your library's website
- Remembers your picks between opens — checking one book doesn't lose the rest of the list
- "New [N]" button to reshuffle whenever you want a fresh set of options

## Installing (until this is on the Chrome Web Store)

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder.
5. Click the Shelf Bridge icon in your toolbar to get started.

## Setup

On first open, Shelf Bridge asks for:

- **Library catalog search URL** — do a search on your library's website, copy the URL from the address bar, and replace your search words with `{query}`. For example: `https://yourlibrary.org/Search/Results?lookfor={query}&type=Title`
- **Goodreads shelf to pull from** — defaults to `to-read`, but you can point it at any shelf name from your Goodreads export.
- **How many books to show at once** — defaults to 10.

You can revisit these anytime with the ⚙ button.

Then export your Goodreads library: **Goodreads → Account Settings → Import/Export → Export Library**, and drop the resulting CSV into the extension.

## Built with

- [PapaParse](https://github.com/mholt/PapaParse) (MIT licensed) for CSV parsing

## License

MIT — see [LICENSE](LICENSE).
