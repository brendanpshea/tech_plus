"""Draw the ancestry, gender, and age of each generated character, evening out the course.

    python tools/draw_people.py 3                  # three people
    python tools/draw_people.py 3 --adults         # no teenagers (working roles)
    python tools/draw_people.py 3 --record s09     # ...and add them to images/people.yml
    python tools/draw_people.py 1 --recurring      # a recurring character: gender always stated
    python tools/draw_people.py --report           # who the slides show so far

The target is an even spread: every ancestry group, man and woman, and every age
equally often across the course. Each draw takes, for each of the three, whichever
group the slides show least so far (ties broken at random), so a sheet with a single
person still moves the course toward balance.

"So far" is counted in slide appearances, not characters: images/people.yml lists
each character and the image files that show them, and a character counts once for
every time a lecture uses one of those images (a title-slide background included).
A character drawn but not yet placed counts once.

Prints one description per line, e.g. "a middle-aged East Asian man with fair skin".
Paste it into the image prompt, then add the role, clothing, and tools by hand.
Edit the lists below to change what can be drawn.
"""

import argparse
import random
from collections import Counter
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
LOG = ROOT / "images" / "people.yml"

# ancestry -> skin tones that fit it (one is drawn at random)
ANCESTRIES = {
    "Black": ["light brown", "medium brown", "deep brown", "very dark brown"],
    "East Asian": ["fair", "light", "light olive"],
    "South Asian": ["light brown", "medium brown", "deep brown"],
    "Southeast Asian": ["light tan", "tan", "medium brown"],
    "Hispanic": ["fair", "light olive", "tan", "medium brown"],
    "Middle Eastern": ["fair", "light olive", "olive", "tan"],
    "Native American": ["tan", "light brown", "medium brown"],
    "Pacific Islander": ["tan", "medium brown", "deep brown"],
    "white": ["very fair", "fair", "light olive"],
}
GENDERS = ["woman", "man"]
UNSPECIFIED_SHARE = 0.1        # how often gender is left unspecified ("person")
AGES = {"teen": "teenage", "young": "young", "middle": "middle-aged", "older": "older"}
TEEN_NOUNS = {"woman": "girl", "man": "boy"}


def lecture_text():
    """Every lecture's source; the template and the demo lecture don't count."""
    files = sorted((ROOT / "lectures").glob("*.qmd"))
    return "\n".join(f.read_text(encoding="utf-8") for f in files
                     if not f.name.startswith(("_", "00-")))


def load_people():
    if not LOG.exists():
        return []
    return yaml.safe_load(LOG.read_text(encoding="utf-8")).get("people") or []


def appearances(person, text):
    """How many times the slides show this character; once if not yet placed, and
    never once a redraw replaces them (its images are on their way out of the slides)."""
    if person.get("replaced_by"):
        return 0
    images = person.get("images") or []
    if not images:
        return 1
    return sum(text.count(f"images/{image}") for image in images)


def tallies(people):
    text = lecture_text()
    counts = {"ancestry": Counter(), "gender": Counter(), "age": Counter()}
    for person in people:
        n = appearances(person, text)
        for key in counts:
            counts[key][person.get(key)] += n
    return counts


def least_shown(rng, options, counts):
    low = min(counts[o] for o in options)
    return rng.choice([o for o in options if counts[o] == low])


def draw(rng, counts, adults_only, recurring):
    ancestry = least_shown(rng, list(ANCESTRIES), counts["ancestry"])
    unspecified = not recurring and rng.random() < UNSPECIFIED_SHARE
    gender = "person" if unspecified else least_shown(rng, GENDERS, counts["gender"])
    ages = [a for a in AGES if not (adults_only and a == "teen")]
    age = least_shown(rng, ages, counts["age"])
    for key, value in (("ancestry", ancestry), ("gender", gender), ("age", age)):
        counts[key][value] += 1     # later draws in the same batch see this one
    tone = rng.choice(ANCESTRIES[ancestry])
    if age == "teen":
        noun = f"{ancestry} teenager" if gender == "person" else f"teenage {ancestry} {TEEN_NOUNS[gender]}"
    else:
        noun = f"{AGES[age]} {ancestry} {gender}"
    article = "an" if noun[0].lower() in "aeiou" else "a"
    return {"ancestry": ancestry, "gender": gender, "age": age,
            "description": f"{article} {noun} with {tone} skin"}


def report(people):
    counts = tallies(people)
    print(f"{len(people)} characters in {LOG.relative_to(ROOT)}, counted by slide appearances:")
    for key, options in (("ancestry", list(ANCESTRIES)), ("gender", GENDERS + ["person"]), ("age", list(AGES))):
        others = sorted(k for k in counts[key] if k not in options)
        row = ", ".join(f"{o} {counts[key][o]}" for o in options + others)
        print(f"  {key}: {row}")


def record(sheet, drawn):
    lines = []
    for i, person in enumerate(drawn, 1):
        lines += [f"  - id: {sheet}-{i}       # rename to the role, e.g. {sheet}-installer",
                  f"    sheet: {sheet}",
                  f"    description: \"{person['description']}\"",
                  f"    ancestry: {person['ancestry']}",
                  f"    gender: {person['gender']}",
                  f"    age: {person['age']}",
                  "    images: []         # add the image file(s) once generated, e.g. scenes/s09-bl-role.webp",
                  ""]
    with LOG.open("a", encoding="utf-8") as f:
        f.write("\n".join(lines))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("count", type=int, nargs="?", default=1, help="how many people")
    parser.add_argument("--adults", action="store_true", help="exclude teenagers")
    parser.add_argument("--recurring", action="store_true",
                        help="always state a gender, so a character drawn again and again looks the same")
    parser.add_argument("--record", metavar="SHEET", help="append the people drawn to images/people.yml")
    parser.add_argument("--report", action="store_true", help="show who the slides show so far, and stop")
    parser.add_argument("--seed", type=int, help="seed for the tie-breaks (repeats a draw only with the same log)")
    args = parser.parse_args()

    people = load_people()
    if args.report:
        report(people)
        return
    seed = args.seed if args.seed is not None else random.SystemRandom().randrange(10**6)
    rng = random.Random(seed)
    counts = tallies(people)
    drawn = [draw(rng, counts, args.adults, args.recurring) for _ in range(args.count)]
    print(f"seed {seed}")
    for person in drawn:
        print(person["description"])
    if args.record:
        record(args.record, drawn)
        print(f"recorded in {LOG.relative_to(ROOT)}: list each person's image file(s) there once generated")


if __name__ == "__main__":
    main()
