import type { Algorithm } from './catalog'
export type Exercise = Algorithm & { parent: string; problem: string }
const matrix = {
  parent: 'walk',
  module: 2,
  time: 'O(rows × columns)',
  space: 'O(rows × columns) output',
  input: '1 2 3 4 5 6 7 8 9:3',
  level: 'Medium',
}
const hashing = {
  parent: 'twoSum',
  module: 4,
  time: 'O(n) expected, O(n²) worst',
  space: 'O(n)',
  input: '1 5 9 5 -3 8 2',
  level: 'Medium',
  problem: 'LeetCode-219',
}
export const exercises: Exercise[] = [
  {
    ...matrix,
    id: 'transpose',
    title: 'Matrix Transpose',
    level: 'Easy',
    concept:
      'Read across a row and write down a column. The output has one row for each original column.',
    tip: 'The value at [r, c] belongs at [c, r]. A second transpose restores the input.',
    lines: ['allocate columns × rows', 'read A[r][c]', 'write B[c][r]'],
    problem: 'LeetCode-48',
  },
  {
    ...matrix,
    id: 'rotateMatrix',
    title: 'Clockwise Matrix Rotation',
    concept:
      'Turn each row into a column, beginning at the right edge. A separate output allows rectangular inputs.',
    tip: 'Use the original height for the new column. The first input row becomes the last output column.',
    lines: ['allocate columns × rows', 'read A[r][c]', 'write B[c][height − 1 − r]'],
    problem: 'LeetCode-48',
  },
  {
    ...matrix,
    id: 'spiral',
    title: 'Spiral Traversal',
    concept:
      'Peel off the outer row and column in each direction. Stop when the remaining rectangle is empty.',
    tip: 'Check the bounds again before walking back along the bottom or left. A lone row or column must be visited once.',
    lines: [
      'set four inclusive bounds',
      'walk top row →',
      'walk right column ↓',
      'if rows remain, walk bottom ←',
      'if columns remain, walk left ↑',
    ],
    problem: 'LeetCode-54',
  },
  {
    ...hashing,
    id: 'chainMap',
    title: 'Separate Chaining',
    concept:
      'Count keys with a table of chains. A key shares its bucket with other keys that have the same remainder.',
    tip: 'A collision does not mean equality. Follow the chain and check the key before incrementing its count.',
    lines: [
      'bucket = floorMod(key, capacity)',
      'scan the bucket for this key',
      'if found, increment its frequency',
      'if needed, grow and redistribute',
      'append the missing entry',
    ],
  },
  {
    ...hashing,
    id: 'probeMap',
    title: 'Linear Probing',
    concept:
      'Count keys by scanning consecutive slots from the home bucket. Wrap at the last slot and stop at the key or a vacancy.',
    tip: 'After a resize the home bucket can change. Insert each distinct key into the larger table using its new remainder.',
    lines: [
      'slot = floorMod(key, capacity)',
      'while occupied by another key, advance',
      'if found, increment its frequency',
      'if needed, grow and redistribute',
      'write into the free slot',
    ],
  },
]
export const exerciseById = (name: string) => exercises.find((d) => d.id === name)
export const exerciseUrl = (d: Exercise) => '/lab/' + d.parent + '?exercise=' + d.id
