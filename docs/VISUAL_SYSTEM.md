# Mouthfolio visual system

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

## Landing-page chart markers

An upward forest-green arrowhead (`--commentary-bullish`, `#24734E`) marks a bullish view. Its downward brick-red counterpart (`--commentary-bearish`, `#AB423F`) marks a bearish view. The “Stated outlook” key describes the meaning of these colors. Assign a direction only when the illustrative quote clearly expresses one.

Center the same notched arrowhead on the historical close for the post’s date. Rotate it half a turn for a bearish view. The paper-colored edge separates the mark from the price line. Maya uses a solid fill on both charts. Ellis uses a colored outline and a paper center. On the multi-voice chart, label each point with the speaker’s name. On Maya’s own chart, label it with her stance. Repeat the symbol, name and stance beside the quote for grayscale and color-blind readers.

The selected point’s label is semibold and underlined. Keyboard focus adds a separate 2 px action-blue outline. The mark keeps its size, position and voice treatment during selection. Each button announces the voice, stance, date and closing price.
