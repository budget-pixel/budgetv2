#!/usr/bin/env python3
"""Builds assets/static-data/road-conditions.json for the Public Works road lookup
and the pavement condition on capital project pages, and road-sections.json, the
shape and rating of each rated section for the lookup's map.

Reads the County's Pavement Condition Index (PCI) studies and adds each rated
segment to the street it lies on, keyed "ROAD NAME|AREA" like road-lookup.js.

  python3 scripts/data/build-road-conditions.py

Both studies are public on the County's GIS server, in the Pavement Assessment app.
"""
import collections, json, pathlib, re, sys, urllib.parse, urllib.request

SERVICES = "https://services1.arcgis.com/TaXHPwWfIMuzJ7Ov/arcgis/rest/services/"
OUT = pathlib.Path(__file__).resolve().parents[2] / "assets/static-data/road-conditions.json"
SECTIONS = OUT.with_name("road-sections.json")
# Gravel and other unpaved surfaces are left out: PCI rates pavement.
PAVED = {"AC", "PCC", "BR", "Asphalt"}
# How the site names each study. Neither has inspection dates: the south study
# was posted in March 2024, and the north study's layer is titled 2024.
STUDIES = {"south": "South Walton pavement study, posted March 2024", "north": "2024 North Walton pavement study"}


def fetch(layer, fields):
    rows = []
    while True:
        body = urllib.parse.urlencode({"where": "1=1", "outFields": fields, "returnGeometry": "true", "outSR": 4326,
                                       "orderByFields": "OBJECTID", "resultOffset": len(rows), "resultRecordCount": 2000, "f": "geojson"}).encode()
        page = json.load(urllib.request.urlopen(SERVICES + layer + "/query", body, timeout=60))
        if "error" in page:
            sys.exit(str(page["error"]))
        rows += page["features"]
        if not (page.get("exceededTransferLimit") or page.get("properties", {}).get("exceededTransferLimit")):
            return rows


def lines(feature):
    shape = feature.get("geometry") or {}
    return [shape["coordinates"]] if shape.get("type") == "LineString" else shape.get("coordinates", [])


def points(feature):
    return [(p[0] * 0.86, p[1]) for line in lines(feature) for p in line]


def encode(line):
    """Google's polyline format, five decimal places."""
    out, last = "", [0, 0]
    for p in line:
        for i, value in enumerate((round(p[1] * 1e5), round(p[0] * 1e5))):
            step = value - last[i]
            last[i] = value
            step = ~(step << 1) if step < 0 else step << 1
            while step >= 32:
                out += chr((32 | step & 31) + 63)
                step >>= 5
            out += chr(step + 63)
    return out


def in_order(parts):
    """Sections from one end of the road to the other, west to east or north to south."""
    middles = [part[0] for part in parts]
    wide = max(m[0] for m in middles) - min(m[0] for m in middles) >= max(m[1] for m in middles) - min(m[1] for m in middles)
    return [part[1] for part in sorted(parts, key=lambda part: part[0][0] if wide else -part[0][1])]


def clean(name):
    return re.sub(r"\s+", " ", (name or "").strip().upper())


def realign(rows):
    """Puts the south study's measured columns back on their own rows.

    In the County's layer, from row 792 to the end, the surface, width, length and
    area each sit one row above the road they belong to (each length equals the
    next row's shape). Names and ratings are on the right rows. If the County
    corrects the layer, every length fits its own shape and nothing moves.
    """
    fits = lambda size, row: abs(size["segment_length"] - row["Shape__Length"]) <= max(3, 0.01 * row["Shape__Length"])
    rows = sorted((f["properties"] for f in rows), key=lambda a: a["pid_1"])
    sizes = [{k: a[k] for k in ("surface", "segment_width", "segment_length")} for a in rows]
    off = [i for i, a in enumerate(rows) if not fits(sizes[i], a)]
    if len(off) < 20:
        return
    # The first row off has no measurements of its own left, so it keeps what it has.
    for i in range(off[0] + 1, len(rows)):
        rows[i].update(sizes[i - 1])
    wrong = sum(not fits(a, a) for a in rows[off[0] + 1:])
    # A few single shapes were redrawn, so they never match; the rows around them do.
    if wrong > 0.05 * (len(rows) - off[0]):
        sys.exit("The south study's rows are out of line in a new way: %d lengths don't fit" % wrong)
    print("south: measurements moved back one row from row", off[0] + 1, "on;", wrong, "still don't fit")


def main():
    streets = collections.defaultdict(lambda: collections.defaultdict(list))
    for f in fetch("AddressVerification_Points/FeatureServer/1", "OBJECTID,RoadFullName,LMunicipality,RMunicipality"):
        a = f["properties"]
        if clean(a["RoadFullName"]):
            streets[clean(a["RoadFullName"])][(a["LMunicipality"] or a["RMunicipality"] or "").strip()] += points(f)
    # Names the study spells differently from the street list.
    fixes = {"DAYS' LN": "DAYS LN", "GRAYTON OAKS AVE": "GRAYTON OAK AVE", "SANDY DUNE CIR": "SANDY DUNES CIR"}
    # One name in the study, an east and a west road in the street list.
    split = {"STATE HIGHWAY 2": ["STATE HIGHWAY 2 E", "STATE HIGHWAY 2 W"]}
    studies = {"south": fetch("PavementAssessment/FeatureServer/0", "OBJECTID,pid_1,branch_name,surface,segment_length,segment_width,pci_index,pci_category,Shape__Length")}
    realign(studies["south"])
    north = {"RoadFullNa": "branch_name", "Surface_Type": "surface", "Width__ft_": "segment_width", "PCI": "pci_index", "PCI_Category": "pci_category"}
    studies["north"] = fetch("North_Walton_PCI_Road_Index/FeatureServer/0", "OBJECTID,Shape__Length," + ",".join(north))
    for f in studies["north"]:
        f["properties"] = {north.get(k, k): int(v) if k == "PCI" and v is not None else v for k, v in f["properties"].items()}
    roads, skipped, unmatched = {}, collections.Counter(), set()
    for study, segments in studies.items():
        for f in segments:
            a = f["properties"]
            if a["surface"] not in PAVED or a["pci_category"] in (None, "NA") or a["pci_index"] is None:
                skipped[study] += 1
                continue
            name = clean(a["branch_name"])
            name = fixes.get(name, name)
            places = {n + "|" + area: spots for n in split.get(name, [name]) for area, spots in streets.get(n, {}).items()}
            if not places:
                unmatched.add(name)
                continue
            # Length from the shape: a few of the studies' own lengths are wrong.
            length = a["Shape__Length"]
            area = length * a["segment_width"]
            spots = points(f)
            middle = spots[len(spots) // 2]
            key = min(places, key=lambda k: min(((x - middle[0]) ** 2 + (y - middle[1]) ** 2 for x, y in places[k]), default=9e9))
            road = roads.setdefault(key, {"study": study, "area": 0, "sum": 0, "low": 100, "high": 0, "feet": collections.Counter(), "parts": []})
            if road["study"] != study:
                sys.exit("Rated in both studies: " + key)
            road["area"] += area
            road["sum"] += area * a["pci_index"]
            road["low"] = min(road["low"], a["pci_index"])
            road["high"] = max(road["high"], a["pci_index"])
            road["feet"][a["pci_category"]] += length
            road["parts"].append((middle, [a["pci_index"], round(length / 5280, 3)] + [encode(line) for line in lines(f)]))
    # [average weighted by pavement area, lowest, highest, miles rated, study]
    out = {k: [round(r["sum"] / r["area"]), r["low"], r["high"], round(sum(r["feet"].values()) / 5280, 2), r["study"]] for k, r in sorted(roads.items())}
    OUT.write_text(json.dumps({"studies": STUDIES, "roads": out}, separators=(",", ":")) + "\n")
    # Each road's sections: [rating, miles, line, ...]
    SECTIONS.write_text(json.dumps({k: in_order(r["parts"]) for k, r in sorted(roads.items())}, separators=(",", ":")) + "\n")
    print(len(out), "roads,", round(sum(r[3] for r in out.values()), 1), "miles; unpaved or unrated segments left out:", dict(skipped), "; not on the street list:", sorted(unmatched))


main()
