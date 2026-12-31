# MuseCode in Blood

MuseCode's engine written in [Blood](https://github.com/anomalyco/blood), compiled to WebAssembly and played in the browser.
It parses the MuseCode notation, resolves degrees to pitches, writes a LilyPond score, and synthesizes a small band: an alto saxophone, a violin, a piano, an electric guitar, a bandoneon, a double bass and percussion on the wood.
On top of it, a radio composes endless jazz and nuevo tango phrases, with the score following the music.

Blood is pre-alpha, and so is this: expect both to change.

## Build

You need the Blood toolchain and [Bun](https://bun.sh).

```bash
rm -f muse.wasm
blood build app --target wasm32-unknown-unknown --emit cdylib -o muse.wasm
bun page.ts        # puts the engine inside the pages
```

## Run the radio

```bash
bun serve.ts             # http://127.0.0.1:4407
PORT=4500 bun serve.ts   # or another port
```

The scores are engraved by [LilyPond](https://lilypond.org); set `LILYPOND` to its binary.

## Test and measure

```bash
blood test app
bun test ./page.test.ts ./reed.test.ts ./clock.test.ts ./bench/sax.test.ts
bun bench/sax.ts             # our saxophone beside recorded notes
bun bench/band.ts notes      # single notes of every other instrument
bun bench/band.ts chapters   # loudness, peaks and balance of whole phrases
```

## Optional recordings

Everything works without recordings: the saxophone is then synthetic.
No recording is in this repository; both folders below are ignored by git.

| Recording | What it does | Where it goes |
|---|---|---|
| [Weresax](https://github.com/sfzinstruments/karoryfer.weresax) by Karoryfer (CC0) | the saxophone is played from a real alto | `.local/samples/weresax/Weresax/`, so that `Samples/alto/` is inside it |
| [University of Iowa alto saxophone](https://theremin.music.uiowa.edu/MISaltosaxophone.html) | the reference of `bench/sax.ts` | the `.aiff` files in `.local/reference-sax/` |

The server builds the bank of notes from Weresax the first time it starts, in about half a minute.
