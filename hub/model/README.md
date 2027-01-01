---
tags:
- remote-sensing
- regression
---
# FireLens spectral recovery regressors

Run python predict.py for a standard library example. Import predict(values) with six patch means in order, before and after pairs of Normalized Difference Vegetation Index, Normalized Burn Ratio and Normalized Difference Moisture Index. The three outputs estimate vegetation index at years one, two and three. The example is a training row for checking installation.

The gzip JSON includes linear and two forest variants per horizon. This example reads the six-feature random forests only. Use the site splits in the accompanying dataset. Country transfer results from separate refits appear in public/data/geography.csv. Compare with pre-fire values and linear regression before interpreting results. Clouds, seasonality and location shifts can dominate predictions. Only for retrospective research. Never use for emergency response or estimates of ecosystem health.
