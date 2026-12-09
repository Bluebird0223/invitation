# Buddhist Community Invitation Website

A responsive, single-page digital invitation built with plain HTML, CSS and JavaScript. No framework, build step or paid service is required.

## Preview locally

1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge or Firefox.
3. Click **Open Invitation** to play the envelope-opening transition.

For best results (audio and share support), serve the folder through a local web server. For example, from this folder run:

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Customize the invitation

Open `config.js`. The most commonly changed settings are:

- `eventTitle`, `eventSubtitle`, `hostName`
- `eventDateText`, `eventTimeText`, `eventDateISO`
- `venueName`, `venueAddress`, `mapUrl`
- `rsvpPhone` (WhatsApp number including country code, digits only)
- `invitationMessage`, `footerMessage`

For the countdown, set `eventDateISO` in ISO format with the correct timezone, for example:

```js
eventDateISO: "2027-02-14T18:00:00+05:30",
```

Leave it empty to hide the countdown.

## Change images

Replace the files in `assets/` with your own images, keeping the same file names, or update the file paths in `config.js`:

- `assets/envelope.png` — opening-screen envelope image
- `assets/buddha-hero.jpg` — hero background and first gallery image
- `assets/lotus-detail.jpg` — gallery detail image

The supplied envelope and Buddhist scene artwork are generated visual assets. Use your own licensed photographs for any final public/commercial deployment where that is required.

## Add background music

1. Put an MP3 file in `assets/audio/`.
2. Name it `peaceful-background.mp3`, or change `musicFile` in `config.js` to your filename.
3. Visitors must press **Play music**; audio does not autoplay.

## Add more gallery photos

Edit the `galleryImages` array in `config.js`:

```js
galleryImages: [
  { src: "assets/gallery/photo-1.jpg", alt: "Buddha statue", caption: "A moment of peace" },
  { src: "assets/gallery/photo-2.jpg", alt: "Lotus flowers", caption: "Bloom with compassion" }
]
```

Copy those photos into the `assets/gallery/` folder.

## Publish it online

This is a static website. You can upload the extracted folder to GitHub Pages, Netlify, Cloudflare Pages or any regular web hosting provider. Keep `index.html`, `config.js`, `script.js`, `styles.css` and the `assets/` folder together.
