"""Draw a random age, skin tone, and gender for each generated character.

    python tools/draw_people.py 4              # four people, fresh random seed
    python tools/draw_people.py 4 --adults     # no teenagers (e.g. career portraits)
    python tools/draw_people.py 4 --seed 1234  # repeat an earlier draw

Prints the seed and one description per line, e.g. "an older man with tan skin".
Record the seed in the sheet file, then add role, clothing, and tools by hand.
Edit the lists below to change what can be drawn.
"""

import argparse
import random

# age -> gender -> noun phrase
AGES = {
    "teen": {"woman": "teenage girl", "man": "teenage boy", "person": "teenager"},
    "young": {"woman": "young woman", "man": "young man", "person": "young adult"},
    "middle": {"woman": "middle-aged woman", "man": "middle-aged man",
               "person": "middle-aged person"},
    "older": {"woman": "older woman", "man": "older man", "person": "older person"},
}
GENDERS = ["woman", "man", "person"]     # "person" leaves gender unspecified
SKIN_TONES = ["very fair", "fair", "light olive", "tan", "medium brown", "deep brown",
              "very dark brown"]


def describe(rng, adults_only):
    ages = [age for age in AGES if not (adults_only and age == "teen")]
    noun = AGES[rng.choice(ages)][rng.choice(GENDERS)]
    article = "an" if noun[0] in "aeiou" else "a"
    return f"{article} {noun} with {rng.choice(SKIN_TONES)} skin"


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("count", type=int, nargs="?", default=1, help="how many people")
    parser.add_argument("--adults", action="store_true", help="exclude teenagers")
    parser.add_argument("--seed", type=int, help="seed to repeat an earlier draw")
    args = parser.parse_args()

    seed = args.seed if args.seed is not None else random.SystemRandom().randrange(10**6)
    rng = random.Random(seed)
    print(f"seed {seed}")
    for _ in range(args.count):
        print(describe(rng, args.adults))


if __name__ == "__main__":
    main()
