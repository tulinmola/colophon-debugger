# Colophon Player

## Prologue

A colophon is written to be read. A manuscript sealed in its case can be catalogued, dated and shelved, and the note at the end of it still means nothing until someone opens the book at that page.

The [emulator](https://github.com/tulinmola/colophon-emulator) opens the boxes of the 8-bit era: it runs Amstrad CPC and ZX Spectrum games, watches them from the inside, and writes the note their authors never wrote. This is where that note is read. The player carries the emulator into a page, so the machine runs beside the account of it and anyone can hold the two against each other.

It will not stop at watching. Colophon's machine is stepped one clock at a time and its memory can be read from outside without disturbing it, so a page that can run a CPC can also halt it halfway down a scanline and ask what the beam has drawn so far. The reading room is meant to have a workbench in it.

## The element

There is no player yet, only the page that will hold one. The shape it is built toward is a single tag, with [the hardware](docs/hardware.en.md) written inside it as the debugger has it:

```html
<colophon-player machine="cpc6128">
  <colophon-disc-interface>
    <colophon-disc-drive unit="0" src="foo.dsk"></colophon-disc-drive>
  </colophon-disc-interface>
</colophon-player>
```

A machine to build, a disc or a snapshot to start it from, and a canvas showing what its monitor shows.

## Building

The page is npm's. The machine is not: it is C, compiled here by Emscripten from a checkout of the emulator standing beside this one.

```sh
npm install
npm run roms:fetch       # fetch the firmware the tests run, once
npm run emulator:build   # compile the machine into src/js/vendor
npm start                # serve the sessions, and the benches under /benches/
npm run build            # write the site to dist/
npm run dist             # write the distributable colophon-player.{js,css}
npm run check            # formatting, linting and the tests
npm run test:e2e         # the page driven in a browser, needing the network
```

`npm run emulator:build` reads the emulator from `../colophon-emulator`, or from wherever `EMULATOR_DIR` points, and writes a module named after the commit it was built from and the host that was built with it — so a page can always say which module it is running, a build from an unclean tree cannot answer to a commit's name, and an edit to the host under `emulator/` cannot inherit one. The module is committed, and rebuilt only when the emulator moves.

The repository holds no firmware and the site serves none. The reader's own browser fetches each image from a copy the player names, checks it against the hash the emulator pins it by, and keeps it in the reader's storage, so each reader obtains their own copy, as anyone running the emulator's fetch script does. `npm run roms:fetch` brings the same images down through that script for the tests, and they are never committed. Both machines' images are distributable with emulators under the permission Amstrad gave in 1999 — it bought Sinclair's computers along with the name, so the Spectrums' ROMs are covered by it as the CPC's are.

## Publishing

Once a version's release has been published, the site is checked, built from that version's commit and published to GitHub Pages at [debugger.colophon-project.com](https://debugger.colophon-project.com/), where the sessions stand at the root. The site is therefore always a release: the one named at the foot of its list, and the one a session exported from it loads from jsDelivr. The benches are not published: only the development server serves them. The machine's module goes out as it was committed: the workflow does not run `npm run emulator:build`.

## Documentation

The player's documentation lives in `docs/`, beside the code it describes, and is gathered and published by [The Colophon Project](https://github.com/tulinmola/colophon-project). [The debugger](docs/debugger/index.en.md) sets out the panels and what each one reads; [the CPC](docs/cpc.en.md) and [the Spectrum](docs/spectrum.en.md) are the machines it builds, and [the hardware](docs/hardware.en.md) is what is fitted and connected to them.

## Releasing

A release is cut from a clean, committed tree: one version bump, then the push.

```sh
npm version patch        # 0.1.0 -> 0.1.1  a fix, nothing new promised
npm version minor        # 0.1.0 -> 0.2.0  new work — and, while 0.x, breaking changes
npm version major        # 0.1.0 -> 1.0.0  the day the element's shape settles

git push --follow-tags   # push the bump commit and its tag together
```

`npm version` writes the new version into `package.json`, commits it and tags the commit `vX.Y.Z`, all in one motion — pick the one bump that fits and push. The pushed tag wakes the release workflow, which builds `dist/colophon-player.{js,css}`, publishes them to npm with provenance binding the version to its commit, and attaches versioned copies to the GitHub release with their integrity hashes; once it has succeeded, the site is published from the same commit. The release workflow authenticates by trusted publishing, so the repository keeps no tokens, and build output never enters it.

The install snippet in `docs/` names an exact version, and that pin travels with the bump: `npm version` rewrites it into the same commit, and refuses to begin if it can no longer find one to rewrite.

## License

MIT, like the rest of Colophon.
