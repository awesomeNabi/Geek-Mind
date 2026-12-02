# Geek Mind project website

The [Geek Mind project page](https://awesomeNabi.github.io/Geek-Mind/) is a bilingual static React / Vite site. The [Pages workflow](../.github/workflows/pages.yml) builds it with GitHub Actions and publishes the result to GitHub Pages.

## Local development

Run these commands from `website/` with Node.js 22 and pnpm 11.19.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm build` checks TypeScript and generates `dist/`. Use `pnpm preview` to serve that build. Relative asset paths support project URLs such as `/Geek-Mind/`. Each build copies project media into the site from [docs/assets](../docs/assets/). Edit the original media there.

## Chapters and media

The cover shows the original animated SVG sequence of a legged Go2, wheeled Go2, Ranger and PiPER. A playback control sits below the artwork. With reduced motion enabled the scene starts paused. Run `node scripts/check-scene.mjs` to check the animation or open `?scene-review&t=14.2` on the development server to inspect the Ranger pose. [Model artwork and sources](components/embodiment/)

Seven chapter openers pair large folio numbers and names with ruled paper backgrounds. A sticky guide follows the current chapter and provides direct links across the page. Section identifiers are shared by the guide, headings and deep links. The editorial palette follows the [Claude Fable film](https://x.com/claudeai/status/2094848572143407483).

| Chapter | Material |
| --- | --- |
| 01 · Robot trials | A shared action schema, three paired RoboVerse arm and scene trials, their recorded state replays and runtime evidence. Deployment profiles for Go2, ARX X5 and a mobile manipulator follow at `#embodiments`. |
| 02 · Runtime overview | The 2:34 user–agent recording with Chinese dialogue, plus the operator-interface walkthrough. |
| 03 · Task loop | Five vector studies follow observation, fusion, planning, execution and verification. |
| 04 · Architecture film | A 44-second animation follows external input, SQLite-backed DAG execution, embodiment routing, layered verification and recovery. The player includes a five-entry cue sheet and English and Chinese captions. [SVG scenes and renderer](scripts/architecture-film/) |
| 05 · Field demonstration | The original narrated project video shows the runtime in a physical environment. |
| 06 · Benchmarks | Optimus-1 / Minecraft and StarDojo / Stardew Valley. The [Optimus-1 data](../docs/assets/optimus-benchmark.json) defines the 24.36% mean over five advanced groups and identifies the wooden-shovel replay separately. |
| 07 · Resources | Source, deployment documentation and project coverage. |

The profile photograph of a Go2 with an AgileX PiPER arm was supplied by the project owner. The combined profile links to a deployment guide for Go2 with ARX and ROS 2 Foxy. The Go2 + Mid360 profile has its own ROS 2 Humble guide.

The archived Microduck integration and its recorded recovery evidence are available through the [Microduck guide](../MICRODUCK.md).

## Language and type

The **CN / EN** control switches page copy, controls, accessible labels, document language and metadata. English is the initial default. The browser stores the selected language when local storage is available. Edit [translations.ts](lib/translations.ts) for Chinese text, [i18n.tsx](lib/i18n.tsx) for language state, and [globals.css](app/globals.css) for typography and layout.

The Chinese display face, Geek Mind Song, is a WOFF2 subset of Noto Serif CJK SC Regular v2.001. The subset includes the characters used in the current translations. A system Chinese serif stack supplies additional characters. Roboto Mono and Source Han Sans CN are also available locally. [Noto Serif subset license](public/fonts/GeekMindSong-OFL.txt) · [Roboto Mono license](public/fonts/OFL.txt) · [Source Han Sans license](public/fonts/SourceHanSans-OFL.txt)

To refresh the display font after editing the translations, run the following from `website/` with Python 3, fontTools and Brotli. The source used here is the SC face at index 2 in Debian's `fonts-noto-cjk` package version `1:20220127+repack1-1`. The code preserves its copyright and license records and gives the subset its own family and PostScript names. [Upstream font source](https://github.com/notofonts/noto-cjk/tree/main/Serif)

```sh
python3 - <<'PY'
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

font = TTFont('/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc',
              fontNumber=2, recalcTimestamp=False)
assert font['name'].getDebugName(1) == 'Noto Serif CJK SC'
options = subset.Options()
options.name_IDs = options.name_languages = ['*']
options.layout_features = []
worker = subset.Subsetter(options)
worker.populate(text=Path('lib/translations.ts').read_text(encoding='utf-8'))
worker.subset(font)

family, postscript = 'Geek Mind Song', 'GeekMindSong-Regular'
names = {1: family, 3: postscript + '-2.001', 4: family + ' Regular', 6: postscript}
for record in font['name'].names:
    if record.nameID in names:
        record.string = names[record.nameID].encode(record.getEncoding())
cff = font['CFF '].cff
cff.fontNames = [postscript]
top = cff.topDictIndex[0]
top.FamilyName, top.FullName = family, family + ' Regular'
for index, fd in enumerate(top.FDArray):
    fd.FontName = f'{postscript}-{index}'
font.flavor = 'woff2'
font.save('public/fonts/GeekMindSong-Regular.woff2')
PY
```
