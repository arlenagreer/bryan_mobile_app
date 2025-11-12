# How to Use These Files in Figma or Claude

## Figma
1. Import `design-tokens.json` with a tokens plugin (e.g., Tokens Studio) to create color/text styles.
2. Use `component-map.yaml` to define components and placeholders for auto-layout building.
3. Paste prompts from `storyboard-prompts.md` into your image model or a Figma UI generator plugin.
4. Use `interaction-model.csv` with a prototyping plugin to wire transitions.
5. Replace paths in `assets-manifest.json` with real assets and link them to Figma components.

## Claude / ChatGPT (Code generation)
- Provide: the UX spec markdown, `design-tokens.json`, and `component-map.yaml`.
- Ask: "Generate responsive HTML/JS/CSS screens for Splash → Permissions → Capture → Scanning → Parse Review → Profile using tokens."
- Use `index.html`, `styles.css`, and `script.js` here as a starter; extend with additional screens per the component map.

## Tips
- Keep tokens stable. Changing token keys breaks bindings.
- Export PNGs from Figma and drop into `assets/` matching `assets-manifest.json`.
- For realism, add sample photos (truck, business card) to the prototype's viewfinder background.
