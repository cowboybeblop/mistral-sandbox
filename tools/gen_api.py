#!/usr/bin/env python3
"""Transforme API-Dump.json (Roblox-Client-Tracker) en table Lua compacte pour le simulateur.
Usage: gen_api.py API-Dump.json sortie.lua"""
import json, sys

def q(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'

d = json.load(open(sys.argv[1]))
out = ["return {classes={"]
for c in d["Classes"]:
    props, meths, evs = [], [], []
    for m in c["Members"]:
        mt = m["MemberType"]
        tags = m.get("Tags", [])
        if mt == "Property":
            vt = m["ValueType"]
            cat, nm = vt["Category"], vt["Name"]
            flags = ""
            if "ReadOnly" in tags: flags += "R"
            if "NotScriptable" in tags: flags += "N"
            sec = m.get("Security", {})
            if isinstance(sec, dict) and (sec.get("Write", "None") != "None"): flags += "P"
            props.append("[%s]=%s" % (q(m["Name"]), q("%s:%s:%s" % (cat, nm, flags))))
        elif mt == "Function":
            meths.append("[%s]=true" % q(m["Name"]))
        elif mt == "Event":
            evs.append("[%s]=true" % q(m["Name"]))
    sup = c.get("Superclass", "")
    out.append("[%s]={super=%s,props={%s},methods={%s},events={%s}}," % (
        q(c["Name"]), q(sup), ",".join(props), ",".join(meths), ",".join(evs)))
out.append("},enums={")
for e in d["Enums"]:
    items = ",".join("[%s]=%d" % (q(i["Name"]), i["Value"]) for i in e["Items"])
    out.append("[%s]={%s}," % (q(e["Name"]), items))
out.append("}}")
open(sys.argv[2], "w").write("\n".join(out))
print("ok", len(d["Classes"]), "classes", len(d["Enums"]), "enums")
