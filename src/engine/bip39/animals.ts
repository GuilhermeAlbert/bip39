// The order is part of the recovery format.
const species = [
  'fox',
  'cow',
  'dog',
  'worm',
  'cat',
  'pig',
  'horse',
  'sheep',
  'goat',
  'duck',
  'goose',
  'rabbit',
  'hen',
  'chick',
  'donkey',
  'turkey',
  'bee',
  'frog',
  'snail',
  'turtle',
  'mouse',
  'bat',
  'owl',
  'deer',
  'bird',
  'squirrel',
  'butterfly',
  'ladybug',
  'hedgehog',
  'wolf',
  'fish',
  'boar',
] as const;

type Species = (typeof species)[number];

export type AnimalCode = {
  animal: Species;
  variant: number;
  code: string;
};

// Two digits keep the original mapping. Three digits encode a word against
// the species still available after all preceding cards have been dealt.
const alternateStart = 100;

export function animalsFor(words: readonly { index: number }[]): AnimalCode[] {
  const remaining = [...species];

  return words.map(({ index }) => {
    const preferred = species[index % species.length];

    if (!preferred || !Number.isInteger(index) || index < 0 || index >= 2048)
      throw RangeError('Invalid animal index');

    const alternate = !remaining.includes(preferred);

    const pool = alternate ? remaining : species;

    const animal = pool[index % pool.length];

    if (!animal) throw RangeError('No animals remaining');

    const variant =
      Math.floor(index / pool.length) + (alternate ? alternateStart : 1);

    remaining.splice(remaining.indexOf(animal), 1);

    return {
      animal,
      variant,
      code: animal + '-' + String(variant).padStart(2, '0'),
    };
  });
}

export function animalIndices(codes: string[]): number[] {
  const remaining = [...species];

  const legacy = codes.every((code) => /-\d{2}$/.test(code));

  return codes.map((code) => {
    const match = /^([a-z]+)-(\d{2}|[1-9]\d{2})$/.exec(code.toLowerCase());

    if (!match) throw Error('Invalid animal code');

    const animal = species.find((name) => name === match[1]);

    if (!animal) throw Error('Unknown animal');

    const slot = remaining.indexOf(animal);

    if (!legacy && slot === -1) throw Error('Repeated animal');

    const variant = Number(match[2]);

    const alternate = variant >= alternateStart;

    const index = alternate
      ? (variant - alternateStart) * remaining.length + slot
      : (variant - 1) * species.length + species.indexOf(animal);

    if (index < 0 || index >= 2048) throw Error('Invalid animal variant');

    const preferred = species[index % species.length];

    if (alternate && preferred && remaining.includes(preferred))
      throw Error('Unexpected alternate animal');

    if (slot !== -1) remaining.splice(slot, 1);

    return index;
  });
}
