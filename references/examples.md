# Examples · ours

Find the symptom, then compare the paired snippets. Apply the scope rules in SKILL.md. Copy or map the custom properties used from [tokens.css](tokens.css), including reduced-motion values.

- [The receipt gives a warm thank-you but no booking detail or next step.](#pair-1)
- [A routine filter opens as grandly as a first welcome.](#pair-2)
- [A pending save already looks successful or unrelated states share one colour.](#pair-3)
- [Panel, backdrop and page all slide the same way at once.](#pair-4)
- [The selection and its answer seem to come from separate taps.](#pair-5)
- [A decorative row starts before the result it depends on.](#pair-6)
- [An icon drags or a large sheet snaps. The demo hides the difference in size.](#pair-7)
- [An indicator hits the stop or reverses with a jolt.](#pair-8)
- [The target escapes the finger or leaves no clear answer.](#pair-9)
- [Expanding one row makes unrelated rows dance.](#pair-10)
- [The headline moves in before its picture is ready.](#pair-11)
- [The strongest cue asks for a decision before the reader knows what it affects.](#pair-12)
- [Several effects compete to announce one selection.](#pair-13)
- [A result vanishes or the next animation starts before it can be read.](#pair-14)
- [Literal scenery or a realistic simulation hides the useful relation.](#pair-15)
- [Vertical position is used to claim that a statement is more certain.](#pair-16)
- [Identical actions trace incompatible paths.](#pair-17)
- [Swatches appear but the colours have no consistent job.](#pair-18)
- [A price, invitation and action compete in the same display style.](#pair-19)
- [A large promotion hides a condition needed to decide.](#pair-20)
- [A quiet phrase triggers the loudest movement.](#pair-21)

<a id=pair-1></a>

## Life, soul, mind (Confirmed by manuscript)

A platform change

### Good

Mind gives the new platform, soul addresses the rush and life offers a route you can take.

```html
<h2>York train moved to platform 6</h2>
<p>You have 12 minutes to change platforms.</p>
<a href="/station/lifts">Find the nearest lift</a>
```

### Bad

The passenger has to decode the change and guess where to find the lift.

```html
<h2>Service update</h2>
<p>York · P4 → P6 · 12 min</p>
<a href="/station">More</a>
```

<a id=pair-2></a>

## Three modes, normal at home (Confirmed by manuscript)

Reading a concert programme

### Good

Start at normal spacing. Open the welcome and gather the credits so each name stays close to its role.

```css
.programme {
  display: grid;
  gap: var(--dl-gap-nor);
}
.programme[data-view="welcome"] {
  gap: var(--dl-gap-ecc);
}
.programme[data-view="credits"] {
  gap: var(--dl-gap-con);
}
```

### Bad

Every view feels like an entrance, even when someone is scanning a cast list.

```css
.programme {
  display: grid;
  gap: var(--dl-gap-ecc);
}
```

<a id=pair-3></a>

## Form answers meaning (Confirmed by manuscript)

Marking edited drafts

### Good

The edge marks work that still needs saving. Keep the visible status text with it.

```css
.draft[data-state="unsaved"] {
  border-inline-start: 4px solid;
}
.draft[data-state="saved"] {
  border-inline-start: 4px solid transparent;
}
```

### Bad

Sorting the drafts changes which ones look unfinished.

```css
.draft:nth-child(odd) {
  border-inline-start: 4px solid;
}
```

<a id=pair-4></a>

## Opposition, never parallel (Multi-source)

Sliding a record out of its sleeve

### Good

The sleeve gives ground as the disc emerges. Keep the track list readable in either pose.

```css
@media (prefers-reduced-motion: no-preference) {
  .disc, .sleeve {
    transition: transform var(--dl-dur-md)
      var(--dl-ease-swing);
  }
}
.open .disc   { transform: translateX(18%); }
.open .sleeve { transform: translateX(-18%); }
```

### Bad

The sleeve and record travel together. The label stays hidden.

```css
.open .disc,
.open .sleeve {
  transition: transform var(--dl-dur-md)
    var(--dl-ease-swing);
  transform: translateX(18%);
}
```

<a id=pair-5></a>

## One impulse (Multi-source)

Opening a foldout map

### Good

Toggle one open class. The folded panel and its tucked legend come to rest together.

```css
.map .fold { transform: rotateY(80deg); }
.map .key  { transform: translateX(-100%); }
@media (prefers-reduced-motion: no-preference) {
  .map .fold, .map .key {
    transition: transform var(--dl-dur-md)
      var(--dl-ease-swing);
  }
}
.map.open .fold { transform: rotateY(0); }
.map.open .key  { transform: translateX(0); }
```

### Bad

The legend drifts in on a second cue after the map has nearly opened.

```css
.map .fold { transform: rotateY(80deg); }
.map .key  { transform: translateX(-100%); }
.map .fold { transition: transform 420ms linear; }
.map .key  { transition: transform 420ms ease 300ms; }
.map.open .fold { transform: rotateY(0); }
.map.open .key  { transform: translateX(0); }
```

<a id=pair-6></a>

## Unfold from the centre (Split)

Showing a fare breakdown

### Good

Put the total first in reading order. Give the ticket price and fees one beat each after it.

```css
@media (prefers-reduced-motion: no-preference) {
  @keyframes revealFare {
    from { opacity: 0; }
  }
  .fare > * {
    animation: revealFare var(--dl-dur-md)
      var(--dl-ease-swing) backwards;
  }
  .fare .ticket { animation-delay: var(--dl-beat); }
  .fare .fees {
    animation-delay: calc(2 * var(--dl-beat));
  }
}
```

### Bad

The traveller starts adding line items before the total arrives.

```css
@keyframes revealFare {
  from { opacity: 0; }
}
.fare > * {
  animation: revealFare var(--dl-dur-md)
    var(--dl-ease-swing) backwards;
}
.fare .total {
  animation-delay: calc(2 * var(--dl-beat));
}
```

<a id=pair-7></a>

## Duration follows mass (Multi-source)

Expanding a calendar

### Good

The chevron answers the tap quickly. The larger month grid takes longer to settle.

```css
@media (prefers-reduced-motion: no-preference) {
  .chevron, .month {
    transition-property: transform;
    transition-timing-function: var(--dl-ease-swing);
  }
  .chevron { transition-duration: var(--dl-dur-xs); }
  .month   { transition-duration: var(--dl-dur-lg); }
}
```

### Bad

The whole month snaps open at the speed of a tiny pointer.

```css
.chevron, .month {
  transition: transform var(--dl-dur-xs)
    var(--dl-ease-swing);
}
```

<a id=pair-8></a>

## The pendulum (Confirmed by manuscript)

Turning a compass needle

### Good

The needle gathers speed through the turn and slows as it reaches east.

```css
.needle { transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  .needle {
    transition: transform var(--dl-dur-md)
      var(--dl-ease-swing);
  }
}
.east .needle { transform: rotate(90deg); }
```

### Bad

A constant rate makes both ends of the turn feel abrupt.

```css
.needle {
  transform-origin: center;
  transition: transform var(--dl-dur-md) linear;
}
.east .needle { transform: rotate(90deg); }
```

<a id=pair-9></a>

## Small motion, large reaction (Single lineage)

Pressing a camera shutter

### Good

A small give under the finger produces a clear ring around it. Show the saved photo only after capture succeeds.

```css
.shutter:active {
  outline: 4px double currentColor;
  outline-offset: 3px;
}
@media (prefers-reduced-motion: no-preference) {
  .shutter:active {
    transform: translateY(var(--dl-press-shift));
  }
}
```

### Bad

The target shrinks and slips away under the thumb.

```css
.shutter:active {
  transform: translateY(24px) scale(.65);
}
```

<a id=pair-10></a>

## The idle part rests (Single lineage)

Opening one transcript

### Good

Only the newly exposed text changes. The neighbouring recordings remain easy to scan.

```css
@media (prefers-reduced-motion: no-preference) {
  @keyframes showText {
    from { opacity: 0; }
  }
  .recording[open] .transcript {
    animation: showText var(--dl-dur-md)
      var(--dl-ease-swing);
  }
}
```

### Bad

Opening a transcript makes the entire playlist disappear and return.

```css
@keyframes showText {
  from { opacity: 0; }
}
.playlist:has(.recording[open]) .recording {
  animation: showText var(--dl-dur-md)
    var(--dl-ease-swing);
}
```

<a id=pair-11></a>

## Gesture before word (Multi-source)

Introducing a print

### Good

Start when the image is ready. Its shape makes the first impression, then the caption names the work.

```css
@media (prefers-reduced-motion: no-preference) {
  @keyframes expose {
    from { opacity: 0; }
  }
  .print img, .print figcaption {
    animation: expose var(--dl-dur-md)
      var(--dl-ease-swing) backwards;
  }
  .print figcaption {
    animation-delay: var(--dl-lead-in);
  }
}
```

### Bad

The caption asks the reader to imagine a print that has yet to appear.

```css
@keyframes expose {
  from { opacity: 0; }
}
.print img, .print figcaption {
  animation: expose var(--dl-dur-md)
    var(--dl-ease-swing) backwards;
}
.print img {
  animation-delay: var(--dl-lead-in);
}
```

<a id=pair-12></a>

## The head commands (Multi-source)

Inviting a collaborator

### Good

The heading names the permission. The consequence comes before the action that grants it.

```html
<h2>Give Mina editing access?</h2>
<p>She can change every page in the notebook.</p>
<button type="submit">Invite Mina</button>
```

### Bad

The button arrives before the reader knows what continuing allows.

```html
<h2>One last step</h2>
<button type="submit">Continue</button>
<small>Mina can edit every page.</small>
```

<a id=pair-13></a>

## Economy (Multi-source)

Showing the current chapter

### Good

A single edge holds the reader’s place until the chapter changes.

```css
.chapters a[aria-current="page"] {
  border-inline-start: 4px solid;
  padding-inline-start: .5rem;
}
```

### Bad

Every line carries the strongest mark. The current chapter gets lost among them.

```css
.chapters a {
  border-inline-start: 4px solid;
  padding-inline-start: .5rem;
}
.chapters a[aria-current="page"] {
  font-style: italic;
}
```

<a id=pair-14></a>

## Silence (Multi-source)

Separating a recipe from its method

### Good

Keep ingredients close. The larger pause gives the cook a place to return to before starting the first step.

```css
.recipe li + li {
  margin-block-start: .25rem;
}
.recipe ul + h2 {
  margin-block-start: var(--dl-pause-md);
}
```

### Bad

The turn from gathering ingredients to cooking gets the same pause as another item.

```css
.recipe li + li,
.recipe ul + h2 {
  margin-block-start: .25rem;
}
```

<a id=pair-15></a>

## Idealize, don't imitate (Confirmed by manuscript)

Explaining a fold

### Good

A dashed crease and a curved arrow isolate the action. The caption gives the same instruction in words.

```html
<figure>
  <svg viewBox="0 0 120 80" aria-hidden="true"
       fill="none" stroke="currentColor">
    <rect x="10" y="10" width="100" height="60"/>
    <path d="M60 10v60" stroke-dasharray="3 3"/>
    <path d="M100 46Q60 6 20 46m0 -10v10h10"/>
  </svg>
  <figcaption>Fold the right edge over to meet the left.</figcaption>
</figure>
```

### Bad

A scene full of tools gives no visual clue about the crease.

```html
<figure>
  <img src="workshop.jpg" alt="A crowded craft table">
  <figcaption>Fold the right edge over to meet the left.</figcaption>
</figure>
```

<a id=pair-16></a>

## Option · Altitude (Contested)

Honouring a festival prize

### Good

Altitude option, contested. Give the award the high place on the programme to honour the film.

```html
<header>
  <h2>Audience prize</h2>
  <p>Night Ferry · Screening confirmed</p>
</header>
<p>River Walk · Screening provisional</p>
```

### Bad

Using height as a certainty scale asks people to infer a screening’s status from its position.

```html
<div style="transform: translateY(-24px)">
  Night Ferry · Audience prize
</div>
<div>River Walk</div>
```

<a id=pair-17></a>

## Option · Direction and form (Split)

Marking a strong beat

### Good

Direction and form option. One vertical stroke emphasises the first beat while the beat number stays readable.

```css
@media (prefers-reduced-motion: no-preference) {
  @keyframes accent {
    50% { transform: translateY(calc(-1 * var(--dl-amp-nor))); }
  }
  .downbeat {
    animation: accent var(--dl-dur-sm)
      var(--dl-ease-swing);
  }
}
```

### Bad

The sideways turn suggests a change of direction where the score calls for emphasis.

```css
@keyframes accent {
  50% { transform: translate(22px, -12px) rotate(45deg); }
}
.downbeat {
  animation: accent var(--dl-dur-sm)
    var(--dl-ease-swing);
}
```

<a id=pair-18></a>

## Option · A trinity palette (Split)

Giving a travel pass a consistent key

### Good

Trinity palette option. Blue marks the route, yellow the welcome and red the scan action. Keep the labels in neutral ink.

```css
.pass .journey { --stripe: var(--dl-mind); }
.pass .welcome { --stripe: var(--dl-soul); }
.pass .scan    { --stripe: var(--dl-life); }
.pass > * { border-top: 6px solid var(--stripe); }
```

### Bad

Moving the scan action to the top changes its colour even though its job stays the same.

```css
.pass > :nth-child(1) { --stripe: var(--dl-mind); }
.pass > :nth-child(2) { --stripe: var(--dl-soul); }
.pass > :nth-child(3) { --stripe: var(--dl-life); }
.pass > * { border-top: 6px solid var(--stripe); }
```

<a id=pair-19></a>

## Option · Three type voices (Our translation)

Labelling a museum object

### Good

Three type voices option. The title catches the eye, the description supports reading and the lender credit stays legible.

```css
.label {
  font: 1rem/1.5 var(--dl-font-text);
}
.label h2 {
  font: 2rem/1.1 var(--dl-font-display);
}
.label .credit {
  font-size: .875rem;
}
```

### Bad

The lender credit competes with the object name and the long description gets tight line spacing.

```css
.label h2, .label p, .label .credit {
  font: 2rem/1.1 var(--dl-font-display);
}
```

<a id=pair-20></a>

## Option · Clearness, integrity, proportion (Single lineage)

Choosing a studio hire rate

### Good

Clearness, integrity, proportion option. The hirer can identify the room and compare the smallest possible bill before choosing.

```html
<h2>Studio B</h2>
<p>£30 per hour · Two hours minimum</p>
<p>Minimum cost £60</p>
<button type="submit">Choose Studio B</button>
```

### Bad

The largest figure promises a price nobody can pay. The minimum booking terms get the least space.

```html
<h2>Only £30</h2>
<button type="submit">Choose Studio B</button>
<small>Hourly rate. Two hours minimum.</small>
```

<a id=pair-21></a>

## Option · Gesture follows the voice (Single lineage)

Following a quiet solo

### Good

Gesture follows the voice option. Keep the lyric line still and let its margin cue move less for the solo than for the full chorus.

```css
.cue { --reach: var(--dl-amp-nor); }
.solo .cue { --reach: var(--dl-amp-con); }
.chorus .cue { --reach: var(--dl-amp-ecc); }
@media (prefers-reduced-motion: no-preference) {
  .cue {
    transition: transform var(--dl-dur-sm)
      var(--dl-ease-swing);
  }
  .cue.active { transform: translateX(var(--reach)); }
}
```

### Bad

A sweeping cue makes the soft solo feel as forceful as the chorus.

```css
.cue {
  transition: transform var(--dl-dur-sm)
    var(--dl-ease-swing);
}
.cue.active {
  transform: translateX(var(--dl-amp-ecc));
}
```
