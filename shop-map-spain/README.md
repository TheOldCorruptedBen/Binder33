# Limites administratives espagnoles

Données officielles Eurostat/GISCO 2024, récupérées le 28 décembre 2026 :

- Municipalités, LAU 2024, échelle 1:1 million : https://gisco-services.ec.europa.eu/distribution/v2/lau/geojson/LAU_RG_01M_2024_4326.geojson
- Communautés autonomes, NUTS 2024 niveau 2, échelle 1:3 millions : https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_03M_2024_4326.geojson

© EuroGeographics pour les limites administratives.
Conditions : https://ec.europa.eu/eurostat/web/gisco/geodata/statistical-units
Réutilisation non commerciale avec mention de source, selon ces conditions.
Les géométries sont simplifiées et arrondies pour l'affichage.

Le générateur vérifie les 8 132 municipalités, leurs identifiants uniques et les
52 préfixes territoriaux INE. La réunion des municipalités par préfixe fournit
les 50 provinces et les deux villes autonomes de Ceuta et Melilla. Les
19 unités NUTS 2 correspondent aux 17 communautés autonomes et à ces deux
villes autonomes. Cela conserve les deux provinces canariennes et une seule
province des Baléares, sans confondre provinces et subdivisions insulaires NUTS 3.

`boundaries.json.gz` contient les deux niveaux généraux et la grille des tuiles.
Les fichiers `<col>_<row>.json.gz` contiennent les limites municipales chargées
uniquement dans la zone visible au zoom rapproché. Les tuiles couvrent 3° × 3°,
avec des coordonnées entières en dix-millièmes de degré. Un segment traversant
une tuile figure des deux côtés pour éviter les coupures au zoom.
Les Canaries restent dans les données et apparaissent lorsqu'une échoppe
affichée y est située ; les Baléares restent visibles.

Reconstruction, avec Python et Shapely, depuis les deux GeoJSON officiels :

```sh
python3 tools/build-shop-spain.py /chemin/LAU_RG_01M_2024_4326.geojson /chemin/NUTS_RG_03M_2024_4326.geojson
python3 tools/prepare-pwa.py
```

Ces contours constituent une carte de collection et ne sont pas un document
de délimitation juridique.
