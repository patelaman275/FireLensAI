# FireLens AI setup guide

[Open FireLens AI](https://firelens-srm.vercel.app/) · [GitHub](https://github.com/patelaman275/FireLensAI) · [Open the notebook in Colab](https://colab.research.google.com/github/patelaman275/FireLensAI/blob/main/FireLensAI.ipynb)

## 1. Choose how to run FireLens

| Goal | Start here | Requirements |
| --- | --- | --- |
| Use the hosted app | Open the live link above and sign in | Internet, Google or GitHub account |
| Give an offline demonstration | Extract the archive and open `START.html` | Chrome or Edge, with the adjacent `public` folder |
| Run the full local app | Follow section 2 | Node.js 22 or 24, npm, internet for installation and remote data |
| Run a prediction | See section 5 | Python 3.12 |
| Configure hosting | See section 6 | Vercel project and provider credentials |

Extract the entire ZIP first. On Windows, right-click the file and choose **Extract All**. On Linux, use your archive manager or run `unzip FireLensAI_Complete.zip`. In VS Code, open the folder containing `package.json`, `server.js`, and `public`. If you downloaded from GitHub, the folder may be called `FireLensAI-main`.

## 2. Run the local website

Install [Node.js](https://nodejs.org/en/download) with npm. In VS Code, select **Terminal → New Terminal**. Use the same commands on Windows, Linux or macOS.

```sh
node --version
npm --version
npm ci
npm start
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/) in your browser. The terminal can stay quiet after startup. Keep it open while you use the app. Press Ctrl+C to stop the server. On later runs, use `npm start` again.

For the local demo, you can leave the environment variables unset. The app runs in guest mode. The local server does not run Vercel middleware. Keep it on the loopback address and use the hosted app for public access.

## 3. Check the features

1. In **Explore**, search for **Walcha**, then choose the New South Wales study. Open **Before & after** or **Quick analysis → Damage map**. Click a square for its burn signal.
2. Choose **Save place**, then reopen it under **Saved** in the same browser profile. Use **Compare sites** for two of the 40 core studies.
3. Open **Ask FireLens** and enter “What does this project do?” The English Copilot uses local answers and study evidence. It does not need a paid AI key.
4. Choose **Recent Fires**. Select **Recent Wildfires** for open NASA EONET reports or **Recent Fires** for NASA FIRMS heat detections. Choose 24 hours, 48 hours or 7 days. No matching open reports can be a valid result. Heat detections are not confirmed wildfire incidents.
5. Select **3D satellite** explicitly. The regular atlas stops at 12×. In 3D, use the wheel or pinch, then try **Tilt**, **Woodland**, **Distance** or **Area**. Use **Atlas** to return. See [SATELLITE.md](SATELLITE.md) for dates, attribution and coverage.
6. Open a study report, let its images load and choose **Print → Save as PDF**. See the [example reports](examples/).

The offline file supports the bundled study data. Use the local server for NASA feeds and boundary files. Satellite tiles and terrain require internet and WebGL 2. Historical images, model estimates and recent reports have different dates. Do not use FireLens for emergency decisions.

## 4. Validate the installation

Run this command from the project folder.

```sh
npm test
```

It runs the Node test suite for account handling, FIRMS data and forecast logic. Separate Python and browser tests are under `tests/`. For a browser test, install Playwright and Chromium, set `CHROME_BIN` to the browser executable and run `python tests/field42.py`.

After editing the website, reload the local server page. To rebuild the offline entry point, run `python offline.py` or `python3 offline.py`. Keep the generated HTML alongside `public/`.

## 5. Optional model and raster analysis

For a quick prediction, run `python hub/model/predict.py`. The example uses the bundled model and prints three annual greenness estimates. On Windows you can use `py -3.12` in place of `python`. On Linux use `python3` if needed.

To retrain, create an isolated environment. On Windows PowerShell run

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r hub/requirements.txt
.\.venv\Scripts\python.exe hub/train.py
```

On Linux or macOS run

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r hub/requirements.txt
.venv/bin/python hub/train.py
```

The script reads `hub/dataset/patches.csv` and writes to `hub/output/`. It does not replace the browser models. Use the original site split when interpreting results.

To start the optional raster service, use the same environment's Python executable in place of `python` below.

```sh
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8090
```

Open [the API documentation](http://127.0.0.1:8090/docs) and test with `sample9/pre_fire.tif` and `sample9/post_fire.tif`. Alternatively, if Docker is installed, run `docker compose up --build` for both services and `docker compose down` to stop them.

## 6. Vercel deployment

The current hosted domain is [firelens-srm.vercel.app](https://firelens-srm.vercel.app/). For a separate deployment use your own provider registrations.

1. Import the project folder containing `vercel.json` using the Other framework preset. The static output directory is `public`. Keep `api/` and `middleware.js` at the project root. The Python raster service runs separately.
2. Search `api/account.js`, `middleware.js` and `public/index.html` for the original hostname. Update the origin, issuer, audience, hostname checks and analytics configuration for your host. Set the GitHub OAuth client ID in `api/account.js` to the one belonging to your own application.
3. Register the following callback paths under your HTTPS domain. GitHub uses `/api/account`. Google uses `/api/account?provider=google`. Allow the production hostname in Cloudflare Turnstile.
4. Set the four variables below in Vercel's production environment settings. Retain the existing values when updating the original project. Never put credentials in the public folder, a Git commit or a ZIP.
5. Deploy and check sign-in, sign-out, both NASA feeds and the study viewer. Confirm that a signed-out visitor gets the access screen. A successful local guest test does not verify production OAuth.

| Variable | Purpose |
| --- | --- |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth and session handling |
| `GOOGLE_CLIENT_ID` | Google sign-in |
| `TURNSTILE_SITE_KEY` | Browser verification widget |
| `TURNSTILE_SECRET_KEY` | Server verification |

## 7. Troubleshooting

| Symptom | What to try |
| --- | --- |
| npm cannot find package.json | Open the extracted project folder in the terminal. |
| PowerShell blocks npm.ps1 | Use `npm.cmd ci` and `npm.cmd start`. |
| Port 8080 is busy | Stop the previous server. In PowerShell run `$env:PORT=8081` then `npm start`. In Bash or zsh run `PORT=8081 npm start`. Open port 8081. |
| Blank map or missing imagery | Extract all files, keep the folder structure and try the local server. For 3D check WebGL 2 and internet access. |
| Refresh unavailable | Open the server URL instead of the offline HTML. Check the connection and retry. |
| Verification unavailable on Vercel | Check both Turnstile keys, allowed hostname and production environment. Redeploy after changing settings. |

[Model](https://huggingface.co/aman4747p/FireLensAI) · [Dataset](https://huggingface.co/datasets/aman4747p/FireLensAI-Recovery) · [Research notes](RESEARCH_NOTES.md)
