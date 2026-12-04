# Sprites

2D side-view sprites of the Clerk Van, rendered from `scripts/van/clerk_van.glb` in a flat,
inked, screen-print style (3-step cel shading plus a screen-space ink pass) for the side-scrolling
game. The van faces screen-right; the images have a transparent background.

- `van-body.png`: the body seen from its right side, wheels hidden, 1600 px wide (8 px padding).
- `van-wheel.png`: one wheel (`Wheel_FR`) at the same scale, square, centred on the axle. Draw it
  under the body at each axle point and rotate it to spin.
- `van.json`: `scale` (px per model unit), `body` size, `wheel.size` / `wheel.radius`, `wheels`
  (axle centres in body-image px, front wheel first) and `groundY` (ground contact line in
  body-image px, below the body image's bottom edge).

## Regenerate

```sh
node apps/web/scripts/van/render-van.mjs
```

The script serves `public/` and `node_modules/three` on a local port, opens
`scripts/van/render-van.html` in headless Chrome through `playwright-core` and saves what the page
renders. It needs:

- Google Chrome (`/Applications/Google Chrome.app/...`, `google-chrome` or `chromium`; override
  with `--chrome <path>` or `CHROME_PATH`). WebGL runs on SwiftShader, no GPU needed.
- `playwright-core` resolvable from `apps/web`, or `PLAYWRIGHT_CORE_PATH=/path/to/node_modules/playwright-core`.

Useful flags: `--out <dir>` renders somewhere else, `--preview <file.png>` saves a composite with
the wheels in place, `--opt key=value` overrides any of the defaults at the top of
`render-van.html` (ink widths, light, gradient steps, tyre/metal colours, paper tint, supersample).
`--debug-dir <dir>` with `--opt debugLayers=true` dumps the depth, normal and edge layers.

Note: the model's triangle winding is inconsistent, so the ink is not three's `OutlineEffect`
(back-face shell) but an edge detection on depth and normals; `--opt outlineMode=shell` switches to
the shell for models with clean winding.

## Credits

The van model is "Clerk Van" by Jibaru (https://github.com/Jibaru/clerk-van), built on "Ford
Transit With Light Bar" by circlegent (Sketchfab), CC BY 4.0. See `public/models/CREDITS.md`.
