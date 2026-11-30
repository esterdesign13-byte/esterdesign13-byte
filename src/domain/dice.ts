import { DICE_BINARY_THRESHOLD, DICE_COUNT } from './constants';

export function rollDice(random: () => number = Math.random): number {
  let total = 0;
  for (let index = 0; index < DICE_COUNT; index += 1) {
    total += random() < DICE_BINARY_THRESHOLD ? 0 : 1;
  }
  return total;
}

export function fixedDice(value: number): () => number {
  const face = value >= 1 ? 1 : 0;
  return () => face;
}
