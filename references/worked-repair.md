# Night watch · worked repair · ours

**Scope.** Use the bundled [observatory](night.html) as a local test fixture.
Append `?fault` to reproduce a legacy layout. Remove the query to see the repair.
The two versions use the same data and have no live backend.

**Finding.** At 390 px the telescope row extends past the right edge.
In `night.html`, the legacy `.fault nav` rule imposes a 34 rem minimum width and spreads the buttons apart.
The second choice requires horizontal scrolling. At 1280 px both fit.

**Change** · Drop the fixed minimum and keep the existing flexible row.
The success check is that both controls fit at 390 and 1280 px with no sideways scroll, including with motion reduced.

**Result.** The phone went from one fully visible choice to two. Desktop stayed at two.
Tab to Saturn and press Enter. The time remains 9 pm. Shift+Tab and Enter restore Moon at 8 pm.
The names, values and task order stay the same. No redesign was requested.

**Limits.** This fixture checks layout and keyboard operation. Physical touch, screen readers and visitor comprehension remain unknown.
