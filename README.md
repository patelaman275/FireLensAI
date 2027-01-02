# FireLens AI · Wildfire & Recovery Atlas

**[Launch FireLens AI on Vercel ↗](https://firelens-srm.vercel.app/)**  
https://firelens-srm.vercel.app/

Explore how vegetation changes after a wildfire. Compare satellite images from different dates, inspect damage one square at a time, and see how a model estimates greenness over the next three years.

**40 study sites** · **9,178 research patches** · **3 annual predictions per patch**

[Setup guide](SETUP.md) · [Download ZIP](https://github.com/patelaman275/FireLensAI/archive/refs/heads/main.zip) · [Open in Colab](https://colab.research.google.com/github/patelaman275/FireLensAI/blob/main/FireLensAI.ipynb) · [Satellite layers](SATELLITE.md) · [Model](https://huggingface.co/aman4747p/FireLensAI) · [Dataset](https://huggingface.co/datasets/aman4747p/FireLensAI-Recovery)

> FireLens is a research tool. For active incidents and evacuation advice, follow local emergency authorities.

## Explore a site in five steps

1. [Open the hosted atlas](https://firelens-srm.vercel.app/) and sign in with Google or GitHub. For a demonstration without signing in, use the offline instructions below.
2. Search for **Walcha** in New South Wales. Open **Before & after** and move the divider across the same patch of land. Check the image dates.
3. Open the **Damage map**. Select a square in the 16 × 16 grid and compare its greenness with nearby squares.
4. Select a recovery year. Compare the observations with the forecast, then ask **FireLens AI Copilot** “Explain the graph” or “Why this forecast?” Use **Show evidence** to inspect the supporting information.
5. Choose **3D satellite** to explore the surrounding terrain. Use **Tilt** for relief, **Earth** to zoom out or **Atlas** to return to the study.

## Choose the right map

| View | What it shows | What to keep in mind |
| --- | --- | --- |
| Atlas | Historical inventory records and study locations | A marker alone does not indicate an active fire. Zooming stays in the atlas. |
| Recent Fires | Satellite heat detections | A heat source can have several causes. Multiple detections can belong to one incident. |
| Recent Wildfires | Reported open wildfire events | Reporting coverage and update times vary by source. |
| 3D satellite | Terrain, imagery, woodland outlines and available fire boundaries | Imagery dates and detail vary by location. Use dated study images for change analysis. |

Switch between the two recent feeds in **Recent Fires**. In the separate satellite view, scroll or pinch to zoom. Select **Distance** and mark two points, or **Area** and mark at least three points without crossing the outline. Measurements exclude slope. See [layer sources and limitations](SATELLITE.md).

## How to read the research results

- **Greenness** is a vegetation signal derived from imagery. A return to earlier greenness can occur before the original forest structure or species composition returns.
- **Damage** describes change inside usable study squares. Their combined footprint can cover only part of a fire. Use a mapped incident boundary where available to examine the wider perimeter.
- **Forecasts** estimate future greenness from model inputs. Compare them with dated observations when available. A forecast cannot establish why a particular site recovered slowly.

## Run it locally

### Offline demonstration

[Download the repository](https://github.com/patelaman275/FireLensAI/archive/refs/heads/main.zip), extract the entire ZIP and open `START.html` in Chrome or Edge. Keep both `offline/` and `public/` beside the HTML file. Recent feeds and remote map tiles still require internet access.

To jump to a study, append `#view=11&record=40` to the local page address for India, or `#view=14&record=29` for the moisture comparison and select **Plant moisture**.

### Development server

Install Node.js 22 or 24 and Git, then run the following commands. If you already extracted the ZIP, open the project folder and begin with `npm ci`.

```sh
git clone https://github.com/patelaman275/FireLensAI.git
cd FireLensAI
npm ci
npm start
```

Open [the local app](http://127.0.0.1:8080/). Stop the server with Ctrl+C. After editing files in `public/`, run `python offline.py` to regenerate the offline demo. Edit the source files instead of the generated HTML.

Local Node and Python servers omit production authentication middleware. Bind them to localhost and keep them private.

## System architecture

The hosted atlas loads its study data and prediction model into the browser. Sign-in and recent fire feeds use separate Vercel routes. The offline build packages the study data locally.

```mermaid
flowchart TB
    User["Researcher or visitor"] --> UI["Browser · React controls, atlas and Copilot"]
    subgraph Hosting["Vercel"]
        Web["Middleware and public assets"]
        Auth["/api/account"]
        Fires["/api/firms"]
        Events["/api/events"]
    end
    Web -->|App, imagery and model| UI
    UI <-->|Session| Auth
    UI -->|Recent Fires| Fires
    UI -->|Recent Wildfires| Events
    Auth --> Login["Google, GitHub and Turnstile"]
    Fires --> FIRMS["NASA FIRMS · Heat detections"]
    Events --> EONET["NASA EONET · Open wildfires"]
    UI --> Tiles["External imagery and terrain tiles"]
    UI --> Local["Browser storage · Saved work"]
    Offline["START.html and offline data"] -->|Local demo| UI
    classDef client fill:#103044,stroke:#4CC9F0,color:#EAF2F8
    classDef feed fill:#402519,stroke:#FF7A3D,color:#FFF2E9
    classDef source fill:#0E352F,stroke:#4FF0B7,color:#EAF2F8
    class UI,User client
    class Fires,Events,FIRMS,EONET feed
    class Web,Offline,Local source
```

**Research tools run separately.** [Training](hub/train.py) reads the patch dataset and writes models to `hub/output/`. The browser uses the packaged model in `public/media/`. The optional [FastAPI service](backend/main.py) processes uploaded rasters locally.

## Entity relationship diagram

The diagram shows the core research CSV files. Each event identifies one study site. **PK** marks the fields that together identify a row, and **FK** marks the field used to join it to an event. These are logical keys verified against the bundled data.

```mermaid
erDiagram
    EVENTS ||--|{ CORE : "has scenes"
    EVENTS ||--|{ PATCHES : "contains patches"
    EVENTS ||--|{ YEARS : "has dated observations"
    EVENTS ||--|| SOIL : "has environmental data"

    EVENTS {
        string event_id PK
        string country
        string split
        float latitude
        float longitude
        date start_anchor
        date end_anchor
    }
    CORE {
        string event_id PK, FK
        string stage PK
        string sensor
        date date
        float valid_pct
    }
    PATCHES {
        string site PK, FK
        int grid PK
        float pre_ndvi
        float post_ndvi
        float y1
        float y2
        float y3
    }
    YEARS {
        string site PK, FK
        int year PK
        date date
        float valid_fraction
    }
    SOIL {
        string event_id PK, FK
        float root30
        float top30
        float rain
        float temp
        float dem
    }
```

| File | Rows | What one row represents |
| --- | ---: | --- |
| [events.csv](public/data/events.csv) | 40 | A study site with location, date anchors and dataset split |
| [core.csv](public/data/core.csv) | 200 | One of five image stages per site, from pre-fire to year three |
| [patches.csv](hub/dataset/patches.csv) | 9,178 | A usable grid square with spectral indices and three annual targets |
| [years.csv](public/data/years.csv) | 180 | A dated observation for a site and relative year |
| [soil.csv](public/data/soil.csv) | 40 | Site-level soil, weather and elevation data |

To inspect one site, filter `events.event_id` to `event_001`. Match that value to `core.event_id`, `soil.event_id`, `patches.site` and `years.site`. Aggregate patches and scenes separately before combining site summaries. Joining them directly by site would repeat every patch for every scene.

## React frontend

[AtlasControls.jsx](src/AtlasControls.jsx) uses React 19 for place search, the recent-fire layer button and the NASA feed panel. The globe renderer handles drawing and camera movement. React passes site selections and filtered markers to it through callbacks. Closing the panel cancels any pending feed request.

Run `npm ci` once. After editing the JSX, run `npm run build:react` and reload the page. Commit the updated `public/atlas-controls.js` alongside the source so the hosted app and offline demo both work without a CDN. Run `python offline.py` after changes to the page template.

With Playwright and Chromium installed, set `CHROME_BIN` and run `python tests/react_controls.py`. The test starts a local server on port 18248 and uses fixed feed examples so the checks work independently of current incidents.

## Repository guide

| Path | Purpose |
| --- | --- |
| [public/](public/) | Browser interface, globe, satellite viewer, image pairs and browser model |
| [api/](api/) and [middleware.js](middleware.js) | Hosted API routes and access controls |
| [hub/](hub/) | Patch dataset, training code, prediction example and trained model |
| [backend/](backend/) and [sample9/](sample9/) | Optional raster analysis service and sample GeoTIFFs |
| [research/](research/) and [science/](science/) | Experiments and supporting research |
| [tests/](tests/) | Application, browser and API checks |

## Reproduce a prediction

Use Python 3.12. On Windows, activate the environment with `.venv\\Scripts\\activate` in Command Prompt instead of the `source` command.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r hub/requirements.txt
python hub/model/predict.py
```

The example loads the bundled model and produces three annual predictions. To retrain, run `python hub/train.py` in the same environment.

### Data and experiments

- hub/dataset/patches.csv contains 9,178 patches from 40 study sites. Join site to event_id in public/data/events.csv and public/data/core.csv. The archive includes processed imagery and sample rasters, not every original satellite product.
- The training script reports validation and test scores and writes a fresh model to hub/output/ without overwriting the original. It evaluates the test split, so avoid using it to tune parameters.
- hub/FireLensAI.ipynb is the GitHub notebook for Colab. It fetches online assets. Use the local training script to work from this snapshot.
- public/media/ contains the browser model chunks and image pairs. Retraining does not replace the deployed model automatically.
- research/, inputs/, extension9/ and science/ contain additional experiment code and data. Some acquisition scripts need separate accounts or external data. RESEARCH_NOTES.md preserves earlier version notes. Use this README for current setup.

## Optional raster API and Docker

    python -m pip install -r backend/requirements.txt
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8090

Visit http://127.0.0.1:8090/docs. Try sample9/pre_fire.tif and sample9/post_fire.tif in that order. To test the API install pytest and httpx, then run python -m pytest -q tests/test_api.py.

Alternatively run docker compose up --build for local ports 8080 and 8090. Stop with docker compose down. Optional local text generation requires an independently installed Ollama model.

## Verify your changes

| Check | Command |
| --- | --- |
| Core application and model tests | `npm test` |
| Offline desktop and mobile flow | `python tests/field42.py` with Playwright and Chromium installed and `CHROME_BIN` set to the executable |
| Raster API | `python -m pytest -q tests/test_api.py` with the API dependencies, pytest and httpx installed |

## Deploy on Vercel

**Production website** · [firelens-srm.vercel.app](https://firelens-srm.vercel.app/)

1. Review [the deployment instructions](SETUP.md) and [Vercel configuration](vercel.json). Keep research datasets and offline bundles outside the hosted app.
2. Use [.env.example](.env.example) as a checklist. Store credentials in the hosting environment and keep local secrets out of Git.
3. For a new domain, register the sign-in callbacks and Turnstile hostname. Review the host, client ID, issuer and callback checks in [api/account.js](api/account.js) and [middleware.js](middleware.js).
4. Verify sign-in, opening a study and loading recent feeds on the deployed domain. The public copy omits the original Cloudflare analytics snippet.

## Troubleshooting

| Symptom | First check |
| --- | --- |
| Offline page opens without study data | Extract the complete archive and keep the folder layout intact. Rebuild with `python offline.py` if needed. |
| Terrain looks flat or imagery is missing | Check WebGL 2, connectivity and tile coverage. The standard atlas remains available. |
| Recent feeds are unavailable offline | Open the [hosted app](https://firelens-srm.vercel.app/) and check the selected feed. |
| A retrained model has no effect in the browser | Training writes to `hub/output/`. The browser loads separate files in `public/media/`. |

## Sources and attribution

Contains modified Copernicus Sentinel data. Consult [source credits and licenses](licenses/), [satellite layer documentation](SATELLITE.md) and [research notes](RESEARCH_NOTES.md) before reusing imagery, boundaries or datasets.
