# Earlier research notes and version history

Extract everything. Open START.html. Pick a site on the map and open its forecast. Choose Ask about this site, then type “How much green cover came back?” or “Year 2 error”. More tools contains climate scenarios and sharing. In Report, expand the charts for the full study.

## How answers work

The public and offline app use BM25 word matching on the selected site's measurements, model results and a glossary. The top matching passages are shown with sources. No external chat service is required. The forecast itself still comes from the trained tree model. The question tool only explains the data. Ask about one year and the current site at a time. Check the source label as word matching can miss context.

## Optional local retrieval-augmented generation (RAG)

For local text generation use an installed Ollama server with a chat model available locally. Check the installed name with ollama list. For example, if using qwen2.5:1.5b, start Ollama and set the following before launching the Python server below.

    export FIRELENS_LOCAL_MODEL=qwen2.5:1.5b

PowerShell users can set the same variable with this command.

    $env:FIRELENS_LOCAL_MODEL="qwen2.5:1.5b"

Use the localhost website for this option. The browser sends the question and up to three retrieved passages to FastAPI. FastAPI asks the loopback model for an answer composed of exact quotes and accepts only complete matches. The browser displays the matching records and sources. If unavailable, it keeps the local search results. The model is not included. The route was tested using a simulated model response, including a fabricated measurement that was rejected. A live Ollama run remains unverified.

Rebuild START.html with python offline.py before running python tests/guide.py. In older instructions, “What shaped this forecast?” is now “What changed the prediction?” in simple mode.

# FireLens 4 | Research edition

Start with START.html for an offline demonstration. For local raster processing, use Python 3.12 in a virtual environment from this extracted folder.

    python -m pip install -r requirements.txt
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8090

Visit http://127.0.0.1:8090 and open Analyze. Upload sample9/pre_fire.tif and sample9/post_fire.tif in that order. Select the local analysis option and unzip the download. Inspect the three annual forecast bands in QGIS alongside the CSV and quality diagnostics. See /docs for API inputs. Use trusted files on your own machine. The public website runs browser analysis only.

## Review evidence

- Open the Milton study, ask about Year 2 error, then open geographic validation in the report. The helper uses local calculations and supports a limited set of questions. Recent NASA events require a network connection and are separate from model coverage.
- Compare public/data/geography.csv across five held-out countries and three horizons. A lower mean absolute error is better. The forest can lose to simpler forecasts.
- At Milton, across 110 matched patches in 12 spatial blocks, year-three errors were 0.03221 for optical, 0.09052 for radar and 0.03261 for both. This single-site retrospective experiment cannot establish general radar performance. The deployed model remains optical.
- All five California windows overlap external metadata footprints. This does not establish event identity. See overlap.csv in public/data. No independent external accuracy is claimed.
- Run python research/evaluate.py to repeat geographic tests and download metadata from DarthReca/california_burned_areas on Hugging Face. Run python research/fusion.py with the bundled radar inputs. research/radar.py is the network acquisition script. The hub directory contains local publication drafts.
- Run npm ci and npm test, then python -m pytest -q tests/test_api.py. For the integrated browser test set CHROME_BIN to Chromium and run python tests/integrated.py while the API is running. Regenerate START.html with python offline.py after website edits.

# FireLens | Final review build

Extract the complete folder, then open START.html in Chrome or Edge. Internet access is optional for the bundled analyses. For a local web server run npm ci and npm start using Node 22 or 24. The alternative container configuration is docker compose up --build. Guest access is the default. No live email service is configured.

## Presentation

1. Click Present, then Run demonstration. The demo uses site 030 near Milton, Australia, from the original test split. It advances every 8.5 seconds. Pause, Previous, Next and Exit are available.
2. Explain the original before and after images, initial greenness loss, weather and soil context. The six-input forest uses spectral features only.
3. At the forecast step pause before revealing observations. The reveal compares forecasts and later observed greenness. The hidden readings are a presentation feature. They remain in the shipped dataset. This is a retrospective analysis.
4. The final report can be printed or saved as PDF. Enable background graphics if needed. Saved images retain their source dates. Greenness alone does not establish recovery of the original ecosystem.
5. For manual verification use Map, select any green marker, Open forecast, Verify recovery. Australia 025 is a training site. Use 030 or 033 for the test demonstration. The forecast table averages all eligible squares, the error metric pairs predictions with available readings only. The reliability band applies to one example patch.
6. For uploads choose Analyze, then Upload images. The original science/event_027 pair produces 247 eligible squares and 741 forecast rows. The new sample9 pair produces 96 squares and 288 rows. Both are pipeline demos, not additional independent tests. Share site links from the deployed URL. Local file links work only on the same file system.

## Data and evaluation

The main 40-site Sentinel-2 experiment, eight India transfer sites and five-fire high resolution severity comparison retain their original trained models. This release contains inference assets, the new study and raw inputs for that extension, plus two example pairs. It is not a replacement archive for every original scene or training script.

The new study is separate. It uses quality-screened NASA MOD13Q1.061 composites (https://doi.org/10.5067/MODIS/MOD13Q1.061) from ORNL and annual USGS/USFS MTBS reference windows. See public/data/inventory_observations.csv for queries and coverage. Original responses are in extension9. Only complete NDVI and quality file pairs enter the snapshot. A total of 61 inventory centres have at least one qualifying composite. Of those, 60 have at least one cell with all three regression inputs/targets. These are coarse grid cells rather than Sentinel patches. A detection cluster may represent a managed fire, and some windows may overlap.

The MODIS product uses nominal 250 m cells. Keep reliability classes 0 and 1, NDVI raw values from -2000 to 10000 and at least 10% usable cells in the crop. For each cell take medians over available composites starting 16–65 days before the anchor, 32–80 days after, and within 54 days of nominal anniversaries. Cloud gaps and seasonality affect these comparisons. Windows are sampled intermittently. Some locations have no observations for particular years. The early window can still include active burning.

The auxiliary forest uses before and early greenness to estimate year-three greenness. The random split uses inventory IDs with seed 2027 and 38/7/15 train/validation/test IDs. See public/data/coarse_validation.csv for per-site errors. Mean test-site MAE is 0.0698 against a pre-event baseline of 0.1191. Each site receives equal weight. Spatial independence and fire boundaries are unverified. No country-wide or causal conclusion follows.

Separately, 24 US windows supplied 7,067 cells with at least 60% agreement on a single MTBS class. The four-class retrospective forest uses before, early and first-year greenness. Its pooled macro F1 is 0.6706 under leave-one-window-out evaluation. Annual MTBS rasters can contain neighbouring fires. This is not field validation or an immediate severity forecast. Look in Report > Model results for the confusion matrix, limitations and CSV exports.

## Reproduction and collection

Use Python 3.12 and pip install -r requirements.txt. Install GDAL command line utilities (gdalinfo, gdal_translate) for automatic prediction. From the project root run python science/context9.py to rebuild the auxiliary results using the frozen inputs. Rebuilding overwrites derived CSVs and public/extension9.js. Use a copy for new experiments. The extend9.py collection script requests further candidate MODIS subsets and can take a long time. Additional raw MTBS windows beyond the supplied subset require corresponding reference exports. Freeze and validate a new split after expanding the study.

For catalogue discovery and a new Sentinel pair use the command generated in Upload images or run

    python science/acquire.py event_030 new_pair --before 60 --after 60 --cloud 30

Use --catalog-only for metadata. Use a new output directory for retries. Acquisition depends on Earth Search and public AWS byte ranges. Up to 100 catalogue records and five candidate crops per side are considered. Only same-zone Sentinel-2 assets are accepted. The centre crop is an independent selection and can differ from the benchmark. Surface reflectance uses asset offsets, 20 m alignment and classes 4, 5 and 6. At least one 16 by 16 patch needs 192 paired pixels. Landsat context depends on public asset access and was not validated for inference. The remote provider and map services can receive selected coordinates. Do not submit private imagery or credentials.

## Tests and limitations

Run npm test. With Playwright Chromium installed set CHROME_BIN to its executable, then run python tests/final.py, python tests/forecast.py and python tests/upload9.py. The GitHub workflow is supplied for later use. Live voice recognition needs browser support and microphone permission. Help contains a Hindi quick guide. Neither a full translation nor an emergency notification system is provided.

Earth illustration uses https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg and https://threejs.org/examples/textures/planets/earth_clouds_1024.png. Place labels use GeoNames CC BY 4.0 and Natural Earth. Sentinel imagery contains modified Copernicus data. The globe's clouds are illustrative.

## 4.1 validation additions

Open Report → Model results → What shaped this forecast? Choose a year. For each site, research/checks.py evaluates all 64 feature combinations against a fixed training-mean reference. Contributions sum to the forest output for the mean inputs minus the reference output. They describe model behavior, including feature interactions, and cannot establish environmental causes.

Run python research/checks.py from the root to regenerate public/data/reliability.csv and public/checks12.js. The validation residual order statistic uses ceil(0.9 × (n+1)) for each horizon. Coverage is measured separately on available test patches. The experiment uses the existing model and splits. Shared geography and validation reuse limit interpretation. Missingness is simulated by replacing all three post-fire readings together with training means at a random 20% probability, seed 42. Real clouds can have different spatial patterns.

The hosted NASA route can cache responses for ten minutes. Reports include prescribed burns. Local and offline builds rely on direct NASA access for refresh.

Optional acquisition requires a registered Earth Engine project. Paste research/acquire.js into the Earth Engine Code Editor. Choose one site using a zero-based index, inspect the source dates and map layers, then start only the desired Drive tasks. The script uses fire detection anchors, so verify actual fire dates before accepting imagery. It requests a new 256 by 256 grid and masks pixels outside the vegetation, bare ground and water classes. Check cloud contamination and valid area manually. Do not mix these new composites with the original benchmark without a new evaluation. Only JavaScript syntax was checked here. No cloud exports were started.

## Exposed ground and plant recovery

Choose Analyze → Vegetation recovery for a core study site. The panel screens 320 m squares using a drop in greenness of at least 0.10, a burn ratio drop of at least 0.27 and a rise in the Bare Soil Index. These thresholds support exploration only. The chart uses complete annual readings from the same squares and divides the change from the immediate post-fire average by the initial average loss. The CSV includes flagged squares with an inclusion field. The broader restoration screening uses different criteria. Neither vegetation greenness nor NASA POWER site wetness measures soil damage directly. The assistant and chart use saved observations.

## Homepage and AI recovery analysis

Scroll below Earth to try Milton or choose a study marker. The summary at the end of Analyze, Vegetation recovery and the site report uses the six-input Random Forest for each square and year, then averages predictions and observations over identical squares with three annual readings. The summary specifically covers the exposed-ground subset. It may differ from the whole-site forecast or a different model selected above. Fixed wording describes the predictions, annual changes and field priorities. A low score alone does not establish a need for planting. Only the 40 core studies have this analysis.

## Zoom and place names

At 1.09× zoom, country labels and national land borders appear. At 2.25×, first-level administrative boundaries and labels appear. At 4×, major cities appear, with smaller cities from 7×. Visibility depends on available space and overlap with study locations. Use Borders & names to hide this layer. Country names and cities are context only. The light theme includes a perspective terrain mesh that respects reduced motion and the globe pause control.

Cartography from Natural Earth (https://www.naturalearthdata.com/). Global generalized 10m admin-0 country label points, 10m admin-1 provinces, 10m admin-1 lines, 50m admin-0 land boundary lines and 50m simplified populated places. These are cartographic scales. Borders are approximate and may differ from official or disputed boundaries. Run python research/borders.py with pyshp, shapely and requests installed to regenerate the offline chunks. Check script references in index.html and sw.js if chunk count changes. No external tile service is needed.
