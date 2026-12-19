# Cards paint above the HUD

The Health bars, the stats, Slip past, and Restart are DOM, so the bars and stats stay crisp and readable to screen readers and the buttons stay clickable. The cards are pixels on a canvas. A canvas is one bitmap: nothing drawn inside it can rise above a DOM layer that covers that canvas. The bars and stats have to stay readable, the buttons have to take clicks, and a dragged card has to cross the whole window in front of both. The title and the endings dim the whole table and have to cover the cards, while Health and Restart stay above that dim.

Two full-window canvases share the window.

The lower canvas catches the pointer and paints the title and the endings. It is cleared every frame and stays transparent apart from those overlays. The page background is the table colour.

The upper canvas paints only the cards. It is transparent, ignores the pointer, and sits above the HUD. A dragged card is drawn there, so it covers the stats and the buttons on its way across the window and is not clipped at the card row. Clicks fall through to the pills. The drag is heard by the lower canvas, which already covers the window.

While the title or an ending is showing, the upper canvas drops behind the lower one and the HUD moves above the dim. The overlay covers the cards. Health and Restart stay readable and clickable.

Both canvases share one device-pixel scale, so a card sits on the same pixel on either of them.

## Considered options

- **One canvas under the HUD.** This is how the page started. The HUD then paints on top of every card, so a drag slides under the stats and the buttons.
- **Raise that one canvas above the HUD.** The canvas is a full-window rectangle. Putting it above the HUD hides the stats and the buttons along with the cards.
- **A second canvas for the grabbed card only.** The drag crosses the HUD, and the buttons stay clickable. A card that is only hovering, or that overlaps the HUD while it sits in its Slot, stays underneath.
- **A canvas the size of the card row, centered above the HUD.** Cards at rest sit in front of the chrome, and buttons outside the box stay clickable. A drag past the box is clipped. The card is cut off where the canvas ends.
