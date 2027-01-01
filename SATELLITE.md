# FireLens satellite explorer

Choose **3D satellite** on the atlas. Atlas zoom stops at 12× and never switches views. The site menu selects a location. Use the mouse wheel or pinch, drag to pan, and choose **Tilt** to see relief. **Earth** zooms out. **Atlas** returns to the research map. WebGL 2 and an internet connection are required. The standard globe remains available without them.

## What the layers show

- The global backdrop is [EOxCloudless 2016 by EOX IT Services GmbH](https://tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml), modified Copernicus Sentinel data 2016, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app requests tiles through level 14. The higher-detail [USGS National Map](https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer) layer over the contiguous US uses levels through 18. Coverage and dates vary. Camera altitude ratios do not indicate a corresponding increase in image resolution. Neither layer is live.
- For dated observations choose **Before & after** on a study location. **Damage grid** opens the original interactive 16 × 16 burn signal grid on the 40 matching sites. The square footprints do not measure total burned area.
- Fire boundaries come from [MTBS](https://www.mtbs.gov/product-descriptions), via [EDW MTBS](https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/EDW_MTBS_v1/FeatureServer/0). The 90 US registry entries match by fire ID. Five California studies match by fire name, year and location. Some studies and registry records cover the same incident. Geometry was simplified for display at 0.0015 degrees and small fragments omitted. No incident polygon is inferred from a marker. Select an orange shaded polygon to open the study grid or return to the corresponding record in Atlas.
- Woodland outlines render mapped woods and forest polygons from [OpenFreeMap](https://openfreemap.org/) and [OpenMapTiles](https://openmaptiles.org/) using [OpenStreetMap contributors’ data](https://www.openstreetmap.org/copyright) under ODbL. Coverage varies. This is neither a historical vegetation classification nor a property survey.
- Heights come from [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) in Terrarium format. See [source credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Relief is sampled on a 65 × 65 grid. The app substitutes flat ground where tiles fail.
- Measure by selecting **Distance** or **Area**, then tapping at least two or three points respectively. Use noncrossing polygons. Distances use ellipsoidal geodesics. Areas use a spherical approximation. Both exclude terrain slope.

## Operation

The explorer dynamically loads CesiumJS 1.132.0 from jsDelivr with integrity checks on the main script and stylesheet. It uses no ion credentials or paid Google APIs. Map services receive tile requests for the displayed area. Network failures and service limits can reduce detail. The embedded archive retains local study imagery. Serve the project over HTTP for full boundary support.
