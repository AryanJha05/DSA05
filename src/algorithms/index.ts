import { find, type Algorithm } from '../data/catalog'
import { Trace, example, type Graph, check, numbers, seq } from './core'
import { sort } from './sort'
import { graph } from './graph'
import { arrays } from './arrays'
import { trees } from './trees'
import { recurse } from './recursion'
import { dp } from './dp'
import { structures } from './structures'
export const formats: Record<string, string> = {
  insert: 'values : index newValue',
  delete: 'values : index',
  listAdd: 'values : index newValue',
  listDel: 'values : index',
  listMerge: 'sorted values : sorted values',
  rotate: 'values : right shift',
  window: 'values : window size',
  maxWindow: 'values : window size',
  circular: 'values : capacity',
  cycleList: 'values : tail link index (−1 for none)',
  knapsack: 'weights : values : capacity',
  lcs: 'word : word',
  edit: 'word : word',
  word: 'letter rows : word',
  trieFind: 'words : query',
  interval: 'start finish pairs',
  paths: 'rows columns',
  maze: 'rows columns',
  sudoku: '16 cells, zero for blank',
}
export function run(id: string, input?: string, g?: Graph) {
  const def = find(id),
    c = new Trace(id),
    m = def.module
  if (m === 17) graph(c, id, g || example(id === 'topo'))
  else {
    const source = input ?? def.input
    check(source.length <= 160, 'Keep input within 160 characters.')
    const parts = source
        .trim()
        .split(':')
        .map((x) => x.trim()),
      [u, v = '', w = ''] = parts
    check(
      parts.length === def.input.split(':').length,
      'Use the same colon-separated fields as the example.',
    )
    const text = [
      'palindrome',
      'balance',
      'perms',
      'subseq',
      'word',
      'trie',
      'trieFind',
      'lcs',
      'edit',
    ].includes(id)
    const a = text ? [] : numbers(u),
      b = text ? [] : numbers(v)
    if (!text && parts.length > 1 && id !== 'listMerge')
      check(
        b.length === (id === 'knapsack' ? a.length : ['listAdd', 'insert'].includes(id) ? 2 : 1),
        'Missing or extra parameters.',
      )
    if (m === 5) sort(c, id, a)
    else {
      check(
        text ||
          a.length ||
          [6].includes(m) ||
          ['walk', 'prefix', 'insert', 'twoSum', 'recBinary'].includes(id),
        'Supply at least one value.',
      )
      if (m === 19) {
        const cap = numbers(w, 1)
        dp(c, id, a, b, cap[0], u, v)
      } else if (m >= 13 && m <= 16) trees(c, id, a, b[0], u, v)
      else if (m === 3 || (m >= 10 && m <= 12)) structures(c, id, a, b, u)
      else if ((m === 8 || m === 9) && id !== 'recBinary') recurse(c, id, a, b[0], u, v)
      else arrays(c, id, a, b)
    }
  }
  return c.frames
}
const rand = (n: number) => Math.floor(Math.random() * n)
export function randomInput(d: Algorithm): string {
  const id = d.id,
    from = (xs: string[]) => xs[rand(xs.length)]
  if (d.module === 5)
    return seq(10)
      .map(() => 10 + rand(86))
      .join(' ')
  if (id === 'sudoku')
    return '1234341221434321'
      .split('')
      .map((x) => (rand(2) ? x : '0'))
      .join(' ')
  if (id === 'balance') return from(['([])', '{()[]}', '([)]', '[[]]'])
  if (id === 'rat')
    return seq(9)
      .map((i) => (i === 4 ? rand(2) : 1))
      .join(' ')
  if (id === 'flag')
    return seq(9)
      .map(() => rand(3))
      .join(' ')
  if (id === 'interval')
    return seq(4)
      .map((i) => [2 * i, 2 * i + 1 + rand(5)].join(' '))
      .join(' ')
  if (id === 'word') return from(['abc def ghi:abeh', 'abc efg jkl:cfk', 'def ghi abc:ehb'])
  if (/[a-z]/.test(d.input)) {
    const shift = 1 + rand(24)
    return d.input.replace(/[a-z]/g, (x) =>
      String.fromCharCode(97 + ((x.charCodeAt(0) - 97 + shift) % 26)),
    )
  }
  if (['paths', 'maze'].includes(id)) return 2 + rand(3) + ' ' + (2 + rand(3))
  if (['factorial', 'fib', 'fibDP', 'stairs', 'queens', 'hanoi', 'bits'].includes(id))
    return String(2 + rand(4))
  if (['combo', 'subsets'].includes(id))
    return [1, 2 + rand(3), 5 + rand(4)].join(' ') + (id === 'combo' ? ':8' : '')
  const [raw, b, w] = d.input.split(':'),
    a = numbers(raw).map(() => 1 + rand(15))
  if (['binary', 'recBinary', 'pair', 'listMerge'].includes(id)) a.sort((a, b) => a - b)
  return [
    a.join(' '),
    ['binary', 'linear', 'recBinary', 'bstFind', 'bstDel'].includes(id) ? a[rand(a.length)] : b,
    w,
  ]
    .filter((x) => x !== undefined)
    .join(':')
}
