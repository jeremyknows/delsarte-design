# Delsarte Design

*for the web* · 0.7.4

Give your coding agent an existing web page and a task a visitor needs to finish. You get a private preview where you can switch each change on and off.

François Delsarte taught singers and actors how gesture expresses feeling. A **pillar** pairs a principle of expression with a way to try it on a page.

- **Audit the page.** Follow a real task through the screens, controls and possible mistakes.
- **Remove obstacles.** Check keyboard access, contrast, touch targets, motion and feedback.
- **Try a different expression.** If the page feels drab, use its own words, pictures or figures to make the purpose easier to see. A simple repair can stand on its own.

## Install and requirements

Open a terminal in your agent’s skills folder. For example, Claude Code uses `~/.claude/skills/` for personal skills and `.claude/skills/` inside a project for that project alone. Run this command there.

```sh
git clone https://github.com/jeremyknows/delsarte-design.git
```

If you downloaded `delsarte-design.zip`, extract it into that same skills folder. Keep the whole `delsarte-design/` folder together. Its [SKILL.md](SKILL.md) should sit directly inside it.

**Requirements** · Python 3.10+ builds previews. Probe and preview checks need a scriptable browser such as Python Playwright (`python3 -m pip install playwright`, then `python3 -m playwright install chromium`). Local work runs offline after setup.

Give the agent an editable local copy or an authorised staging URL. Say which files may change. Without browser automation the agent can review the code and mark browser checks unknown. You can open the finished preview in an ordinary browser.

## How to ask

> Use Delsarte Design to audit this booking page. Can a visitor spot the selected date and change it without starting over?

For a repair, try

> Use delsarte-design/SKILL.md on this local copy. Follow the main task and fix what gets in the way. Keep the existing look. Use test data only. Show me a private preview and your notes.

For a livelier first impression, try

> Use delsarte-design/SKILL.md on this local copy. It feels drab. Help visitors feel welcome. Keep the words, marks, controls and task order. Show me what I can switch on or off in a private preview.

For a read-only review ask for findings alone. Use test data. Keep production, payments and real submissions out of the preview.

## What comes back

Open `preview.html`. Switch between Original and Delsarte or hold to compare. Open Pillars. Correct the purpose if needed, try each change and inspect its sources. Use **Copy for my agent** and paste the note into your conversation. If copying is blocked, select the text shown. Nothing is sent automatically. Changing the purpose asks for a new pass. Choices last until reload.

On a phone, flip one pillar. The panel makes room for the page. Look for four corners around the change. Flip it again in the small row, or step through the pillars with the arrows. **Details** returns to that pillar’s sources. **Pillars** returns to the purpose. Hold hides either view while you compare. Release to pick up where you left off.

Expect [notes](references/notes.md) on what changed, what stayed and what is uncertain. [Browse the tools](references/pillars.md) or see the two worked cases, [Jeremy Knows](references/cases/jeremyknows.md) and [Watson Works](references/cases/watson-works.md).

To build a preview yourself, prepare the [two inputs](references/preview.md) in a private working folder. From that folder, use the path to your installed copy of the builder.

```sh
python3 ~/.claude/skills/delsarte-design/scripts/preview.py choices.json page.html preview.html
```

## How this was tested

AI agents served as authors and blind readers, with one run per page per version and no human usability test.

The stills show which page AI agents judged easier to use. They cannot tell you whether visitors finished faster. No people have judged a with-and-without comparison of the skill. This release has no physical-device or screen-reader sign-off.

AI agents checked citations against public scans where available. They confirmed the quotations in Stebbins (1886), p. 172 and Morgan (1889), p. 18. The motive passage is in Delsarte System of Oratory, 4th ed., New York: Edgar S. Werner, 1893, p. 524. No human has verified the page references to Benoît Gauthier’s French thesis.

## File tree

```text
delsarte-design/
├── SKILL.md              Instructions for the agent
├── README.md             Setup, requests, limits and probe usage
├── LICENSE.txt           Licence terms, exclusions and credits
├── .gitignore            Local files to keep out of version control
├── scripts/              Preview and browser tools
│   ├── preview.py        Builds the private comparison
│   └── probe.js          Measures a page in a browser
├── kit/                  Switch, hold, panel and phone controls
├── references/           Instructions and examples
│   ├── audit.md          Task and accessibility checks
│   ├── first-view.md     Ways to make the opening more inviting
│   ├── data.md           Pictures from existing tables and figures
│   ├── pillars.md        Index by material and purpose
│   ├── pillars/          21 tools with sources and reasons to decline
│   ├── preview.md        How to build and verify the comparison
│   ├── notes.md          Report template
│   ├── cases/            Two worked sites with before and after images
│   ├── worked-audit.md   A full example report
│   ├── worked-repair.md  A single repair
│   ├── night.html        Local example for both reports
│   ├── components.md     Component recipes
│   ├── examples.md       Paired examples by symptom
│   ├── studio.md         Nine interactive design patterns
│   └── tokens.css        Shared CSS values
└── research/             Evidence and working examples
    ├── principles.md     Principles, ratings and page citations
    ├── sources.md        Bibliography and evidence scale
    ├── components/       Runnable HTML examples
    └── tokens.json       Design values and cautions
```

## Run the probe

The [probe](scripts/probe.js) is a browser function. It requires no additional package.
With an existing Python Playwright page on a safe local fixture, run this from the extracted folder.

```python
from pathlib import Path
probe = Path("scripts/probe.js").read_text(encoding="utf-8")
snapshot = page.evaluate(probe, {"selector": "button, label, h1"})
motion = page.evaluate(probe, {"selector": "main, h1", "frames": 36})
```

Pass an options object or use the defaults. Take a baseline first. Start a safe interaction yourself and sample again immediately.
The probe takes 1–120 frames in a visible tab. Use the timestamps to compare the start, middle and rest.
It tracks the first 40 matched elements in document order and reports the total matched.
Narrow the selector if needed. Rerun for newly inserted nodes.

- Each sample lists boxes in CSS pixels and the count of in-flight animations across the document.
  Up to 40 animation records include timing and the matched target index. An index of -1 means the target is outside the selection.
- At the final frame, inspect size and nine points on each interactive target. Corner points move inside the rounded outline. A false point missed the intended control. A null result is unknown. A small size alone does not establish a fault. Select the associated label separately and check the effective area. A container behind another control is not a separate target. Confirm misses by safe activation. For custom shapes and transforms inspect the painted boundary yourself.
- Contrast is an estimate for opaque text on plain backgrounds. Null means unknown.
  Check images, overlays, custom paint, focus rings, actual keyboard use and canvas changes separately.

The function reads the current document. It does not click, scroll, focus, save or send anything.
It cannot verify a full accessibility pass. Keep captures and results private.

## Licence

Original code (scripts, kit, tokens, HTML examples and code samples) uses the MIT License. The original method and notes in SKILL.md, README.md and the Markdown files under references/ and research/ use CC BY 4.0. Credit Jeremy Knows, retain credits, link to the licence and indicate changes.

Both grants exclude all screenshots in `references/cases/`, the depicted sites, brand marks and other third-party material. Short quotations from modern scholars remain under their own terms. See [licence and attribution](LICENSE.txt) and [sources](research/sources.md).

## Credit and sources

Jeremy Knows created Delsarte Design. The [principles](research/principles.md) give ratings and page citations. The [source notes](research/sources.md) distinguish François Delsarte’s teaching from later American additions. The web applications and measurements are ours.

21 pillars · 5 Confirmed by manuscript, 7 Multi-source, 3 Split, 4 Single lineage, 1 Contested, 1 Our translation. Stebbins’s American closing reversal is a separate option under pillar 6.

The decorative loop, contrast and focus checks adapt Damir Sokolovsky’s unslop under CC BY 4.0. The adapted passages are marked in [SKILL.md](SKILL.md) and [audit.md](references/audit.md). The [licence](LICENSE.txt) includes the original project address.
