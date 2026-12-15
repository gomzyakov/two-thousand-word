#!/usr/bin/env python3
"""
Build words.json from an open Serbian frequency list.

Source:
  FrequencyWords 2018 / Serbian (OpenSubtitles2018)
  https://github.com/hermitdave/FrequencyWords
  content/2018/sr/sr_50k.txt
  License: CC-BY-SA-4.0 (word lists)

Each entry gets:
  rank  — 1 = most frequent in the subtitle corpus
  freq  — raw occurrence count from that list
"""

from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(__file__).resolve().parent / "data"
FREQ_URL = (
    "https://raw.githubusercontent.com/hermitdave/FrequencyWords/"
    "master/content/2018/sr/sr_50k.txt"
)
FREQ_PATH = DATA / "sr_50k.txt"
GLOSS_PATH = DATA / "surface_glosses.json"
LEGACY_WORDS = DATA / "lemma_dictionary.json"
OUT_PATH = ROOT / "data" / "words.json"
SOURCE_PATH = ROOT / "data" / "WORDLIST_SOURCE.md"

TARGET = 2000

CYR_TO_LAT = [
    ("џ", "dž"),
    ("љ", "lj"),
    ("њ", "nj"),
    ("а", "a"),
    ("б", "b"),
    ("в", "v"),
    ("г", "g"),
    ("д", "d"),
    ("ђ", "đ"),
    ("е", "e"),
    ("ж", "ž"),
    ("з", "z"),
    ("и", "i"),
    ("ј", "j"),
    ("к", "k"),
    ("л", "l"),
    ("м", "m"),
    ("н", "n"),
    ("о", "o"),
    ("п", "p"),
    ("р", "r"),
    ("с", "s"),
    ("т", "t"),
    ("ћ", "ć"),
    ("у", "u"),
    ("ф", "f"),
    ("х", "h"),
    ("ц", "c"),
    ("ч", "č"),
    ("ш", "š"),
]

LAT_TO_CYR = [
    ("dž", "џ"),
    ("lj", "љ"),
    ("nj", "њ"),
    ("dj", "ђ"),
    ("đ", "ђ"),
    ("ž", "ж"),
    ("č", "ч"),
    ("ć", "ћ"),
    ("š", "ш"),
    ("a", "а"),
    ("b", "б"),
    ("v", "в"),
    ("g", "г"),
    ("d", "д"),
    ("e", "е"),
    ("z", "з"),
    ("i", "и"),
    ("j", "ј"),
    ("k", "к"),
    ("l", "л"),
    ("m", "м"),
    ("n", "н"),
    ("o", "о"),
    ("p", "п"),
    ("r", "р"),
    ("s", "с"),
    ("t", "т"),
    ("u", "у"),
    ("f", "ф"),
    ("h", "х"),
    ("c", "ц"),
]

SUFFIXES = sorted(
    [
        "ijama",
        "ovima",
        "evima",
        "ama",
        "ima",
        "oga",
        "ega",
        "ome",
        "emu",
        "aju",
        "emo",
        "ete",
        "amo",
        "ate",
        "aću",
        "iću",
        "nog",
        "nom",
        "noj",
        "nim",
        "nih",
        "ski",
        "ska",
        "sko",
        "aš",
        "iš",
        "eš",
        "la",
        "lo",
        "li",
        "ao",
        "eo",
        "uo",
        "ći",
        "ti",
        "og",
        "eg",
        "om",
        "em",
        "ih",
        "im",
        "oj",
        "ej",
        "na",
        "no",
        "ni",
        "ne",
        "am",
        "u",
        "e",
        "i",
        "a",
        "o",
    ],
    key=len,
    reverse=True,
)

# Obvious non-Serbian / noise from subtitle OCR & names
SKIP = {
    "oh",
    "ok",
    "okej",
    "hej",
    "hey",
    "yeah",
    "yes",
    "no",
    "the",
    "and",
    "you",
    "for",
    "are",
    "with",
    "his",
    "they",
    "this",
    "have",
    "from",
    "that",
    "was",
    "were",
    "will",
    "what",
    "when",
    "your",
    "said",
    "about",
    "into",
    "just",
    "also",
    "only",
    "over",
    "such",
    "after",
    "most",
    "we",
    "but",
    "is",
    "yo",
    "big",
    "baby",
    "rock",
    "gordon",
    "julie",
    "walter",
    "jesse",
    "oliver",
    "chloe",
    "lewis",
    "jackson",
    "gary",
    "andrea",
    "brenda",
    "vince",
    "angel",
    "nasa",
    "mr",
    "mrs",
    "dr",
    "tv",
    "dvd",
    "cd",
    "usa",
    "uk",
}


def to_latin(text: str) -> str:
    out = text.lower()
    for cyr, lat in CYR_TO_LAT:
        out = out.replace(cyr, lat)
    return out


def to_cyrillic(text: str) -> str:
    out = text.lower()
    for lat, cyr in LAT_TO_CYR:
        out = out.replace(lat, cyr)
    return out


def is_cyrillic(text: str) -> bool:
    return any("\u0400" <= ch <= "\u04FF" for ch in text)


def ensure_freq_file() -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    if FREQ_PATH.exists() and FREQ_PATH.stat().st_size > 10_000:
        return
    print(f"Downloading {FREQ_URL}")
    with urllib.request.urlopen(FREQ_URL, timeout=60) as resp:
        FREQ_PATH.write_bytes(resp.read())


def load_frequency() -> list[tuple[str, int]]:
    rows: list[tuple[str, int]] = []
    for line in FREQ_PATH.read_text(encoding="utf-8").splitlines():
        parts = line.strip().split()
        if len(parts) != 2:
            continue
        token, freq_s = parts
        try:
            freq = int(freq_s)
        except ValueError:
            continue
        rows.append((token, freq))
    return rows


def load_legacy_translations() -> dict[str, dict]:
    """Map latin key → legacy word dict with ru/pos/example."""
    if not LEGACY_WORDS.exists():
        return {}
    words = json.loads(LEGACY_WORDS.read_text(encoding="utf-8"))
    by_lat: dict[str, dict] = {}
    for w in words:
        # Skip if this file was already frequency-rebuilt (has rank) and we're re-running
        lat = str(w.get("lat", "")).lower()
        sr = str(w.get("sr", "")).lower()
        if not lat and sr:
            lat = to_latin(sr)
        if not lat:
            continue
        # Prefer entries that look like lemmas / have richer gloss when colliding
        prev = by_lat.get(lat)
        if prev is None or (w.get("example") and not prev.get("example")):
            by_lat[lat] = w
        by_lat[to_latin(sr)] = by_lat.get(to_latin(sr), w)
    return by_lat


def load_surface_glosses() -> dict[str, str]:
    if not GLOSS_PATH.exists():
        return {}
    data = json.loads(GLOSS_PATH.read_text(encoding="utf-8"))
    return {str(k).lower(): str(v) for k, v in data.items()}


def stem_candidates(lat: str):
    yield lat
    for suf in SUFFIXES:
        if len(lat) > len(suf) + 2 and lat.endswith(suf):
            stem = lat[: -len(suf)]
            yield stem
            yield stem + "ti"
            yield stem + "ći"
            yield stem + "ati"
            yield stem + "iti"
            yield stem + "eti"
            yield stem + "a"
            yield stem + "i"


def resolve_translation(
    lat: str,
    by_lat: dict[str, dict],
    glosses: dict[str, str],
) -> tuple[str, str | None, str | None] | None:
    if lat in glosses:
        legacy = by_lat.get(lat)
        return glosses[lat], (legacy or {}).get("pos"), (legacy or {}).get("example")

    for cand in stem_candidates(lat):
        if cand in by_lat:
            w = by_lat[cand]
            ru = w.get("ru")
            if ru:
                return str(ru), w.get("pos"), w.get("example")
    return None


def acceptable_token(token: str, lat: str) -> bool:
    if not lat or lat in SKIP:
        return False
    if any(ch.isdigit() for ch in lat):
        return False
    if len(lat) == 1 and lat not in {"i", "a", "u", "o", "s"}:
        return False
    # Must be letters / Serbian Latin extras only
    if not re.fullmatch(r"[a-zčćžšđ']+", lat):
        return False
    # Drop likely English leftovers: no Serbian diacritics and very English-looking
    if lat.isascii() and lat in SKIP:
        return False
    return True


def slug_id(lat: str, rank: int) -> str:
    base = re.sub(r"[^\w]+", "-", lat, flags=re.UNICODE).strip("-").lower() or f"w{rank}"
    return f"{base}-{rank}"


def build() -> list[dict]:
    ensure_freq_file()
    freq_rows = load_frequency()
    by_lat = load_legacy_translations()
    glosses = load_surface_glosses()

    out: list[dict] = []
    seen_lat: set[str] = set()
    corpus_rank = 0

    for token, freq in freq_rows:
        corpus_rank += 1
        lat = to_latin(token) if is_cyrillic(token) else token.lower()
        lat = lat.replace("’", "'").strip("'")
        if not acceptable_token(token, lat):
            continue
        if lat in seen_lat:
            continue

        resolved = resolve_translation(lat, by_lat, glosses)
        if resolved is None:
            continue
        ru, pos, example = resolved
        if not ru:
            continue

        seen_lat.add(lat)
        sr = to_cyrillic(lat)
        entry = {
            "id": slug_id(lat, len(out) + 1),
            "sr": sr,
            "lat": lat,
            "ru": ru,
            "rank": len(out) + 1,
            "freq": freq,
            "corpusRank": corpus_rank,
        }
        if pos:
            entry["pos"] = pos
        if example:
            entry["example"] = example
        out.append(entry)
        if len(out) >= TARGET:
            break

    return out


def write_source_doc(count: int, missing_note: str) -> None:
    SOURCE_PATH.write_text(
        f"""# Источник словаря

Список построен из открытого частотного списка:

- **FrequencyWords 2018 — Serbian** (`sr_50k.txt`)
- Корпус: [OpenSubtitles2018](http://opus.nlpl.eu/OpenSubtitles2018.php)
- Репозиторий: https://github.com/hermitdave/FrequencyWords
- Лицензия списков: **CC-BY-SA-4.0**

## Поля

| Поле | Смысл |
|------|--------|
| `rank` | Порядковый номер в нашем учебном списке (1 = самое частое из отобранных) |
| `freq` | Число вхождений словоформы в OpenSubtitles2018 (как в FrequencyWords) |
| `corpusRank` | Место словоформы в исходном `sr_50k.txt` до фильтров |

В список попадают словоформы с известным русским переводом (поверхностный глосс или сопоставление с леммой).  
Текущий размер: **{count}** слов.

{missing_note}
""",
        encoding="utf-8",
    )


def main() -> None:
    words = build()
    if len(words) < TARGET:
        missing = TARGET - len(words)
        note = (
            f"\nНе удалось набрать {TARGET}: не хватило переводов для "
            f"{missing} следующих по частоте форм. "
            f"Добавьте глоссы в `scripts/data/surface_glosses.json` и пересоберите.\n"
        )
        print(f"WARNING: only {len(words)} words (need {TARGET})")
    else:
        note = ""

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(
        json.dumps(words, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    write_source_doc(len(words), note)
    print(f"Wrote {len(words)} words → {OUT_PATH}")
    if words:
        print(
            f"Top: rank=1 {words[0]['lat']} freq={words[0]['freq']}; "
            f"last: rank={words[-1]['rank']} {words[-1]['lat']} freq={words[-1]['freq']}"
        )


if __name__ == "__main__":
    main()
