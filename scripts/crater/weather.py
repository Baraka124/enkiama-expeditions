"""How cold it really is: the usual temperature on the rim and on the floor of the crater, for each month and each half hour.

From the four weather stations of the Ngorongoro Hyena Project, read every thirty minutes since 2021:
Bailey LD, Naman P, Oltumo L, Courtiol A, Davidian E, Höner OP. Ngorongoro Crater Weather Data. github.com/hyenaproject/NgoroWeather
  python3 scripts/crater/weather.py path/to/NgoroWeather
Writes data/crater-weather.json. Needs pandas and openpyxl."""
import json, sys, warnings
from pathlib import Path
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[2]; SRC = Path(sys.argv[1]) / "data/raw"
def station(name):
    D = []
    for f in sorted((SRC / f"weather_{name}").glob("*.xlsx")):
        x = pd.ExcelFile(f)
        for s in x.sheet_names:
            if not s.startswith("Processed"): continue
            d = x.parse(s, header=None); head = [" ".join(map(str, d.iloc[:3, i])) for i in range(d.shape[1])]
            pick = lambda w: next((d.iloc[3:, i].values for i, v in enumerate(head) if w in v), np.nan)
            D.append(pd.DataFrame({"t": d.iloc[3:, 0].values, "T": pick("Air Temperature"), "RH": pick("Relative Humidity")}))
    D = pd.concat(D); D["t"] = pd.to_datetime(D.t, errors="coerce"); D["T"] = pd.to_numeric(D["T"], errors="coerce"); D["RH"] = pd.to_numeric(D.RH, errors="coerce")
    D = D.dropna(subset=["t"]).drop_duplicates("t"); D = D[(D.t >= "2021-09-01") & D["T"].between(-5, 38)]; D["m"] = D.t.dt.month; D["h"] = D.t.dt.hour * 2 + D.t.dt.minute // 30; D["day"] = D.t.dt.date; return D
floor = pd.concat([station(n) for n in ("Acacia", "Ngoitokitok", "JackalHill")]); rim = station("Lemala")
grid = lambda D: D.groupby(["m", "h"])["T"].mean().unstack().round(1).values.tolist()
six = rim[rim.h.between(11, 13)].groupby(["m", "day"]).RH.mean(); wet = (six > .97).groupby("m").mean()
out = {"about": "Usual air temperature, in degrees Celsius, for each month (12) and each half hour (48), local time. Floor: the mean of three stations at 1,750 to 1,840 m. Rim: one station at 2,380 m. damp: the share of days on which the air on the rim was full of water around six in the morning.",
       "source": "Ngorongoro Hyena Project, Ngorongoro Crater Weather Data (Bailey, Naman, Oltumo, Courtiol, Davidian, Höner), github.com/hyenaproject/NgoroWeather, September 2021 to " + str(rim.t.max().strftime("%B %Y")), "days": {"rim": int(rim.day.nunique()), "floor": int(floor.day.nunique())},
       "floor": grid(floor), "rim": grid(rim), "damp": [round(float(wet.get(m, np.nan)), 2) for m in range(1, 13)]}
(ROOT / "data/crater-weather.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
print(out["days"], out["damp"]); print("06:00 rim", [r[12] for r in out["rim"]]); print("06:00 floor", [r[12] for r in out["floor"]]); print("13:00 floor", [r[26] for r in out["floor"]], min(rim["T"]), min(floor["T"]))
