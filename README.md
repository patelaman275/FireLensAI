# FireLensAI
AI-based wildfire impact assessment using multitemporal satellite imagery.

[Website](https://firelens-srm.vercel.app/) · [Run in Google Colab](https://colab.research.google.com/github/patelaman275/FireLensAI/blob/main/FireLensAI.ipynb) · [Model](https://huggingface.co/aman4747p/FireLensAI) · [Dataset](https://huggingface.co/datasets/aman4747p/FireLensAI-Recovery)

## Reproduce the forecasts
Open FireLensAI.ipynb in Colab and run the first two code cells to download the files and verify the site split. Run the remaining cells to refit the models. For local use, place firelens.json.gz from the model repository beside predict.py and run python predict.py. For training, place patches.csv from the dataset repository beside train.py and results.csv. Use Python 3.12 with pip install -r requirements.txt and run python train.py.

The Sentinel-2 study has 9,178 patches across 40 sites in five countries. The six-feature random forest forecasts greenness at 12, 24 and 36 months. Its third-year test MAE is 0.10837 NDVI units. Linear regression performed better in the first two years. These are retrospective estimates. Greenness alone cannot establish ecosystem health.

## Run the website
Download the ZIP files in this repository and extract them into the same directory. All share a FireLensAI folder. Offline.zip alone supplies START.html for a quick demonstration. For the local server combine Source.zip and Media.zip, then run npm ci and npm start from FireLensAI using Node 22+. Visit http://127.0.0.1:8080. Experiments.zip adds the research materials and examples. See RELEASE.md inside Source.zip for local processing details.

Contains modified Copernicus Sentinel data (2018–2024). See licenses/ and the included source notes for attribution. The release includes processed tables and samples, not every original satellite scene.
