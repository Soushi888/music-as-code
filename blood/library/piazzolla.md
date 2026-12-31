# Piazzolla's nuevo tango: rules a composition engine can encode

This page describes a style, so that code can write new phrases in it.
It quotes no melody and reproduces no score excerpt; the grids below are stock accompaniment patterns or abstract rhythms.

## How to read this page

- Every claim taken from a source carries a link, with the printed page number when there is one.
- **[single]** marks a claim that rests on one source.
- **[weak]** marks a source that is informal, second hand, or could not be opened in its original form.
- **[design]** marks a suggestion of this page, not a finding: every synthesis recipe, probability and millisecond value is one.
- Degrees are written for a minor key: `i`, `iv`, `V`, and `b6` for the sixth of natural minor.
- Grids have eight slots, one per eighth note of a 4/4 bar.

| Sign | Meaning |
|---|---|
| `X` | accented attack |
| `x` | plain attack |
| `-` | the previous note is held |
| `.` | silence |
| `c` | low cluster or noise |

The most used source is Bárbara Varassi Pega's Leiden doctoral thesis, which analyses four of his pieces from scores and recordings ([chapter 3][vp3], [glossary][vpg]).
Many rules below therefore describe four pieces well, and the rest of his catalogue by extension.

## 1. Rhythm

### 1.1 The central idea: two meters at once

The bass plays four even quarters while another layer accents 3+3+2.
This superimposition, used systematically, is named as one of his major contributions ([Varassi Pega p. 188 and 227][vp3]).
An analysis of *Otoño Porteño* finds the same thing: a steady 2+2+2+2 bass against displaced layers above it ([Holten-Andersen p. 57 to 61][ha]).

```
chords  X x x X x x X x
bass    x . x . x . x .
```

If every voice plays 3+3+2 together, this friction disappears.
Keep the unison 3+3+2 for climaxes and closing phrases, where it is also documented ([Varassi Pega p. 203 and 222][vp3]).

### 1.2 The 3+3+2 family

In its basic form the bass plays dotted quarter, dotted quarter, quarter, and the chords play running eighths accented on 1, 4 and 7 ([Varassi Pega glossary p. 23][vpg], [Marcipar p. 16][mar]).
The accents must be exaggerated, or the ear hears 4+4 ([Estigarribia p. 41][est]).

| Name | Grid | Source |
|---|---|---|
| 3+3+2 | `X x x X x x X x` | [Varassi Pega p. 227][vp3] |
| 2+3+3 | `X x X x x X x x` | [Varassi Pega p. 227][vp3], [Holten-Andersen p. 59][ha] |
| 3+2+3 | `X x x X x X x x` | [Varassi Pega p. 204 and 227][vp3] |
| 3+5 | `X - - X - - - -` | [Varassi Pega p. 204 and 227][vp3] |
| 3+3+3+3+3+1, two bars | `X . . X . . X .` then `. X . . X . . X` | [Varassi Pega p. 177 and 227][vp3] |
| The same, one eighth late | `. X . . X . . X` then `. . X . . X . .` | [Holten-Andersen p. 60][ha] **[single]** |

Rules that go with the table:

- Displace a layer by exactly one eighth, late, to create tension; all the displacements found in *Otoño Porteño* work this way ([Holten-Andersen p. 60 to 61][ha]) **[single]**.
- A short cell of three sixteenths (one sixteenth plus one eighth) may repeat against the meter until it fills whole bars, usually two, so that the passage sounds like 6/8 ([Varassi Pega p. 190][vp3]).
- 3+3+2 also works above the bar: phrases of 3, 3 and 2 bars, sections of 3, 3 and 2 phrases ([Varassi Pega p. 189, 195 and 224][vp3]).

### 1.3 Marcato

| Pattern | Bass | Chords |
|---|---|---|
| In four | `x . x . x . x .` | `x . x . x . x .`, short |
| In two | `X . x . X . x .`, or beats 1 and 3 only | the same |
| Inverted, on 2 and 4 | `x . X . x . X .` | the same |
| Arolas style | `x . x . x . x .` | `. X - - . X - -` |
| Pesante in two | `x - . . x - . .`, tenuto | the same |

Sources: [Varassi Pega glossary p. 23 to 26][vpg], [Marcipar p. 8 to 10 and 18][mar].

- A marcato quarter is a hard, short push followed by resonance; it is not a dry staccato ([Marcipar p. 11][mar], [Estigarribia p. 40 to 41][est]).
- Piazzolla rarely mixes marcato types inside one phrase, unlike Pugliese and Salgán ([Varassi Pega p. 227][vp3]) **[single]**.
  Choose one pattern per phrase and change it at the phrase boundary.

### 1.4 Síncopa

These values are read from the figures of two sources, which agree ([Varassi Pega glossary p. 25 to 26][vpg], [Marcipar p. 19 to 20][mar]).

| Type | Bass | Chords |
|---|---|---|
| Anticipada | pickup `X` on slot 8, then `- x . x x - . X` | `. x . . x - . .` |
| A tierra | `X x . x x - . x` | `X x . . x - . .` |
| Successive | `- x . X - x . X` | `. x . . . x . .` |

- In the anticipada, the accent falls on the last eighth of the previous bar and is tied over the bar line.
- In the a tierra, the same drag leads in, but the accent falls on beat 1.
- The second half of the figure is softer and shorter than the first, about *f* then *mp* ([Marcipar p. 20][mar]).
- The bass usually takes root, root, fifth below, root ([Varassi Pega glossary, figure 4][vpg]).

### 1.5 Yumba

```
chords        X . x . X . x .
low register  X . c . X . c .
```

- Beats 1 and 3 are short, heavy and dragged into; beats 2 and 4 are a low piano cluster of three to five white keys, with the pedal down ([Varassi Pega glossary p. 23 to 26][vpg]).
- On the double bass, beats 1 and 3 carry a lot of bow noise, and 2 and 4 are almost inaudible ([Marcipar p. 10 and 15][mar]).
- Beats 1 and 3 come slightly early, because 2 and 4 are slightly shortened ([Varassi Pega glossary p. 23 to 24][vpg]).
- Sources disagree on the weight: Zhang, after Mauriño, gives the greater emphasis to beats 2 and 4 ([Zhang p. 45][zh]).
  Varassi Pega explains the gap: the contrast is sometimes so marked that the accent flips.
- Piazzolla inherits the pattern from Pugliese and uses it in fast sections ([Varassi Pega p. 200 and 213][vp3]).

### 1.6 The slow milonga, for cantabile sections

```
bass rhythm   x - - x X - x -
bass degrees  1     5 5   5 (low)
```

- This is his simplified pattern: only the root and the fifth, with the accent on beat 3, and the third left to the melody ([Varassi Pega p. 171 to 172][vp3]).
- The traditional rural version is `1 - - b6 - - 5 -`, a half-step lean from b6 to 5 ([Varassi Pega p. 172][vp3]).
- Above it, a guitar arpeggio in eighths starts after a rest on beat 1 ([Varassi Pega p. 175 to 179][vp3]).
- One bass bar may repeat unchanged for many bars, over the seam between introduction and theme ([Varassi Pega p. 174][vp3]).

## 2. Harmony

This is the least documented part of the style in open sources.
The large-scale plans and bass lines are well supported, the exact chord colours less so.

### 2.1 Progressions

| Engine | Rule | Source |
|---|---|---|
| Descending bass | An eight-bar cycle over a chromatically falling bass, as in a passacaglia | [Zhang p. 49][zh], [Filatova and Ivannikov][fi] |
| Repeated-note descent | Four equal quarters on one pitch, one step lower each bar, then a leap up at the next half-phrase | [Varassi Pega p. 215 to 217][vp3] |
| Circle of fifths | Used in lyrical sections, in clear contrast with a static or octatonic section | [Varassi Pega p. 193][vp3] |
| Chained ii-V | Each new target is prepared by its own ii-V, so the chain tonicises as it moves | [Löfdahl, repost][lo] **[weak]** |
| Tonic and dominant blocks | A two-bar motive on `i`, the same on `V`, repeated to make eight bars | [Varassi Pega p. 212 and 219][vp3] |
| Pedal | A descending chromatic line over a held bass, often the dominant, near the end of a section | [Löfdahl, repost][lo] **[weak]** |

Two templates that follow these rules, one chord per bar **[design]**:

```
falling bass   i   V/3  i7/b7  IV/6  bVImaj7  i/5   ii half-dim  V7b9
bass degree    1   7    b7     6     b6       5     2            5

chained ii-V   i   ii-V of iv   iv   ii-V of bIII   bIII   ii half-dim   V7b9   i
```

In *Otoño Porteño* the main sections still rest on `i`, `iv` and `V`, with `III` standing in for the dominant ([Holten-Andersen p. 37 to 39][ha]).
Simple functions with a busy surface are therefore correct; do not add chords for their own sake.

### 2.2 Bass line

- Move mainly by half or whole step from bar to bar ([Varassi Pega p. 226][vp3]).
- Reduce the number of pitches: one or two per bar is typical, and a single repeated pitch is allowed ([Varassi Pega p. 227][vp3]).
- Set the melody or the keys rising while the bass falls ([Varassi Pega p. 173, 219 and 224][vp3]).
- When the bass stands still, let the top voice move in arpeggios; when the bass moves, narrow the melody ([Löfdahl, repost][lo]) **[weak]**.
- At climaxes, thicken the piano's left hand with parallel perfect fifths ([Varassi Pega p. 182 and 227][vp3]).

### 2.3 Chord colour and voicing

- Base chords are triads with an added sixth, seventh or ninth ([Coirini p. 294][co]).
- Dominants often carry an altered fifth and ninth, in minor-key ii-V-i motion ([Löfdahl, repost][lo]) **[weak]**.
- Melodic tension notes to aim for over dominants are b9, #5 and 13 ([Löfdahl, repost][lo]) **[weak]**.
- A minor ninth above a dominant in the melody has been read as a sign of mourning ([Atlas, cited by Varassi Pega p. 215 to 216][vp3]).
- The quintet voicing printed in the glossary puts the ninth directly under the minor third, a half-step rub inside a minor seventh chord ([Varassi Pega glossary, figure 4][vpg]) **[single]**.
  For F minor, that is Eb, G, Ab, C over a bass F.
- Stacked or successive fourths replace thirds in some passages ([Varassi Pega p. 226][vp3]).
- For the hardest rhythmic sections, use an octatonic field and move the motive by minor thirds instead of changing chords ([Varassi Pega p. 185 to 191][vp3]).

### 2.4 Changing key

- Modulate more often than traditional tango does, and to distant keys ([Varassi Pega p. 173 and 226][vp3]).
- The clearest pattern is a rise by half steps from phrase to phrase, seen in three of the four pieces analysed ([Varassi Pega p. 173, 199 and 219][vp3]).
- *Otoño Porteño* rises by whole steps in its development ([Holten-Andersen p. 36][ha]).
- The change can be abrupt, announced only by four rising chromatic sixteenths in the bass ([Varassi Pega p. 203 and 226][vp3]).
- A two-bar motive can also follow the shape of a turn: home, a half step up, home, a half step down, home ([Varassi Pega p. 201][vp3]) **[single]**.

### 2.5 How phrases end and connect

Traditional tango closes with the *chan-chan*, a sudden V then i ([Holten-Andersen p. 37][ha]).
Piazzolla often avoids it ([Varassi Pega p. 228][vp3]).

Endings of a piece, to choose from ([Varassi Pega p. 195, 222 and 228][vp3]):

- a descending glissando for the whole group,
- a slow rising arpeggio,
- a fade with rallentando and diminuendo.

Connections between phrases:

- Add one, two or three bars to an eight-bar phrase before a new key or section ([Varassi Pega p. 175 and 191][vp3]).
- Let the next soloist enter up to two bars early, over the last note of the previous one ([Varassi Pega p. 181][vp3]).
- Fill the seam with a run by a single instrument ([Varassi Pega p. 180 and 183][vp3]).
- Fill the end of a long bandoneón note with a scale, turn or arpeggio, where the player would close the bellows ([Zhang p. 44 to 45 and 66 to 67][zh]).
- Or cut: a short silence, then the new tempo and key at once ([Varassi Pega p. 203 and 223][vp3]).

A full stop on `i` every eight bars is thus the exception; most phrases should lean into the next one **[design]**.

## 3. Melody

### 3.1 Two ways of writing and playing

| | Rítmico | Cantabile |
|---|---|---|
| Unit | Two-bar ostinato motive | One-bar motive, or a long note plus a changing pickup |
| Phrase | Regular, eight bars | Eight bars, often extended |
| Articulation | Accents, very short staccato, slurred pairs with the first note accented | Legato, vibrato, portamento |
| Placement | Exactly on the grid | Free against a strict accompaniment |
| Texture | Several instruments in rhythmic unison, or stacked blocks | One long solo with countermelodies |

Sources: [Varassi Pega p. 198][vp3], [Varassi Pega glossary p. 31 to 32][vpg], [Estigarribia p. 41 to 43][est].

An expressive phrase often follows a rhythmic one directly, and both characters can sound at once in different instruments ([Gallo, quoted by Estigarribia p. 43][est]).

### 3.2 Building a rítmico line

- Start from repeated notes, then insert short stepwise fragments, then reach a real melodic profile over successive phrases ([Varassi Pega p. 199 and 227][vp3]).
- Begin the motive after an eighth rest when the bass marks beat 1 ([Varassi Pega p. 215][vp3]).
- Anticipate the last note of a motive by an eighth, across the bar line ([Varassi Pega p. 213][vp3]).
- Restate the motive transposed, without a prepared modulation ([Varassi Pega p. 198 and 224][vp3]).
- Raise the number of attacks from bar to bar to drive towards a climax ([Varassi Pega p. 207 and 224][vp3]).
- Repeated notes may leap by an octave, with a half-step grace note ([Varassi Pega p. 198 and 200][vp3]).

### 3.3 Building a cantabile line

- Take very few structural pitches: a single held or repeated note can carry a whole bar or half-phrase ([Varassi Pega p. 214 and 223][vp3]).
- Before each return of that note, write a different pickup ([Varassi Pega p. 176 and 214][vp3]).
- Repeat the motive lower, by a step or a third, for the second half-phrase ([Varassi Pega p. 176 and 214][vp3]).
- Let the motive grow over the phrase: one bar long, then one and a half, then two ([Varassi Pega p. 217][vp3]) **[single]**.
- Keep the range narrow for most of the solo, and save the high register for the last statement ([Varassi Pega p. 172 and 182][vp3]).
- Descend by step, often chromatically; ascend by leap or arpeggio ([Löfdahl, repost][lo]) **[weak]**.
- Lean on the ninth and resolve to the octave ([Löfdahl, repost][lo]) **[weak]**.
- When the theme sits on the beat, syncopate the chords; when the theme is syncopated, put the marcato on the beat ([Varassi Pega p. 215 and 226][vp3]).

### 3.4 Ornaments

| Ornament | Rule |
|---|---|
| Simple appoggiatura | One note from just above, or from a minor second or a third below |
| Double appoggiatura | Two diatonic or chromatic notes, slurred, taken from the previous note's time |
| Multiple appoggiatura | Three notes, scalar or arpeggiated, towards the main note |
| Octave repetition | The same note an octave away, just before the main note |
| Repeated note | A long note becomes repetitions that speed up |
| Minor second | The note and its half-step neighbour together, for force |
| Trill | Starts slowly, then accelerates |
| Turn | The lower note is held a little long, which delays the resolution |

Source for the table: [Zhang p. 61 to 66][zh], from transcriptions of his recordings.

- In appoggiaturas of two or three notes, the main note lands on the beat ([Zhang p. 64][zh]).
- In a solo, ornament notes are not rushed; each is "named", with nearly the weight of the notes around it ([Gallo, quoted by Estigarribia p. 36 to 37][est]).
- The accelerating repetition also has a string-player's name, *la pelotita*, the bouncing ball: quarters, then eighths, then sixteenths ([Estigarribia p. 38][est]).
- The half-step double note is called *mugre*, "filth", and is used in syncopated fills and to dramatise a line ([Varassi Pega p. 206][vp3]).
- He ornamented more than his predecessors, and seldom wrote it down ([Zhang p. 59][zh]).
  Vary the ornaments at each repeat instead of storing them with the tune.

### 3.5 Fraseo and rubato

- The bass stays steady, and that is what lets the soloist move ([Varassi Pega p. 172 and 227][vp3]).
- In a solo, long notes written on the downbeat are rarely played on it ([Varassi Pega p. 176 and 224][vp3]).
- The soloist may delay a resolution by an eighth or more while the accompaniment goes on in time ([Gallo, quoted by Estigarribia p. 44][est]).
- Basic fraseo stays inside the bar; extended fraseo crosses the bar line and can involve everyone ([Estigarribia p. 44][est]).
- Countermelodies are phrased freely too, so several free lines overlap ([Varassi Pega p. 172 to 173 and 224][vp3]).
- *Arrebatado* is a group rubato: one or more bars accelerate into the next downbeat, usually with a crescendo ([Varassi Pega glossary p. 31][vpg]).
- The opposite, a held-back marcato, announces an ending or a new section ([Varassi Pega glossary p. 31][vpg]).

A first algorithm **[design]**:

1. Keep bass and chords on the grid.
2. Delay the long note of each bar by a random part of an eighth, up to a full eighth.
3. Compress the following short notes so that the line rejoins the grid by the end of the bar or half-phrase.
4. Never apply this to rítmico phrases.

## 4. Form

- The base is A and B, contrasting in tempo and character, made of eight-bar phrases ([Varassi Pega p. 223][vp3]).
- A phrase is two half-phrases of four bars, usually built from two-bar motives ([Varassi Pega p. 223][vp3], [glossary p. 36 to 37][vpg]).
- Sections hold more phrases than in traditional tango, and may be unequal in length ([Varassi Pega p. 223][vp3]).
- Material from the first phrase, theme and bass alike, feeds the later phrases by variation and transposition ([Varassi Pega p. 224][vp3]).
- A contrasting section can keep the ostinato and simply lay a lyrical solo over it ([Varassi Pega p. 194 and 224][vp3]).
- Whole sections may stay static in dynamics, register and scoring ([Varassi Pega p. 225][vp3]).
- Add or remove one instrument at a time to build or release tension ([Varassi Pega p. 206 and 226][vp3]).
- A repeat of the theme should change at least one of these: key, tempo, register, density, marcato ([Varassi Pega p. 178 to 183 and 219 to 222][vp3]).

### Fugato

- *Fuga y misterio* opens with a fast fugato of four entries, a fourth apart ([Barroso Ferreyra][ufmg]), then moves to other textures and a slow lyrical section ([Löfdahl, repost][lo]) **[weak]** for the second half of the claim.
- To move to the next entry, turn the current minor tonic into a dominant seventh, whose target is a fourth higher ([Löfdahl, repost][lo]) **[weak]**.
- The subject is accented in the 3+3+2 family, moves by step or by small skips to chord tones, and has mostly short values ([Löfdahl, repost][lo]) **[weak]**.
- Counter-lines fill the other voice's gaps and move in the opposite direction ([Zhang p. 49][zh]); parallel motion, when used, is in thirds and sixths ([Löfdahl, repost][lo]) **[weak]**.
- His fugues are in minor keys ([Zhang p. 49][zh]) **[single]**.

### A plan for a complete generated piece **[design]**

| Part | Bars | Content |
|---|---|---|
| Intro | 8 | Ostinato alone, layers added every two bars |
| A | 16 + 1 | Rítmico, marcato in four under 3+3+2 chords |
| B | 16 + 2 | Cantabile over a falling bass or slow milonga, long solo with fraseo |
| A' | 16 | A half step higher, yumba or síncopa, mugre and percussion |
| B' | 8 | Theme at full volume over a unison 3+3+2 |
| Coda | 4 to 6 | Glissando down, or fade |

## 5. Orchestration and playing techniques

### 5.1 Roles in the quintet

| Instrument | Role |
|---|---|
| Bandoneón | Main soloist, and chords or countermelody when others lead ([Varassi Pega p. 172 and 226][vp3]) |
| Violin | Second soloist; long descending countermelodies, glissandi, high harmonics, percussion ([Varassi Pega p. 177, 180, 182 and 221][vp3]) |
| Piano | Left hand doubles the bass, usually an octave above it; right hand plays the accented chords ([Varassi Pega glossary p. 23][vpg]) |
| Electric guitar | Fills and countermelodies that cut across the base, or unison with another line ([Varassi Pega p. 175 and 225][vp3]) |
| Double bass | The steady pulse, plus percussion ([Varassi Pega p. 172 and 205][vp3]) |

- He wrote for five soloists, not for sections ([Varassi Pega p. 225][vp3]).
- Leave instruments out: the piano is silent for most of a lyrical first section, and the bandoneón rests just before its return ([Varassi Pega p. 177 and 180][vp3]).
- Double the main rhythmic line in unison across bandoneón, guitar, violin and piano right hand for attack ([Varassi Pega p. 219][vp3]).

### 5.2 Arrastre

This is the drag into an accent, and the source of tango's swing according to Link and Wendland ([Turci-Escobar's review, paragraph 7][mto]).

- It starts half a beat or a full beat early, at an indefinite pitch, and stops exactly when the written note arrives ([Marcipar p. 27 to 28][mar]).
- The longer the drag, the wider its interval ([Marcipar p. 28][mar]).
- A written form exists: four sixteenths before the beat ([Marcipar p. 28][mar]).
- On the bandoneón, the keys go down an eighth early with the bellows still, then the bellows open suddenly: a fast crescendo into the accent, without a slide ([Zhang p. 158][zh]).
- The usual place is beat 4, leading to beat 1; Piazzolla also uses it in many consecutive bars, or on beat 1 itself ([Varassi Pega p. 213 and 227][vp3]).

Synthesis **[design]**:

- Bass: glide from three to seven semitones below over an eighth, volume rising in a curve, low-pass filter opening, some bow noise, then a hard stop into the note.
- Bandoneón: the target chord itself, volume from zero to full over an eighth, brightness following volume.
- Saxophone: a scoop with growl from below, on the same timing.

### 5.3 Percussive and noise effects

| Effect | How it is made | Synthesis **[design]** |
|---|---|---|
| Chicharra, also called lija | Violin: short, pressed bow strokes behind the bridge, near the tailpiece, on the wound part of the string; rasping, no clear pitch ([glossary p. 35 to 36][vpg], [Estigarribia p. 39][est]) | Band-passed noise around 2 to 5 kHz, with a fast, uneven amplitude pulse, 40 to 80 ms per stroke |
| Tambor, violin | Left hand touches between the two low strings, the lowest string is plucked: a snare-like sound ([glossary p. 36][vpg]) | Short damped pluck plus a noise burst, near 200 Hz |
| Látigo | Violin: quick, violent upward glissando on the top string ([glossary p. 36][vpg]) | Rising glide of an octave or more in 100 to 150 ms, with noise, cut at the top |
| Golpe de caja | Bandoneón: slap on the box ([glossary p. 36][vpg]); bass: hand on the back for a low sound, on the side for a sharp one ([Marcipar p. 30 to 31][mar]) | Two damped resonances: about 90 Hz for the back, about 350 Hz for the side |
| Strappata | Bass: the bow bounces two to four times before the beat, then the left hand stops the strings on the beat ([Marcipar p. 23][mar]) | Two to four soft clicks closing in on the beat, then one loud damped hit |
| Chasquido | Bass: the bow drops and slaps the strings on the fingerboard, with or without arrastre ([Marcipar p. 25 to 26][mar]) | Bright click added at the start of an arrastre |
| Tambor, bass | Nails of the left hand fan across the side: two hits before the beat ([Marcipar p. 31][mar]) | Two quiet knocks and one louder knock |
| Campanitas | Piano: arpeggios, octaves or minor seconds in the top register ([glossary p. 36][vpg]) | High, soft bell-like piano notes |
| Vibrato | Bandoneón: keys held while the bellows shake ([Zhang p. 43][zh]) | Amplitude modulation first, very little pitch modulation |

- Effects take the place of drums, but too many tire the listener ([Marcipar p. 21 to 22][mar]).
- They can carry a marcato in four alone, with no pitch, so that harmony is suspended for a few bars ([Varassi Pega p. 205 and 228][vp3]).
- Scores often give only the effect's name and leave the rhythm to the player ([Marcipar p. 22][mar]).

### 5.4 Bandoneón sound

- The tone is more tense when the bellows open, and Piazzolla preferred to play melodies that way ([Zhang p. 55 to 58][zh]).
- Loudness and brightness come from bellows pressure, not from a register switch ([Zhang, chapter 4][zh]).
- **[design]** Tie filter brightness to volume, give each chord a small noise at the key, and let long notes swell instead of decaying.

## 6. What to implement first

This ranking is a judgement **[design]**: expected gain in authenticity against the cost of coding it, with the present `tango.js` in mind.
As read on 2026-12-31, that file gives the bass 3+3+2 in every bar but the last, uses three-note chords, has one accompaniment rhythm per character, and closes each phrase on the tonic.

1. **Bass in four under a 3+3+2 layer.**
   It is the signature friction, and only the bass rhythm changes (1.1).
2. **Arrastre into strong accents.**
   Bass and bandoneón, on beat 4 towards beat 1 (5.2).
3. **A set of accompaniments, one per phrase.**
   Marcato, síncopa, yumba and slow milonga, changed at phrase boundaries (1.3 to 1.6).
4. **Fraseo for the soloist only.**
   Late long notes over a strict base; this is what makes a cantabile line sung (3.5).
5. **Ornaments chosen fresh at each repeat.**
   Half-step appoggiaturas, turns, octave grace notes, accelerating repeats (3.4).
6. **Four- and five-note chords with a rub.**
   Ninth against minor third, and b9 on the dominant (2.3).
7. **A countermelody and unison doublings.**
   Violin or guitar in the gaps of the lead; this answers "too thin" most directly (5.1).
8. **Phrases that connect.**
   Extra bars, overlapping entries, fills, and rises by half step announced by four chromatic sixteenths (2.4 and 2.5).
9. **Growth over several phrases.**
   Layers added one by one, and motives that go from repeated notes to melody (3.2 and 4).
10. **Percussion, sparingly.**
    Chicharra, golpe and strappata, in transitions and in the last rítmico section (5.3).

The fugato comes after these: it is typical, but it needs a counterpoint engine, and it sounds generic without items 1 to 5.

## 7. Weak points of this page

- Harmony at chord level leans on Löfdahl's analysis, read only through an unofficial repost; the author is identified from a catalogue entry with the same title, and the original was behind an access check.
- Two reference works were not read: Link and Wendland's *Tracing Tangueros* (seen through a review) and Drago's dissertation on Piazzolla's instrumental idioms (its download refused automated access).
- Peralta, Gallo, Salgán and Varchausky, the method books, are cited through the theses that quote them.
- No source found describes the electric guitar's voicings or tone in detail, nor a golpe on the piano.
- No source gave measured timings for fraseo, arrastre or the early beats of the yumba, so those numbers must be tuned by ear.
- No tempo figures are given, because none were verified.

## Sources

- Bárbara Varassi Pega, *Creating and re-creating tangos*, doctoral thesis, Leiden University, 2014: [chapter 3, Piazzolla][vp3] and [glossary][vpg].
- Iris Marcipar, *Articulations and percussive effects in tango bass lines*, DMA document, University of Georgia: [PDF][mar].
- Qianyu Zhang, *Performing Nuevo Tango on the Free-Bass Accordion*, doctoral thesis, Guildhall School, 2025: [PDF][zh].
- Maximiliano Holten-Andersen, *Reinventing the Tango*, MA research paper, University of Ottawa: [PDF][ha].
- Tomás F. Estigarribia, *Argentine Tango: A Performer's Guide*, lecture-document, University of Oregon, with interviews of Ramiro Gallo and Pablo Estigarribia: [PDF][est].
- Rafael Coirini, *Evolución y recepción del nuevo tango rioplatense*, doctoral thesis, Universidad Complutense de Madrid: [PDF][co].
- Tetiana Filatova and Tymur Ivannikov, article on *History of Tango*, Studia UBB Musica, 2025: [PDF][fi].
- Sebastián Miguel Barroso Ferreyra, *Identidad estilística de Astor Piazzolla*, thesis, Universidade Federal de Minas Gerais, 2020: [PDF][ufmg].
- Turci-Escobar, review-essay on *Tracing Tangueros*, Music Theory Online 25.3, 2019: [article][mto].
- *Approaching Piazzolla's Music*, attributed to Marcus Löfdahl, University of Gothenburg: [unofficial repost][lo], [catalogue entry][gup].

[vp3]: https://scholarlypublications.universiteitleiden.nl/download/1887/30110/16
[vpg]: https://scholarlypublications.universiteitleiden.nl/download/1887/30110/6
[mar]: https://openscholar.uga.edu/record/2010/files/MarciparIrisDMA.revised2.pdf
[zh]: https://openaccess.city.ac.uk/id/eprint/37942/1/Qianyu%20Thesis%202026%20Guildhall%20PDF-A.pdf
[ha]: https://ruor.uottawa.ca/bitstreams/a509ec69-6404-4c67-908b-06611587d8e9/download
[est]: https://scholarsbank.uoregon.edu/bitstreams/64e02fe8-836c-4bdf-b35c-5dda49b2aee2/download
[co]: https://docta.ucm.es/bitstreams/4b8c9e3b-7c6f-4cef-b27c-82c1860426b0/download
[fi]: https://studia.reviste.ubbcluj.ro/index.php/subbmusica/article/download/9918/9565/31327
[ufmg]: https://repositorio.ufmg.br/bitstream/1843/35913/1/Identidad%20estil%c3%adstica%20de%20Astor%20Piazzolla%20aportes%20para%20la%20construcci%c3%b3n%20de%20una%20performance%20musical%20para%20guitarra.pdf
[mto]: https://mtosmt.org/issues/mto.19.25.3/mto.19.25.3.turciescobar.php
[lo]: https://freesheetmusiclibrary.blogspot.com/2021/02/approaching-piazzollas-music-analysis.html
[gup]: https://gupea.ub.gu.se/handle/2077/29378
