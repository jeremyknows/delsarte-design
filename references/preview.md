# Build a private preview · ours

Use [the supplied builder](../scripts/preview.py) unchanged. It needs Python 3.10+ and the extracted folder. Work in a separate output folder. Keep the original input intact.

## One live page

Make `page.html`, a UTF-8 copy of the actual page with an explicit html element. Inline local assets, CSS, fonts, images and safe behaviour. Preserve the viewport, initial task, labels and controls. Use a static capture with isolated test states if needed. Remove live calls and tracking from the rehearsal only. Keep original link values. Block outbound navigation during tests. Never put secrets or private records in a distributable preview. If you cannot reproduce a state faithfully, name the gap. Never fake a working task.

The kit puts this file in a sandboxed frame. External files, network, forms, storage and module imports may be unavailable. Use inline scripts. No control code belongs in the page. Scope your additions on its html element.

```css
/* Example selectors only. Match real page elements. */
html[data-delsarte] .control { min-height:44px }
html[data-laws~="3"] .cue { display:inline-block }
html[data-laws~="3"][data-choice-3="outline"] .cue { outline:2px solid currentColor }
```

- Original has no `data-delsarte` and an empty `data-laws`. Hide new artwork and restore the original appearance and behaviour there.
- Delsarte sets `data-delsarte` even with every pillar off. Put verified repairs here. Each numbered layer uses only its own space-separated token in `data-laws`. Test every switch on its own. Bind alternatives with `data-choice-N` and the same layer selector.
- For interactions, initialise from these attributes, then listen on document for `delsarte:change`. Read attributes again and undo disabled effects. Preserve focus, scroll, form values, playback position and selected state across switches. Avoid replaying entrances when switching. Suppress transitions under `html[data-comparing]`. Keep the final state legible with reduced motion.
- Leave layout, Hold, purpose editing, copying and panel behaviour to the kit. It measures the visible part of a host frame. Never size the kit to an assumed phone height.

### Repairs to markup or behaviour

You may wrap an existing word in an inert span for styling. Preserve the text including spaces, reading order, accessible name, wrapping, copy and search. Put new marks on headings, labels, rows or controls. Keep them out of running prose. Check the original with the wrapper present.

Keep Check 0 fixes under repairs. For a verified missing name or status announcement, reuse existing labels or result text. For JavaScript, save the original attributes and behaviour. Apply the correction when the root has `data-delsarte`, restore on Original, and resynchronise on `delsarte:change`. Run the same setup once at initial load. Make it safe to repeat. Test repeated holds for duplicate listeners, stale names or announcements and lost input. Never depend on beating an uneditable shared listener to a click.

## Describe your decisions

Make `choices.json`. Here is an example of the structure, with just two decisions shown. Complete **all 21** exactly once. Keys are strings. Omit choices unless there are genuine alternatives. The first key wins initially. Use lowercase letters, digits and hyphens starting with a letter. Optional altitude (16) is contested and starts off. The builder supplies every title, rating and source.

```json
{
  "name": "Local page name",
  "purpose": "Visitors need to recognise the current selection.",
  "confidence": "inferred",
  "evidence": "The selected item appears beside the list and in the summary.",
  "repairs": "Repairs · Enlarged the existing narrow control.",
  "try": "Change the selection. Check the summary.",
  "layers": {
    "3": {
      "target": ".selection",
      "line": "One sign identifies the same selection in both places.",
      "check": "Change it and confirm both signs agree without colour.",
      "choices": {"solid":"Solid sign","outline":"Outline sign"}
    }
  },
  "declined": {"21": "There is no voice to follow."}
}
```

Give each layer a `target` CSS selector for the specific thing to look at. Choose a visible element that exists with the pillar **both off and on**, such as the original player around a new waveform. Check it at phone width. Avoid a hidden decoration or the whole page. Omit the selector only for a page-wide change without a useful landmark. Without a match the kit leaves the reader in place.

Use one of `stated by the owner`, `read from the page`, `inferred`, `unknown`. For unknown purpose keep layers empty, explain why each tool waits and list only common repairs. Say if there were none. Use a specific purpose, evidence and short plain lines.

```sh
python3 /path/to/delsarte-design/scripts/preview.py choices.json page.html preview.html
```

Return the self-contained preview, the two inputs for changes and [notes](notes.md). Only the preview is needed to try it. No server, account or upload.

## Plain copy without the kit

Copy the original folder. In just the permitted target file use the changed page with its normal assets and links. On the html element set `data-delsarte`, `data-laws` to the space-separated initially enabled numbers in ascending order (empty for repairs alone, omit 16), and `data-choice-N` to each first alternative. For example, `<html lang="en" data-delsarte data-laws="3 15" data-choice-3="solid">`. Initialise behaviour on load. Include no kit scripts or owner controls. Check it against the default preview at equal **page** dimensions. For no changes keep the original untouched.

## Verify

**Required for each delivery** · Use a scriptable browser. Record any checks you could not perform as unknown. Emulated touch counts when labelled.

1. At 390 × 844 and 1280 × 800 compare Original, repairs only, each switch alone and all together at equal page dimensions. Record [positions and complete rows](first-view.md). Check each switch’s target, source and task. Repeat the final task with reduced motion and check any moving layer separately. For zero switches compare just Original and repairs.
2. Once on phone, scroll page and drawer by touch. Toggle one pillar. The drawer becomes a strip. Flip back there, use arrows if present and open Details. Hold hides the panel and release restores it. A filtered-out target may have nothing to mark. Never open a record just to mark it.
3. Once on laptop, check Tab, Enter or Space, Hold and release, and Escape. The full panel should stay open between switches. Edit the purpose, then use **Copy for my agent**. Check the note or selectable fallback includes the edit and actual choices. Nothing sends automatically.

**Optional extra coverage** · Try 390 × 600, physical touch, both clipboard paths, bracket timing and every alternative. For an embedded delivery **also require** a scroll and Hold check in the intended host or a representative sandbox. A full kit regression adds short, screen-height and very tall frames, with and without same-origin access. Scripts are required. The bar follows the visible edge. With reduced motion the brackets stay until interaction.
