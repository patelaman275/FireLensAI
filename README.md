# FireLensAI

Explore wildfire impact and vegetation recovery with satellite imagery, an interactive globe and three-year greenness forecasts.

[Live website](https://firelens-srm.vercel.app/) · [Setup guide](SETUP.md) · [Download ZIP](https://github.com/patelaman275/FireLensAI/archive/refs/heads/main.zip) · [Open in Colab](https://colab.research.google.com/github/patelaman275/FireLensAI/blob/main/FireLensAI.ipynb) · [Satellite layers](SATELLITE.md)

Search for Walcha, New South Wales, to compare dated images. Use the separate **3D satellite** button for terrain and measurement. **Recent Fires** lets you choose satellite heat detections or reported open wildfires. FireLens supports retrospective research and is unsuitable for emergency alerts.

Contains modified Copernicus Sentinel data. Attribution and source details are in [licenses](licenses/), [SATELLITE.md](SATELLITE.md) and [the research notes](RESEARCH_NOTES.md).

Extract the entire folder first. In VS Code, select File > Open Folder and choose FireLensAI.
Live app: https://firelens-srm.vercel.app/

## Quick demonstration

Open START.html in a recent Chrome or Edge browser. Keep public/ beside it. The local copy runs without sign-in. Select a study site, drag the image divider and choose a recovery year. For the Indian study open START.html#view=11&record=40. For the moisture comparison open START.html#view=14&record=29 and choose Plant moisture. Internet-based feeds and external map tiles still need a connection.

## Edit the website

Use Node.js 22 or 24. Open a terminal in this folder.

    npm ci
    npm start

Visit http://127.0.0.1:8080/ and reload after editing files in public/. Stop with Ctrl+C. Run npm test to test the model, saved work and account logic. Use python offline.py to regenerate START.html after changing public/. Do not edit the generated HTML directly.

Local Node and Python servers are for trusted local use. They do not run the production authentication middleware. Do not expose them publicly.

## Data, trained model and experiments

- hub/dataset/patches.csv contains 9,178 patches from 40 study sites. Join site to event_id in public/data/events.csv and public/data/core.csv. The archive includes processed imagery and sample rasters, not every original satellite product.
- hub/model/firelens.json.gz contains the trained models. Run python hub/model/predict.py for three annual predictions from a sample input.
- Use Python 3.12 in a clean virtual environment. Run python -m pip install -r hub/requirements.txt followed by python hub/train.py. The script reports validation and test scores and writes a fresh model to hub/output/ without overwriting the original. It evaluates the test split, so avoid using it to tune parameters.
- hub/FireLensAI.ipynb is the GitHub notebook for Colab. It fetches online assets. Use the local training script to work from this snapshot.
- public/media/ contains the browser model chunks and image pairs. Retraining does not replace the deployed model automatically.
- research/, inputs/, extension9/ and science/ contain additional experiment code and data. Some acquisition scripts need separate accounts or external data. RESEARCH_NOTES.md preserves earlier version notes. Use this README for current setup.

## Optional raster API and Docker

    python -m pip install -r backend/requirements.txt
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8090

Visit http://127.0.0.1:8090/docs. Try sample9/pre_fire.tif and sample9/post_fire.tif in that order. To test the API install pytest and httpx, then run python -m pytest -q tests/test_api.py.

Alternatively run docker compose up --build for local ports 8080 and 8090. Stop with docker compose down. Optional local text generation requires an independently installed Ollama model.

## Production deployment

The 167 files listed in production-files.json were checked against Vercel deployment dpl_9vkV9uMDiY2ByBLA4mptyNFendDb. They include the India slider, analytics, Turnstile, Google and GitHub sign-in. The remaining files support development and local research.

Keep the existing Vercel project's environment variables. No private credentials are bundled. For another domain, register the provider callbacks and Turnstile hostname, then update the host, provider client ID, issuer, callback and analytics checks in api/account.js, middleware.js and public/index.html. Use .env.example as a checklist. Upload only the production files to the hosting project.

GitHub: https://github.com/patelaman275/FireLensAI
Model: https://huggingface.co/aman4747p/FireLensAI
Dataset: https://huggingface.co/datasets/aman4747p/FireLensAI-Recovery
