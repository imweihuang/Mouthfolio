# Mouthfolio client design guide

This documents the public client’s implementation of the 14 December 2026
design standard. Use the ink and grey compass on white. Keep blue in reserve
for an explicit brand purpose. Links, focus, selection and primary actions use
ink. The [client tokens](../app/tokens.css) define the palette and the
[import manifest](import-manifest.json) pins the artwork and palette sources.
Update those files and the design checks together when the standard changes.

Use Source Serif 4 for the landing headline, section titles and quotations,
system sans for controls and supporting text, and monospace for dates and
prices. Keep the two fictional examples self-contained. Label the people,
quotes and simulated prices next to each chart. Offer early access only
when a valid request destination is configured. The opt-in local waitlist
preview is clearly labelled and never submits or saves contact data.

## The opening screen

The first example doubles as the hero artwork. Place it next to the headline on desktop and directly below it on phones. The price line draws once and the investor markers appear along it. Show the complete chart immediately with reduced motion or on interaction. The headline stays still. Use a single hairline between sections. Define a Mouthfolio beside the example and link directly to the voice map.

## Fictional landing examples

By asset shows only the two opposing direct views on Anthropic (ANT). Keep both dated quotes visible and say how many of the five Anthropic posts are shown. Selecting one moves the chart guide to the corresponding close. By voice opens with Maya’s Mouthfolio and follows all six Bitcoin posts. The December 12 post shows the two daily closes behind her change of mind. Previous and next controls step through the original words in order. Prices are simulated in USD for ANT and USDT for BTC. Use a linear UTC axis on both charts. Faint dotted connections bridge the breaks between ANT sessions. Inspecting a gap snaps to the nearest recorded close. BTC includes all hours. The daily Bitcoin close is the hourly endpoint at midnight UTC on the following day.

Draw a fine ink line. Upward green triangles below the close and downward red triangles above it indicate direct views. Use the words Bullish and Bearish alongside their shapes. Use a voice dot on the flat side of each triangle. Maya has an iris dot and Ellis an ochre one. Use a name alongside the colour on the shared chart and label the single voice on the Bitcoin lane. Keep the conditional view in the separate lane with a hollow ink ring. Reserve green and red for direct views with words and triangles. Direct views retain a solid dot even when selected. Mention-only entries use a grey square in the lane, map, legend and post list. Mentions stay off the price line.

Keep the asset name visible during inspection. A marker tap brings the matching quote into view on phones. Use a grey wash for selection. Arrow keys step between views. Full post opens a dialog showing the exact excerpt, surrounding text and the last hourly close before the post. Escape closes the dialog and restores focus.

Lead By voice with the expanded treemap. Size tiles by the number of posts mentioning each asset. One post can mention multiple assets. Use a light grey field with a darker grey wash and an ink edge for the active tile. Explain that the map shows views, not holdings, above the tiles. Its December 16 cutoff stays fixed while reading earlier quotes. A triangle marks the most recent direct view. Label it with its date so earlier quotes can be inspected alongside it. Reconcile the ten posts with the fourteen mentions. Choosing BTC or ANT switches the chart and post reader to the selected asset. Use the archive for the complete list. Separate tightly spaced lane markers vertically on phones while preserving their horizontal timestamps. ETH and QQQ show only the relevant posts inline. Each post keeps its own stance and price. Mention-only assets never borrow a stance or price from a different asset. The first two topics span the map height and the smaller topics share the remaining column.

## Homepage controls

Use “Compare views” at all widths. In the optional local preview, lead with “Ask to join on X” and repeat the profile link near the footer. Keep the interactive signup demo secondary, using a filled grey button, with an editable sample address and a clear statement that no signup was made. For configured intake, repeat the primary access action at the hero and signup. Use the actual chart symbols in the reading guide. The header links to the explanation and the Mouthfolio X account. The footer uses the on-light lockup, ASOF Data attribution, and links for background and contact.
