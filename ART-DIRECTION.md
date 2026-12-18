# مخطوطة ذهبية | Golden Manuscript

Golden Manuscript is the default. The city and battle retain their isometric geometry, assets, and controls. The map grades the terrain independently of the pins. Panels, resource strips, controls, and overlays share the same frame. Day retains parchment surfaces. Frost (`?look=frost`) is a reference preview, not a player setting. Use references for value structure and materials, never for copied assets or UI. Keep the top-left warm key (`#FFD9A6`), cool ambient (`#2C3A5E`), and shadows cast down and right. Darken the terrain before increasing saturation. The armies should read ahead of the keep and fog; use cool color, softened detail, and low local contrast to keep distant shapes back.

- Frame: ink `#08090B`, dark panel `#101216`, raised panel `#171A20`, gold `#D8A94F`, light gold `#F1D49A`, shadow gold `#8E6B2A`. Give resource strips a lit edge and a lower shadow; keep labels separate from highlights.
- World: sandstone `#D9C7A2` / `#B39C77` / `#6E5C42`; grass `#6B7A3C` / `#4A5729` / `#2E3A1B`; terracotta `#B4543A` / `#7C2E1E`; steel `#C6CEDA` / `#6E7A88`; night sky `#0A1126` / `#1B2440`.
- Value goals (sample at game scale): units at least 14 CIE L* from the adjacent terrain; buildings at least 20 above the adjacent courtyard; quiet stretches of terrain within 6; visible sky at least 10 below adjacent dark ground where framing permits. Use grayscale samples to check, and judge at phone scale: look from arm's length for two seconds, then look away. If all you remember is a brown smear, the composition fails.

## Arabic labels | وضوح النص العربي

- No shadda in UI button labels on any screen. Write `كمل`, not `كمّل`. At a small size on gold, a shadda over a meem can look like a dot and turn it into a feh. Check both the default label and any label shown after a tap or state change.
- Where a diacritic carries meaning and must remain, such as in a verse, a religious term, or a name, give it more room: draw the label larger or put it on a quieter, less stark field. Keep readable text contrast. Do not strip the spelling of a name, verse, or term to fit a button.
- The label passes only if it reads correctly **at the size it is drawn**, on its real background. Inspect the rendered Arabic shape at mobile size; source text, a zoomed-in image, or correct Unicode alone is not a pass.
