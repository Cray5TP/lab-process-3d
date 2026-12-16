<p align="center"><img src="assets/hero.ko.png" alt="공정 단계를 챔버 안에서 들여다봐요. 3D 장면 28개, 단계 132개, 콘솔 오류 0개." width="100%"></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-191919?style=flat-square" alt="MIT"></a>
  <img src="https://img.shields.io/badge/three.js-r170-338ced?style=flat-square" alt="three.js r170">
  <img src="https://img.shields.io/badge/python-3.12-00a888?style=flat-square" alt="Python 3.12">
  <img src="https://img.shields.io/badge/tests-4_passing-00a888?style=flat-square" alt="테스트 4개 통과">
</p>

<h1 align="center">🧊 공정 단계와 실험 장비를 보여 주는<br>인터랙티브 3D 장면 28개, 단계 132개, 콘솔 오류 0개.</h1>

<h3 align="center">스퍼터링, ALD, PECVD, ICP-RIE, 리소그래피, XPS, SEM, TEM 등을 돌려 보고 단계별로 재생할 수 있는 three.js 단면 장면이에요. 움직이는 SVG 장비 그림 9개도 들어 있어요.<br>개수와 시간은 추정이 아니라 헤드리스 Chromium에서 직접 쟀어요.</h3>

<br>

<table align="center"><tr>
<td align="center" width="33%"><h2>🎬 28</h2><b>3D 장면, 재생 단계 132개</b><br><sub>장면 코드 542 KB, 빌드 단계 없음</sub></td>
<td align="center" width="33%"><h2>⏱️ 2.2초</h2><b>첫 화면까지 중앙값</b><br><sub>최대 3.1초 · 소프트웨어 GL, GPU 없음</sub></td>
<td align="center" width="33%"><h2>🖼️ SVG 9개</h2><b>움직이는 장비 그림</b><br><sub>글자 겹침 검사 0건</sub></td>
</tr></table>

<p align="center"><a href="#-실행">🚀 실행</a> · <a href="#-결과">📊 결과</a> · <a href="#%EF%B8%8F-동작-방식">⚙️ 동작 방식</a> · <a href="README.md">🇺🇸 English</a></p>

<p align="center"><img src="assets/results.ko.png" alt="장면별 로딩 시간과 재생 fps" width="100%"></p>

<p align="center"><img src="assets/scene.gif" alt="ALD 장면의 네 단계를 실제 페이지에서 캡처한 GIF" width="70%"><br><sub><code>ald</code> 장면을 실제 페이지에서 캡처했어요: TMA 펄스, N₂ 퍼지, H₂O 펄스, N₂ 퍼지.</sub></p>

<p align="center"><img src="assets/posters.png" alt="28개 장면의 포스터" width="100%"></p>

> [!TIP]
> 뷰어는 설치도 빌드도 필요 없어요. `python -m http.server -d web 8000` 을 실행하고 <http://localhost:8000/> 를 열어 카드를 누르거나, `view.html?scene=sputter` 로 바로 가세요.

<p align="center"><img src="assets/flow.gif" alt="장면을 추가하는 네 단계: 파일 작성, 색인·포스터, 확인, 검사 실행" width="88%"></p>

## 🌱 처음이라면

칩이나 얇은 코팅은 안을 들여다볼 수 없는 밀폐된 장비(진공 챔버) 안에서 만들어지는데, 교과서의 장비 그림은 평면이에요. 이 프로젝트는 웹 브라우저에서 열 수 있는 작은 3D 모델 28개를 줘요. 돌려 보고, 단면으로 잘라 보고, "다음"을 눌러 공정의 각 단계가 차례로 일어나는 걸 볼 수 있어요(예: 가스 한 번 주입, 청소, 다음 가스 주입). 측정 장비를 애니메이션으로 그린 그림 9개도 있어요. 장비를 쓰기 전에 그 장비가 뭘 하는지 이해하고 싶은 학생, 선생님, 연구실 신입에게 맞아요. 정확한 시뮬레이터가 아니라 가르치기 위한 스케치예요. 대표 숫자 **28개 장면, 132단계, 콘솔 오류 0**은 있는 것의 개수, 그리고 모든 장면이 오류 메시지 없이 열리는지 확인한 결과예요. **2.2초**는 장면 하나가 나타나는 데 걸리는 시간이에요.

## 전후 비교

<p align="center"><img src="assets/before-after.ko.png" alt="전후 비교" width="100%"></p>

같은 스퍼터링 장면의 첫 단계(왼쪽, 아직 박막 없음)와 마지막 단계(오른쪽, 산화물 박막이 쌓임)를 헤드리스 Chromium으로 찍은 화면이에요. `python analysis/before_after.py`로 다시 만들어요.

## 🤔 왜 만들었나요

스퍼터 챔버나 TEM 칼럼을 그린 교과서 그림은 평면이고, 정작 궁금한 건 *순서대로 무슨 일이 일어나는지*예요. 이 저장소의 장면은 파일 하나가 단면 3D 모델을 만들고, 부품 이름표를 달고, 짧은 단계 4~6개를 재생해요(예: TMA 펄스, 퍼지, H₂O 펄스, 퍼지). 전부 정적 파일로 돌아가요.

| 무엇 | 어디 | 명령 |
|---|---|---|
| 3D 장면 28개 (증착·식각·패터닝·계측·분석) | `web/scenes/` | `python -m http.server -d web 8000` |
| 포스터 썸네일이 있는 장면 목록 | `web/index.html` | `/` 열기 |
| 움직이는 SVG 장비 그림 9개 + 겹침 검사기 | `equip_gen/` | `python equip_gen/run.py --out web/equip` |
| 포스터 사진 (헤드리스 Chromium) | `tools/posters.py` | `python tools/posters.py [id ...]` |
| Claude Code 스킬: 장면 추가법 | `skills/lab-process-scene/` | `~/.claude/skills/` 에 복사 |
| 내 페이지에 장면 끼우기 | `web/embed.js` | `el.innerHTML = fig3d('ald')` |

## 🚀 실행

<p align="center"><img src="assets/terminal.gif" alt="SVG 생성, 색인, 포스터 렌더, 테스트를 실제 출력으로 보여 주는 터미널" width="88%"></p>

```sh
git clone https://github.com/Cray5TP/lab-process-3d
cd lab-process-3d
python -m http.server -d web 8000     # 또는: npx serve web
# http://localhost:8000/ 또는 http://localhost:8000/view.html?scene=sputter 를 열어요
```

ES 모듈은 `file://` 에서 안 열려서 정적 서버가 필요해요. URL 옵션: `step=2&k=.5`(단계로 이동), `play=0`(멈춤), `ex=1`(분해), `theme=dark`, `labels`, `nums`, `legend`.

도구와 테스트에는 `pip install playwright pillow && playwright install chromium` 이 필요해요.

```sh
python tools/build_index.py                 # web/scenes.json
python tools/posters.py                     # web/poster/*.jpg
python equip_gen/run.py --out web/equip     # SVG + 겹침 검사 (--png 로 스크린샷)
python -m unittest discover tests -v        # 테스트 4개
python analysis/bench.py                    # analysis/results.json 다시 씀
```

## 📊 결과

2026-12-14, PC 한 대에서 쟀어요: AMD Ryzen 9 7950X3D(32스레드), Windows 11, 헤드리스 Chromium 156, **소프트웨어 GL(SwiftShader, GPU 없음)**, 1280×800. 장면별 원본 수치는 [analysis/results.json](analysis/results.json)에 있어요.

- **로딩:** 장면마다 새로 3번 열어 세 번째 프레임이 그려질 때까지 잰 중앙값이에요. 전체 중앙값 2.2초, 가장 느린 장면 3.1초예요. 이 렌더러에서는 10개가 0.6~1.0초, 18개가 1.9~3.1초로 두 무리로 나뉘어요.
- **재생:** 단계 재생 중 3초 동안 초당 `requestAnimationFrame` 호출 수이고, 장면마다 1번 쟀어요. 중앙값 9.0fps, 범위 3.2~18.1예요. CPU로 그린 수치라서 GPU가 있는 일반 브라우저의 값과는 달라요(그쪽은 안 쟀어요).
- **테스트:** 모든 장면이 콘솔 오류 없이 열리고, 다음 버튼을 누르면 단계가 넘어가고, 화면이 비지 않아요. 모든 SVG는 유효한 XML이고 한글이 남아 있지 않으며 겹침 검사를 통과해요.

<table><tr>
<td width="50%"><img src="assets/sizes.ko.png" alt="그림 1 장면 코드 크기와 단계 수"><br><sub><b>그림 1</b> 장면 코드 총 541.6 KB, 장면당 중앙값 18.4 KB, 단계 132개.</sub></td>
<td width="50%"><img src="assets/svg-xrr.ko.png" alt="그림 2 XRR SVG"><br><sub><b>그림 2</b> 생성한 SVG 9개(합계 234.8 KB) 중 <code>xrr.svg</code>. 반사율 곡선은 손으로 그린 게 아니라 Parratt 식으로 계산했어요.</sub></td>
</tr><tr>
<td><img src="assets/svg-sem.ko.png" alt="그림 3 SEM SVG"><br><sub><b>그림 3</b> <code>sem.svg</code>. 빔·전자·주사가 CSS만으로 움직여요.</sub></td>
<td><img src="web/poster/xps.jpg" alt="그림 4 XPS 장면 포스터"><br><sub><b>그림 4</b> <code>xps</code> 장면 2단계(광전자 방출), <code>tools/posters.py</code> 로 렌더했어요.</sub></td>
</tr></table>

**좋은 값과 나쁜 값:** 로딩 시간은 낮을수록 좋고 몇 초면 괜찮아요. 이 숫자는 그래픽 카드 없이 잰 거라 보통 컴퓨터에서는 더 빠를 거예요. 프레임 수(fps)는 높을수록 부드러워요. 30 이상이면 매끄럽고 10 아래면 끊겨 보여요. 이번 중앙값 9 fps는 느린 컴퓨터에서의 값이지 여러분이 보게 될 값이 아니에요. "콘솔 오류 0"과 "글자 겹침 0"이 좋은 값이에요. 다른 숫자라면 깨진 장면이나 어수선한 그림이라는 뜻이에요.

## ⚙️ 동작 방식

- **장면 하나 = 파일 하나.** `web/scenes/<id>.js` 가 `{ title, spec, view, build(ctx) }` 를 내보내요. `build` 는 `steps` 와 `update({step, k, ...})` 를 돌려주고, 상태를 단계와 진행도만으로 계산하기 때문에 되감기가 돼요. `web/core.js` 는 공용 뷰어예요(단면, 이름표, 단계 막대, 테마, 분해 슬라이더).
- **빌드 단계 없음.** import map으로 three.js 한 벌을 불러와요. 포스터를 먼저 보여 주고 `embed.js` 에서는 눌렀을 때만 3D를 띄워요.
- **SVG 생성기.** `equip_gen/f_*.py` 가 CSS 애니메이션이 든 SVG 문자열을 만들고, `common.py` 가 글자 폭을 추정해 겹치거나 화면 밖으로 나간 글자를 `Fig.check()` 로 잡아요.
- **장면 추가:** `skills/lab-process-scene/SKILL.md`(Claude Code 스킬 형식이지만 일반 안내서로도 읽혀요).

## ⚠️ 한계

- 설명용 개략 모델이지 시뮬레이터가 아니에요. 크기와 각도는 과장했고(장면 부제에 적어 뒀어요), 일부 곡선(Parratt 반사율, 브래그 기하)만 계산이며 대부분의 움직임은 설명용 연출이에요.
- 물리·화학 문구는 분야 전문가나 영어 원어민의 검수를 받지 않았어요. 제 한국어 노트에서 기계 번역한 뒤 손으로 다듬었으니, 틀린 곳은 이슈로 알려 주세요.
- 소프트웨어 GL의 헤드리스 Chromium에서만 시험했어요. Firefox, Safari, 휴대폰, 실제 GPU는 재지 않았어요.
- `file://` 에서는 안 돼요(ES 모듈). 이름표가 많은 장면은 좁은 화면에서 붐벼요(640 px 아래에서는 번호 배지로 바뀌어요).
- 시료는 일반 재료(Si 웨이퍼, SiO₂, 산화막, 유리)이고, 설명의 수치는 교재와 장비 문서에서 가져왔지만 하나하나 원문과 다시 대조하지는 않았어요.

## 📖 용어 풀이

- **공정 단계 / 챔버 / 진공**: 공정 단계는 칩이나 코팅을 만드는 한 과정이에요. 챔버는 그 일이 일어나는 밀폐된 상자이고, 보통 공기를 빼서 진공으로 만들어요.
- **박막 / 웨이퍼 / 산화물 / 기판**: 두께가 수 나노미터에서 마이크로미터인 얇은 코팅, 칩을 만드는 얇고 둥근 실리콘 조각, SiO₂(유리 같은 것)처럼 산소가 든 화합물, 그리고 코팅을 입히는 바탕면이에요.
- **증착(deposition) / 식각(etch) / 패터닝**: 표면에 얇은 층을 더하는 일, 물질을 깎아 내는 일, 어디에 물질을 남기고 어디를 없앨지 모양을 만드는 일이에요.
- **스퍼터링 / 증발(evap)**: 스퍼터링은 에너지를 가진 기체 이온으로 고체 "타깃"에서 원자를 떼어 내 표면에 코팅으로 앉히는 방법이에요. 증발은 물질을 가열해 그 증기가 표면에 코팅되게 하는 방법이에요.
- **ALD(원자층 증착)**: TMA와 H₂O 같은 가스를 번갈아 넣고 그 사이에 청소(퍼지)를 해서, 원자 한 층씩 코팅을 쌓는 방법이에요.
- **TMA / 퍼지 / 펄스**: TMA는 산화 알루미늄 코팅에 쓰는 가스예요. 펄스는 가스를 짧게 넣는 것이고, 퍼지는 비활성 질소(N₂)로 챔버를 씻어 내는 거예요.
- **PECVD**: 플라스마(전기로 들뜬 기체)의 도움으로 더 낮은 온도에서 가스로 막을 만드는 방법이에요.
- **RIE / ICP-RIE**: 표면과 반응하면서 부딪히기도 하는 플라스마로 깎는 방법이에요. ICP는 더 강한 플라스마 원천이에요.
- **리소그래피(litho)**: 빛으로 코팅된 웨이퍼에 무늬를 찍어 내는 일이에요. 스텐실 같아요.
- **계측(metrology)**: 두께처럼 웨이퍼 위의 것을 재는 일이에요.
- **분석·특성 평가 장비**: **XPS**(X선이 때려 낸 전자로 표면의 원소와 결합을 읽어요), **AES**(같은 생각이지만 오제 전자를 써요), **SIMS**(이온을 벗겨 내며 깊이별 성분을 읽어요), **SEM / TEM**(전자현미경이에요. 하나는 표면을, 하나는 아주 얇은 시료를 투과해서 봐요), **AFM**(작은 바늘이 표면 높이를 더듬어요), **EDS/WDS**(전자현미경 안에서 X선으로 원소를 알아내요), **XRD / XRR / XRF**(X선으로 결정 구조, 막 두께와 거칠기, 들어 있는 원소를 알아내요), **Raman / FTIR**(빛으로 분자 결합을 보여 줘요), **엘립소미터**(반사된 빛의 변화로 막 두께를 읽어요), **FIB**(집속 이온빔으로 아주 작은 단면을 잘라 내요), **접촉각**(물방울이 표면에 앉은 모양), **4점 탐침 / Hall**(전기 저항과 전하 운반체를 재요).
- **졸-겔(sol-gel)**: 액체가 젤을 거쳐 고체가 되는 과정으로 코팅을 만드는 방법이에요.
- **GAA 나노시트 / HBM 본딩 / 하이브리드 계측**: 요즘 트랜지스터 설계, 쌓은 메모리 칩을 붙이는 것, 그리고 여러 측정 방법을 섞어 쓰는 거예요.
- **Parratt / Bragg**: X선이 층에서 반사되고 결정에서 회절하는 방식을 나타낸 교과서 공식이에요. 여기서는 일부 곡선을 계산하는 데 써요.
- **단면 / 분해도(exploded view)**: 모형을 잘라 안을 보는 것, 부품을 서로 떼어 늘어놓은 보기예요.
- **three.js / WebGL / 소프트웨어 GL(SwiftShader)**: 웹 페이지에 3D를 그리는 라이브러리, 그 뒤의 브라우저 기능, 그래픽 카드 없이 주 처리 장치로 3D를 그리는 방법이에요.
- **ES 모듈 / import map / 정적 서버**: 자바스크립트를 여러 파일로 나누는 요즘 방식, 각 파일이 어디 있는지 알려 주는 목록, 그리고 파일만 건네주는 간단한 웹 서버예요. 브라우저가 `file://`에서는 ES 모듈을 막아서 서버가 필요해요.
- **헤드리스 Chromium / Playwright**: 창 없이 도는 Chrome 엔진, 그리고 그걸 시험용으로 조종하는 도구예요.
- **SVG / CSS 애니메이션**: 글자로 된 그림 형식, 그리고 페이지의 스타일 규칙으로 넣은 움직임이에요.
- **콘솔 오류**: 웹 페이지가 브라우저의 숨은 기록장에 남기는 오류 메시지예요.
- **fps / `requestAnimationFrame`**: 초당 프레임 수, 그리고 프레임마다 그리는 브라우저 호출이에요.
- **중앙값**: 결과를 순서대로 세웠을 때 가운데 값이에요.
- **포스터**: 장면의 정지 그림이에요. 먼저 보여 주고, 3D는 클릭할 때만 불러와요.
- **Claude Code 스킬**: AI 코딩 도우미에게 새 장면을 추가하는 법을 가르치는 지침 폴더예요.
- **unittest**: 파이썬에 들어 있는 테스트 도구예요.

## ⭐ 도움이 됐다면

별을 눌러 주시고, 보고 싶은 장비나 공정 단계를 이슈로 남겨 주세요.

## 📄 라이선스

MIT, [LICENSE](LICENSE) 참고. three.js도 MIT이고 [THIRD_PARTY.md](THIRD_PARTY.md)에 적었어요.
