// The order is part of the recovery format. The low five bits select a species.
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

export function animalFor(index: number) {
  const animal = species[index % species.length];

  if (!animal || !Number.isInteger(index) || index < 0 || index >= 2048)
    throw RangeError('Invalid animal index');

  const variant = Math.floor(index / species.length) + 1;

  return {
    animal,
    variant,
    code: animal + '-' + String(variant).padStart(2, '0'),
  };
}

export function animalIndex(code: string) {
  const match = /^([a-z]+)-([0-9]{2})$/.exec(code.toLowerCase());

  if (!match) throw Error('Invalid animal code');

  const animal = species.findIndex((name) => name === match[1]);

  const variant = Number(match[2]);

  if (animal < 0 || variant < 1 || variant > 64)
    throw Error('Unknown animal or variant');

  return (variant - 1) * species.length + animal;
}
