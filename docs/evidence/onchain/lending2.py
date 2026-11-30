import json, urllib.request, subprocess, collections
R = json.load(open("escrow-decoded.json"))
NAMES = {"CAPBMXIQTICKWFPWFDJWMAKBXBPJZUKLNONQH3MLPLLBKQ643CYN5PRW": "blend",
         "CCXRWJ6SIU2WPFEGLFGJVITPL57QAYIMIO6OAM2NBGNDQSSCK2FFV3F3": "xoxno",
         "CDN2BQNGHWCC22IXLAKBAVIOL5ID4MTH4FNYISVEARWQ4HZ27ZA7OZ3B": "paytag-escrow",
         "CAKXFOP56LVXR7MSQJSEWCZVAXUXOXVACDKRUXQ7GFOINSY4RYXTMA6O": "lab-escrow"}
H = "https://horizon-testnet.stellar.org"
def dec(b64):
    o = subprocess.run(["stellar","xdr","decode","--type","ScVal","--input","single-base64","--output","json"],
                       input=b64, capture_output=True, text=True).stdout
    return json.loads(o) if o.strip() else None
def get(u):
    with urllib.request.urlopen(u, timeout=30) as f: return json.load(f)
claims = [x for x in R if x["kind"] == "claim"]
first = {}
for c in sorted(claims, key=lambda c: c["ts"]): first.setdefault(c["party"], c["ts"])
report = {}
for addr, t0 in first.items():
    ops = get(f"{H}/accounts/{addr}/operations?limit=200&order=asc")["_embedded"]["records"]
    calls = []
    for o in ops:
        if o["type"] != "invoke_host_function" or not o.get("parameters"): continue
        target = dec(o["parameters"][0]["value"]); fn = dec(o["parameters"][1]["value"])
        cid = target.get("address") if isinstance(target, dict) else None
        fname = fn.get("symbol") if isinstance(fn, dict) else None
        rt = None
        if NAMES.get(cid) == "blend" and fname == "submit":
            v = dec(o["parameters"][-1]["value"])   # Vec<Request>
            try: rt = [int(m["map"][2]["val"]["u32"]) for m in v["vec"]]
            except Exception: rt = "?"
        calls.append(dict(when=o["created_at"], target=NAMES.get(cid, (cid or "")[:8]), fn=fname,
                          request_types=rt, tx=o["transaction_hash"]))
    report[addr] = dict(claims=sum(1 for c in claims if c["party"] == addr), calls=calls)
json.dump(report, open("lending-followup.json", "w"), indent=1)
# Blend request types: 0 Supply, 1 Withdraw, 2 SupplyCollateral, 3 WithdrawCollateral, 4 Borrow, 5 Repay
for a, v in report.items():
    c = collections.Counter((x["target"], x["fn"]) for x in v["calls"])
    print(f"{a[:6]}…{a[-4:]}  claims={v['claims']}  ", dict(c))
    for x in v["calls"]:
        if x["target"] in ("blend", "xoxno"): print("     ", x["when"], x["target"], x["fn"], x["request_types"], x["tx"][:12])
