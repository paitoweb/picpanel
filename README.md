# PicPanel

PicPanel is an Adobe XD panel plugin created in 2020 to help designers adjust images directly inside their prototypes. Instead of leaving XD to make quick corrections elsewhere, the plugin lets you preview and apply image edits such as RGB balancing, shading, tint, exposure, contrast, grayscale, and sepia from the plugin panel itself.

This repository is being published as an archived portfolio release. It preserves the source code and visual material of the plugin, with public-facing cleanup applied to remove private licensing leftovers, generated artifacts, backups, and unrelated experiments from the original working folder.

This is a source-focused historical snapshot, not a maintained package or a guaranteed reproducible build.

The code is publicly visible for portfolio and historical reference purposes, under a custom source-available license included in this repository. It is not being released as open source.

![PicPanel icon](images/icon@72px.png)

## Screenshots

<p>
  <a href="docs/media/01-image-preview.png">
    <img src="docs/media/01-image-preview.png" alt="PicPanel image preview" width="420">
  </a>
  <a href="docs/media/02-color-balancing-shading-tint.png">
    <img src="docs/media/02-color-balancing-shading-tint.png" alt="PicPanel color balancing, shading and tint" width="420">
  </a>
</p>

<p>
  <sub>1. Image Preview</sub> &nbsp;&nbsp;&nbsp;&nbsp;
  <sub>2. Color Balancing, Shading and Tint</sub>
</p>

<p>
  <a href="docs/media/03-exposure-contrast.png">
    <img src="docs/media/03-exposure-contrast.png" alt="PicPanel exposure and contrast" width="420">
  </a>
  <a href="docs/media/04-filters.png">
    <img src="docs/media/04-filters.png" alt="PicPanel filters" width="420">
  </a>
</p>

<p>
  <sub>3. Exposure and Contrast</sub> &nbsp;&nbsp;&nbsp;&nbsp;
  <sub>4. Filters</sub>
</p>

## Overview

- Edit selected images from inside Adobe XD.
- Preview adjustments before committing them.
- Apply RGB color balancing, shading, and tint controls.
- Adjust exposure and contrast.
- Apply grayscale and sepia presets.
- Reset the selected image back to its original bytes.
- Toggle auto-apply to push changes directly to the selected element.

According to the original product description, PicPanel performs image processing locally inside the plugin, without uploading image pixels to an external image-processing service during filter application.

## Preset Collections

| Sepia | Grayscale |
| --- | --- |
| ![Sepia collection](images/collection-sepia.png) | ![Grayscale collection](images/collection-grayscale.png) |

## Historical References

- Medium announcement: [PicPanel plugin for Adobe XD](https://medium.com/@fabricio_12873/picpanel-plugin-for-adobe-xd-a44a2259608a)
- Adobe Exchange listing: [PicPanel | Adobe Exchange](https://exchange.adobe.com/apps/cc/cce60a84/picpanel)

## What This Repository Contains

- `src/App.jsx`: main panel application, selection handling, preview generation, and image editing flow.
- `src/util/colorize.js`: pixel-level image transformations for RGB, contrast, sepia, grayscale, tint, shading, and exposure-related adjustments.
- `src/controllers/PanelController.js`: Adobe XD panel lifecycle bridge.
- `src/components/FilterAmount.jsx`: reusable slider/input control used by the panel.
- `manifest.json`: Adobe XD plugin metadata.
- `webpack.config.js`: historical build configuration used during development.

## Tech Stack

- Adobe XD panel plugin
- React 16
- webpack 4
- UXP / Adobe XD plugin APIs
- `pngjs` for pixel manipulation

## Repository Scope

- The repository is public for code reading, portfolio presentation, and historical reference.
- Use is governed by the custom license in `LICENSE`, rather than an open-source license.
- Generated runtime artifacts, local debug configuration, and obsolete experimental files were intentionally removed from the public snapshot.
- The original Adobe XD ecosystem and some historical dependencies are preserved only as context in the source and metadata.
- Build and installation are not the focus of this publication pass.

## License

This repository uses a custom source-available license. See `LICENSE` for the complete terms.

## Known Limitations

- The repository does not currently include automated tests.
- Dependencies and APIs reflect the Adobe XD environment of 2020.
- Some package references remain historical and may not map cleanly to a modern clean-room setup.

## Project Structure

```text
.
├── docs/
│   └── media/
├── images/
├── src/
│   ├── components/
│   ├── controllers/
│   └── util/
├── manifest.json
├── package.json
└── webpack.config.js
```

## Credits

Created by Fabrício Farias.
