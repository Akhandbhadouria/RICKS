"""Exact words for the cast sheet: python3 shorts/floating_bed/notes.py   (after scripts/cast_short.ts)"""
import json; p='shorts/floating_bed/cast.json'; c=json.load(open(p))
N={"brother":"striped teal pyjamas, orange slippers, ginger swept hair, freckles; child size","nun":"black habit and veil, ashen face, hollow eyes, torn grin, claws"}
for m in c["members"]: m["note"]=N.get(m["id"],m["note"])
open(p,'w').write(json.dumps(c,indent=1,ensure_ascii=False)+"\n")
