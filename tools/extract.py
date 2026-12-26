"""Extract a single conversation from a local research file, with anonymous labels."""
import argparse
import csv
import json
from pathlib import Path


def rows(path, kind, wanted):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        if kind == "annomi":
            data = [row for row in csv.DictReader(stream) if row["transcript_id"] == wanted]
            for row in sorted(data, key=lambda r: int(r["utterance_id"])):
                yield row["interlocutor"], row["utterance_text"]
        else:
            for line in stream:
                if not line.strip():
                    continue
                row = json.loads(line)
                cid = row.get("conversation_id", row.get("conversation-id", row.get("root")))
                if cid is not None and str(cid) == wanted:
                    yield row["speaker"], row["text"]


def convert(path, kind, wanted):
    names, output = {}, []
    for name, text in rows(path, kind, wanted):
        if not isinstance(text, str) or not text.strip():
            raise ValueError("Empty or non-text turn. Review the source before converting.")
        if isinstance(name, dict):
            name = name.get("id")
        if name is None:
            raise ValueError("Speaker missing. Review the source before converting.")
        label = str(name) if kind == "annomi" else names.setdefault(str(name), f"Speaker {len(names)+1}")
        output.append(label + ": " + " ".join(text.split()))
    if len(output) < 2:
        raise ValueError("Need at least two turns. Check the format and conversation ID.")
    result = "\n".join(output) + "\n"
    if len(output) > 1500 or len(result.encode("utf-16-le")) // 2 > 500000:
        raise ValueError("Extract exceeds the viewer limits. Select a shorter excerpt.")
    return result


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("kind", choices=["annomi", "convokit"])
    p.add_argument("input", type=Path)
    p.add_argument("id", help="transcript_id or conversation_id")
    p.add_argument("output", type=Path)
    args = p.parse_args()
    try:
        result = convert(args.input, args.kind, args.id)
        with args.output.open("x", encoding="utf-8") as stream:
            stream.write(result)
    except (ValueError, KeyError, OSError) as err:
        p.error(str(err))
