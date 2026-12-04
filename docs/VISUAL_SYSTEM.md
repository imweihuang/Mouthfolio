# Mouthfolio visual system

## Desktop landing-page spacing

The masthead opens directly into the hero artwork. Use one light horizontal rule between the two chart examples and another before Benefits. On either side of both rules, use the same responsive space, from 56 to 64 px. Align the bottom of each selected Bitcoin reading to the same edge so shorter quotes keep that space when visitors change dates. Chart gridlines and dividers between individual posts use their own tighter spacing.

## Post history

A post history is an ordered list of dates and titles or excerpts. The whole row selects a post. Use this pattern for the homepage’s By voice example and the full reader’s Post history.

| State | Appearance | Behavior |
| --- | --- | --- |
| At rest | White, square-edged row with a thin gray horizontal divider. The date uses muted monospaced type and the title uses regular sans serif. | The date and title share one click target at least 46 px tall. |
| Hover | A faint gray fill extends across the row. | Moving the pointer leaves the displayed post in place. |
| Selected | A 2 px blue underline sits under the date. The title gains semibold weight. | One row identifies the displayed post. Its underline and weight remain visible during hover and keyboard focus. |
| Keyboard focus | A 2 px blue outline sits inside the entire row. | Tab moves focus independently of selection. Enter activates a link or button. Space also activates a button. |

Align the dates in one column and let long titles wrap in the next. Use the action blue (`--commentary-action`), divider (`--v2-light-line`), hover surface (`--v2-light-bg1`) and semibold weight (`--weight-medium`) from the client palette.

Use a native button with `aria-pressed` for an in-place choice. Use a link with a shareable URL and `aria-current="true"` for the current post in the reader. Both use the shared `.mf-post-row` rules in [the commentary stylesheet](../app/preview/commentary/preview.css).

## Voice identity and market direction

Use a borderless pastel circle for each voice. Keep the same fill on the chart, in the legend and beside the name. Use two voices by default and up to five in a dashboard comparison. Pair every color with a readable name and reveal the name on marker focus or hover. Bright blue is for brand and interactive states.

| Voice color | Fill |
| --- | --- |
| Iris | `#B5A3D4` |
| Ochre | `#E1B478` |
| Sea glass | `#87BCB1` |
| Dusty rose | `#C8879B` |
| Powder blue | `#97BBD8` |

## Landing-page chart markers

A solid, flat-based triangle marks a stated outlook. It points up in forest green (`--commentary-bullish`, `#24734E`) for a bullish view and down in brick red (`--commentary-bearish`, `#AB423F`) for a bearish view. Keep the horizontal position aligned with the post’s date. Place bullish triangles below the closing price and bearish triangles above it. Leave about 4 px between each tip and the line. Center a 5 px white circle with a 1 px ink outline on the plotted close for every post. Assign a direction only when the illustrative quote clearly expresses one.

Place the 7 px voice dot on the flat side of its 14 px triangle. It sits below a bullish marker and above a bearish marker. Maya uses iris and Ellis uses ochre across both charts and both stances. Expanded labels use ink text on the pastel fill. Keep the dot and triangle in one 32 px button. Repeat each voice’s name and dot in the legend and quote bylines.

Hover or keyboard focus reveals the same voice’s name at every matching marker across the landing charts. Labels expand outward from the flat edge in 150 ms. With reduced motion they open immediately. Other voices keep their dots. Moving away or pressing Escape dismisses the hover. A tap reveals that voice’s labels and selects only the tapped post. Each chart tracks its own selection. The selected post’s circle grows to 7 px with a 2 px outline. Its white center stays aligned with the same date and price. Keyboard focus adds a separate 2 px action-blue outline. Each button announces the voice, stance, date and closing price.

On the SPY and BTC landing charts, moving across the plot snaps the active point to the nearest displayed session’s closing price. A single faint, solid 1 px vertical guide runs down from that point and ends 4 px above the date label. The bottom label gives the date and the right label gives the closing price in the chart’s quoted unit. Hovering a post marker or its expanded label keeps the guide on that post’s date. Inspection leaves the selected post in place. Keyboard users can focus the plot and step through closes with the arrow keys, or jump to either end with Home and End. Escape dismisses the readout.
