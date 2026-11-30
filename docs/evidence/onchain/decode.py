import json, subprocess, base64, datetime
r = json.load(open('escrow-events.json'))['_embedded']['records']
TOK = {"CBU7HRUSXSVPI7QHA73G67UDRQTKSEOICFHWOMWSPOZ2S3R3DIWUCPKI": "USDC",
       "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC": "XLM"}
def dec(b64):
    out = subprocess.run(["stellar","xdr","decode","--type","ScVal","--input","single-base64","--output","json"],
                         input=b64, capture_output=True, text=True, check=True).stdout
    return {e["key"]["symbol"]: list(e["val"].values())[0] for e in json.loads(out)["map"]}
rows=[]
for x in r:
    body = dec(x["bodyXdr"])
    ident = base64.b64decode(x["topicsXdr"][1])[-32:].hex() if len(x["topicsXdr"])>1 else ""
    rows.append(dict(kind=x["topics"][0], ts=x["ts"],
        date=datetime.datetime.utcfromtimestamp(x["ts"]).strftime("%Y-%m-%d"),
        id=x["id"], initiator=x["initiator"], identity=ident,
        payment_id=int(body.get("payment_id",0)),
        amount=int(body.get("amount",0))/1e7,
        token=TOK.get(body.get("token",""), body.get("token","")[:8]),
        party=body.get("from") or body.get("recipient") or body.get("to") or ""))
json.dump(rows, open("escrow-decoded.json","w"), indent=1)
print("decoded", len(rows))
