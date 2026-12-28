#!/usr/bin/env python3
"""Build Spanish administrative layers from official GISCO LAU/NUTS 2024 GeoJSON."""
import argparse,collections,gzip,json,math,pathlib
from shapely.geometry import shape
from shapely import union_all,make_valid
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('lau',type=pathlib.Path)
parser.add_argument('nuts',type=pathlib.Path)
args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]/'shop-map-spain';root.mkdir(exist_ok=True)
municipalities=[f for f in json.loads(args.lau.read_bytes())['features'] if f['properties']['CNTR_CODE']=='ES']
regions=[f for f in json.loads(args.nuts.read_bytes())['features'] if f['properties']['CNTR_CODE']=='ES' and f['properties']['LEVL_CODE']==2]
assert len(municipalities)==8132 and len(regions)==19
assert len({f['properties']['GISCO_ID'] for f in municipalities})==8132
provinces=collections.defaultdict(list)
for f in municipalities:
 code=f['properties']['GISCO_ID'].split('_')[1][:2]
 geom=shape(f['geometry']);provinces[code].append(geom if geom.is_valid else make_valid(geom))
assert set(provinces)=={f'{i:02}' for i in range(1,53)}
def lines(geom):
 if geom.geom_type=='Polygon':return [list(geom.exterior.coords)]+[list(r.coords) for r in geom.interiors]
 if geom.geom_type in ('MultiPolygon','GeometryCollection'):return [line for g in geom.geoms for line in lines(g)]
 return []
region_lines=[[[round(x,4),round(y,4)] for x,y in line] for f in regions for line in lines(shape(f['geometry']))]
province_lines=[[[round(x,4),round(y,4)] for x,y in line] for code,geoms in sorted(provinces.items()) for line in lines(union_all(geoms).simplify(.0005,preserve_topology=True))]
tiles=collections.defaultdict(list)
for f in municipalities:
 for line in lines(shape(f['geometry']).simplify(.0002,preserve_topology=True)):
  quantized=[[round(x*10000),round(y*10000)] for x,y in line]
  buckets=collections.defaultdict(list)
  for a,b in zip(quantized,quantized[1:]):
   if a==b:continue
   for col in range(math.floor(min(a[0],b[0])/30000),math.floor(max(a[0],b[0])/30000)+1):
    for row in range(math.floor(min(a[1],b[1])/30000),math.floor(max(a[1],b[1])/30000)+1):
     target=buckets[col,row]
     if target and target[-1][-1]==a:target[-1].append(b)
     else:target.append([a,b])
  for key,segments in buckets.items():tiles[key].extend(segments)
meta=dict(sources=['https://gisco-services.ec.europa.eu/distribution/v2/lau/geojson/LAU_RG_01M_2024_4326.geojson','https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_03M_2024_4326.geojson'],credit='© EuroGeographics pour les limites administratives; Eurostat/GISCO; données simplifiées',retrieved='2026-12-28',datasetYear=2024,municipalityCount=len(municipalities),communityCount=17,provinceCount=50,autonomousCityCount=2,regions=region_lines,provinces=province_lines,communeGrid=sorted(tiles))
def write(name,data):
 (root/name).write_bytes(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
write('boundaries.json.gz',meta)
for (col,row),data in sorted(tiles.items()):write(f'{col}_{row}.json.gz',data)
print('PASS source counts: 17 communities, 50 provinces, 2 autonomous cities, 8132 municipalities')
print('regions',len(region_lines),'province rings',len(province_lines),'tiles',len(tiles),'gzip bytes',sum(p.stat().st_size for p in root.glob('*.gz')))
