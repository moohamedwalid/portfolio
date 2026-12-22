# Cabinet Grotesk — the brand's Latin face

In use on the site since 22 Dec 2026: `style.css` sets Latin type in
Cabinet Grotesk at three weights, and Mohawla stays the only Arabic face.

    Bold    700  primary   — titles, labels, figures
    Medium  500  secondary — nav, sub-heads, project tags
    Regular 400  supporting— body copy, captions, footer

The `.woff2` files below are the ones the site loads; the OTFs are the source
files as he sent them.

## What is here

Eight OTF weights, source files as he sent them (Version 1.000, 465 glyphs,
1000 units per em, family name "Cabinet Grotesk"):

    Thin · Extralight · Light · Regular · Medium · Bold · Extrabold · Black

## Licence, as the files state it

The licence text embedded in the font:

> This Font Software is protected under domestic and international trademark
> and copyright law. You agree to identify the ITF fonts by name and credit the
> ITF's ownership of the trademarks and copyrights in any design or production
> credits.

Terms: https://fontshare.com/terms — Indian Type Foundry / Fontshare, free for
commercial use. Designer: Shiva Nallaperumal.

Credit ITF by name wherever the face is shown in production or design credits.

## How the woff2 files were made

1. Convert the weights actually used to `.woff2` and drop those next to the
   site's other fonts. `fonttools` with `brotli` does it:

       python3 -c "from fontTools.ttLib import TTFont; f=TTFont('CabinetGrotesk-Regular.otf'); f.flavor='woff2'; f.save('CabinetGrotesk-Regular.woff2')"

2. Add the `@font-face` rules and change `--lat` in `style.css`. Mohawla stays
   the only Arabic face; nothing else changes.
3. Do not touch the Arabic side — this face never sets Arabic.
