# Cross-link registry

The links the **website edition** adds to the Field Guide. They live only in
`website/content/cross-links.json` (this table is written from it by
`npm run build:website-content`): never in the manuscript, the PDF or the EPUB.

- **see** links appear in a small "elsewhere in the drift" note at the end of the section named.
- **phrase** links wrap words that are already in the text, without changing them.
- Only destinations that exist are listed. Internal links are re-checked by noladrift.com's
  `npm test` on every build; a broken one stops the deploy. External ones were opened by hand.

## Not linked, because the destination doesn't exist yet

| Chapter | Wanted | Status |
|---|---|---|
| IV. The Coven | Discord or another community space | No public community space exists on the site. Add a link here when one does. |
| VI. The Observatory | An Observatory page | The site has no Observatory page; the chapter links to Other Works, the Daily Drift and the Archive instead. |
| VIII. Symbols | Moths, Flowers, The Observatory, The Void, The Candle | No page is about these yet. |

## Links

| Chapter | Section | Link | Why it's relevant | URL | Status | Verified |
|---|---|---|---|---|---|---|
| Introduction | whole chapter | The Drift | The home of the music and the philosophy the guide describes. | https://noladrift.com/drift/ | checked on every website build | 2026-12-10 |
| I. The Low Way | whole chapter | The Low Way, the whole philosophy | The full text of the philosophy this chapter introduces. | https://noladrift.com/the-low-way/ | checked on every website build | 2026-12-10 |
| I. The Low Way | whole chapter | The Oath of The Low Way | The philosophy as a vow. | https://noladrift.com/the-low-way/#oath | checked on every website build | 2026-12-10 |
| I. The Low Way | 1. Darkness Is Not the Enemy | The Low Way · Darkness Is Not the Enemy | The same tenet, written at length. | https://noladrift.com/the-low-way/#darkness | checked on every website build | 2026-12-10 |
| I. The Low Way | 2. Grief Teaches Grace | The Low Way · Grace Is a Form of Strength | Grace after grief, at length. | https://noladrift.com/the-low-way/#grace | checked on every website build | 2026-12-10 |
| I. The Low Way | 3. Boundaries Are Sacred | The Low Way · Boundaries and Discernment | Boundaries, at length. | https://noladrift.com/the-low-way/#boundaries | checked on every website build | 2026-12-10 |
| I. The Low Way | 4. Rest Is Part of the Ritual | The Low Way · Rest, Joy, and the Right to Live | Rest, at length. | https://noladrift.com/the-low-way/#joy | checked on every website build | 2026-12-10 |
| I. The Low Way | 5. Become Without Apology | The Low Way · Becoming Yourself | Becoming, at length. | https://noladrift.com/the-low-way/#becoming | checked on every website build | 2026-12-10 |
| I. The Low Way | 6. Beauty Can Be Found in Imperfection | The Low Way · Memory, Art, and Creation | Making imperfect things, at length. | https://noladrift.com/the-low-way/#creation | checked on every website build | 2026-12-10 |
| I. The Low Way | 7. Joy Is an Act of Resistance | The tenets · Let Joy Be Resistance | The matching foundational tenet. | https://noladrift.com/the-low-way/#t11 | checked on every website build | 2026-12-10 |
| I. The Low Way | The Practice of the Low Way | The Low Way · A Daily Practice | The practice, day by day. | https://noladrift.com/the-low-way/#practice | checked on every website build | 2026-12-10 |
| I. The Low Way | The Practice of the Low Way | The Daily Drift: one omen and one experiment a day | A daily way into the practice. | https://daily.noladrift.com/ | checked by hand | 2026-12-10 |
| II. The Static Oracle | whole chapter | The Artist | The woman behind the Static Oracle, in her own words. | https://noladrift.com/artist/ | checked on every website build | 2026-12-10 |
| II. The Static Oracle | whole chapter | Photographs and the press kit | Artist imagery. | https://noladrift.com/press-kit/ | checked on every website build | 2026-12-10 |
| II. The Static Oracle | The Meaning of Static | The Sound: haunted comfort | Static, breath and texture in the music itself. | https://noladrift.com/sound/ | checked on every website build | 2026-12-10 |
| II. The Static Oracle | The Meaning of Static | Discography | Every release. | https://noladrift.com/discography/ | checked on every website build | 2026-12-10 |
| II. The Static Oracle | The Duality of the Static Oracle | Two Mirrors Facing | An album built on duality and reflection. | https://noladrift.com/discography/two-mirrors-facing/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Geography of the Drift | The Low Way | The philosophy territory. | https://noladrift.com/the-low-way/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Geography of the Drift | The Coven of the Drift | The community territory. | https://noladrift.com/the-low-way/#coven | checked on every website build | 2026-12-10 |
| III. The Drift | The Geography of the Drift | The Altar: the instruments | The making territory. | https://noladrift.com/altar/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Geography of the Drift | The Tarot Room | The symbolic territory. | https://noladrift.com/tarot/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Nature of the Drift | The music archive | Haunted ambient and industrial rhythm side by side. | https://noladrift.com/discography/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Nature of the Drift | Demos from the drift | Unfinished experiments, kept. | https://noladrift.com/demos/ | checked on every website build | 2026-12-10 |
| III. The Drift | The Nature of the Drift | Other Works | Instruments built alongside the music. | https://noladrift.com/workshop/#other-works | checked on every website build | 2026-12-10 |
| III. The Drift | whole chapter | What's new in the drift | The landscape as it expands. | https://noladrift.com/updates/ | checked on every website build | 2026-12-10 |
| III. The Drift | whole chapter | The Archive | Videos, experiments, writing and tools. | https://noladrift.com/archive/ | checked on every website build | 2026-12-10 |
| IV. The Coven | whole chapter | The Low Way · The Coven of the Drift | The community's own section of the philosophy. | https://noladrift.com/the-low-way/#coven | checked on every website build | 2026-12-10 |
| IV. The Coven | The Meaning of Belonging | The Low Way · Belonging | Belonging, from the social philosophy. | https://noladrift.com/the-low-way/#s-belonging | checked on every website build | 2026-12-10 |
| IV. The Coven | whole chapter | Community contributions | What has been shared freely so far. | https://noladrift.com/archive/#community | checked on every website build | 2026-12-10 |
| IV. The Coven | whole chapter | Send a signal | How to reach Nola Drift. | https://noladrift.com/contact/ | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | “A sampler” (in the text) | The EP-1320 on the Altar | https://noladrift.com/altar/#ep-1320 | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | “A synthesizer” (in the text) | The OP-XY on the Altar | https://noladrift.com/altar/#op-xy | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | “A microphone” (in the text) | The EP-2350 FX Mic on the Altar | https://noladrift.com/altar/#ep-2350 | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | OP-1 | Synthesizer, sampler and tape. | https://noladrift.com/altar/#op-1 | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | OP-XY | Synthesizer and sequencer. | https://noladrift.com/altar/#op-xy | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | EP-1320 | Sampler and drum machine. | https://noladrift.com/altar/#ep-1320 | checked on every website build | 2026-12-10 |
| V. The Altar | The Instruments as Ritual Objects | EP-2350 FX Mic | Microphone and effects instrument. | https://noladrift.com/altar/#ep-2350 | checked on every website build | 2026-12-10 |
| V. The Altar | The Importance of Experimentation | The EP-2350 FX Mic Hub | Free effects, samples and sound-design tools. | https://fx.noladrift.com/ | checked by hand | 2026-12-10 |
| V. The Altar | The Importance of Experimentation | OP-1 creations: Hollow Saint and Bloodmoon | Instruments built for the OP-1. | https://noladrift.com/workshop/#op-1 | checked on every website build | 2026-12-10 |
| V. The Altar | The Importance of Experimentation | Other Works | Experimental instrument development. | https://noladrift.com/workshop/#other-works | checked on every website build | 2026-12-10 |
| V. The Altar | The Importance of Experimentation | Demos from the drift | Sessions kept as they happened. | https://noladrift.com/demos/ | checked on every website build | 2026-12-10 |
| V. The Altar | whole chapter | The Altar: every instrument | The whole altar. | https://noladrift.com/altar/ | checked on every website build | 2026-12-10 |
| VI. The Observatory | What Belongs in the Observatory? | Other Works | Unusual instruments and experimental processes. | https://noladrift.com/workshop/#other-works | checked on every website build | 2026-12-10 |
| VI. The Observatory | Observation as an Artistic Practice | The Daily Drift: a creative experiment every day | Observation as a daily practice. | https://daily.noladrift.com/ | checked by hand | 2026-12-10 |
| VI. The Observatory | 3. The Unknown | The Low Way · Mystery | On questions that stay open. | https://noladrift.com/the-low-way/#k-mystery | checked on every website build | 2026-12-10 |
| VI. The Observatory | whole chapter | The Archive | A growing collection, not a finished encyclopedia. | https://noladrift.com/archive/ | checked on every website build | 2026-12-10 |
| VII. The Tarot Room | The Practice of Reflection | “A simple three-card reading” (in the text) | Draw three cards in the Tarot Room | https://noladrift.com/tarot/ | checked on every website build | 2026-12-10 |
| VII. The Tarot Room | whole chapter | The Tarot Room: draw three cards | Past, present and future, from the full deck. | https://noladrift.com/tarot/ | checked on every website build | 2026-12-10 |
| VII. The Tarot Room | whole chapter | The Tarot Oracle for the OP-1 | The same reading, on an instrument. | https://noladrift.com/workshop/#tarot-oracle | checked on every website build | 2026-12-10 |
| VIII. The Symbols of the Drift | Static and Interference | The Sound | Static as a sound. | https://noladrift.com/sound/ | checked on every website build | 2026-12-10 |
| VIII. The Symbols of the Drift | Mirrors | Two Mirrors Facing | The mirror as an album. | https://noladrift.com/discography/two-mirrors-facing/ | checked on every website build | 2026-12-10 |
| VIII. The Symbols of the Drift | The Bell Tower | The Medieval FX Collection · The Bell Tower | A pack of effects named for the bell tower. | https://fx.noladrift.com/medieval.html | checked by hand | 2026-12-10 |
| VIII. The Symbols of the Drift | The Altar | The Altar | The real one. | https://noladrift.com/altar/ | checked on every website build | 2026-12-10 |
| VIII. The Symbols of the Drift | The Mask | The Artist: not a mask, a mirror | On presentation and being seen. | https://noladrift.com/artist/ | checked on every website build | 2026-12-10 |
| IX. The Language of the Drift | whole chapter | The Language of The Low Way | The philosophy's own vocabulary. | https://noladrift.com/the-low-way/#language | checked on every website build | 2026-12-10 |
| X. The Field Guide Is Never Finished | whole chapter | What's new in the drift | Where new entries are announced. | https://noladrift.com/updates/ | checked on every website build | 2026-12-10 |
| X. The Field Guide Is Never Finished | whole chapter | Send a signal | A conversation between people who have never met. | https://noladrift.com/contact/ | checked on every website build | 2026-12-10 |
