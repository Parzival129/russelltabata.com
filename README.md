# [russelltabata.com](https://russelltabata.com)

![screenshot of website](assets/screenshot.png)

Personal site of Russell Tabata

Built with [Astro](https://astro.build) and [three.js](https://threejs.org). Static output, no backend.

## Develop

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve the build
```

## Editing content

- **Projects, experience, awards, skills:** `src/data/site.ts`
- **Project photos:** `public/projects/` (listed per project in `site.ts`; the first is the cover)
- **Gallery:** drop images into `src/gallery/` — see `src/gallery/README.md`

## Credits

Organizer illustration by IWSE.
