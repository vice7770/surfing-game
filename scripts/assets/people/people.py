"""Who the new surfers are. `people.json` holds two whole people, "man" (surfer5) and "woman" (surfer2); every other one names whom it is
`like` and says only what is different. Files are called after the key: man-colour.png, surfer1-colour.png."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SURFER = {"man": "surfer5", "woman": "surfer2", "surfer1": "surfer1", "surfer3": "surfer3", "surfer4": "surfer4"}
WHO = {surfer: who for who, surfer in SURFER.items()}


def merged(base, own):
    """`own` over `base`, table by table; a list replaces a list."""
    return {**base, **{k: merged(base[k], v) if isinstance(v, dict) and isinstance(base.get(k), dict) else v for k, v in own.items()}}


def everyone():
    with open(os.path.join(HERE, "people.json")) as handle:
        people = json.load(handle)
    out = {}
    for who, one in people.items():
        like = one.get("like")
        out[who] = {**(merged(people[like], {k: v for k, v in one.items() if k != "like"}) if like else one), "sex": like or who}
    return out


def sex(who):
    """"man" or "woman": whose free body and whose cut of clothes this surfer has."""
    return everyone()[who]["sex"]
