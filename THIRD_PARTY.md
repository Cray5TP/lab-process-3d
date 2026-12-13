# Third-party code

| Component | Where | License | Copyright |
|---|---|---|---|
| three.js r170 (`build/three.module.js`, and the `jsm` add-ons `OrbitControls`, `RoomEnvironment`, `CSS2DRenderer`, `RoundedBoxGeometry` and their imports) | `web/vendor/three/` | MIT | © 2010-2024 three.js authors |
| `assets/src/common.css`, `render.py`, `gif.py` (README image tooling) | `assets/src/` | MIT | same author as this repo, copied from the sibling repo claude-code-cost-crew |

The README image pipeline loads the Inter and JetBrains Mono fonts from Google Fonts when it renders (SIL Open Font License); the fonts are not redistributed in this repo, and the 3D viewer itself loads no external resources.

KaTeX and the Pretendard font, which sit next to three.js in the app this was extracted from, are **not** included: the viewer does not use them.

## three.js license text (copied from `web/vendor/three/LICENSE`)

The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
