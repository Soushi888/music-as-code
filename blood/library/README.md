# The library: styles as data and small rules

Each style is one module that returns voices of MuseCode notes.
What it knows about the style is written here, so it can be read, argued and reused.
All of it is in F minor (D minor on an E flat alto).

## Jazz (`jazz.js`)

- **Blue scale** for the line: 1, ♭3, 4, ♭5, 5, ♭7. The ♭5 passes between 4 and 5.
- **Harmony**: i, iv, ♭VI, V, one bar each, under a 3 + 3 + 2 bass.
- **Form**: a question, the same question one scale step lower (diatonic sequence), a new idea, the resolution.
- **Cadence**: the dominant bar ends on the second degree, the tonic lands on the next downbeat over the i chord, then a pickup leads into the following phrase. A phrase must resolve before it connects.
- **Melody**: small steps, mostly by one or two scale degrees, each bar starting where the last ended.
- **Feel**: swung eighths, a scoop into notes reached after a silence.

## Nuevo tango (`tango.js`)

Original phrases in the manner of Astor Piazzolla. Nothing of his is quoted.

- **3 + 3 + 2**: the accent pattern that carries the music, in the bass and in the saxophone's weight. Straight eighths, never swung.
- **Two characters**: *marcato*, hard and short, and *cantabile*, slow and sung.
- **Marcato harmony**: the circle of fifths (i, iv, ♭VII, III, ♭VI, ii°, V, i), one motif carried down it.
- **Cantabile harmony**: the lament bass, falling by half steps from the tonic to the dominant.
- **Harmonic minor**: the raised seventh over the dominant.
- **Gestures**: the leaning note that resolves downward, the síncopa (short, long, short), the *arrastre* (the drag into an accent), the closing *chan-chan* on V and i, the leading tone picking up the next phrase.
- **Orchestra**: alto saxophone, violin, piano, electric guitar, double bass and bandoneón, with golpe and chicharra.
- **Accompaniments**, one per half: marcato (four in the bass under 3+3+2), síncopa, slow milonga.
- The full sourced reference is in `piazzolla.md`.

## The recorded saxophone

The radio plays its alto from Weresax by Karoryfer, 256 recordings of a real alto saxophone, given to the public domain (CC0).
They are not in git: unpack them so that `.local/samples/weresax/Weresax/Samples/alto` holds the WAV files, and `bun bank.ts` writes the bank the engine reads (the server does it when the bank is missing).
Without them the saxophone is the synthetic one.
The code that reads them is `app/horn.blood`.

## Not here yet

Countermelody, rubato, the *chicharra* and other noises, a fugal second section.
