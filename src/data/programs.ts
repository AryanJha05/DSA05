import one from './arrays-examples.json'
import two from './structures-examples.json'
import three from './graphs-examples.json'
import { type Algorithm } from './catalog'
import { languages } from '../store'
export interface Program {
  note?: string
  input: string
  expected: string
  code: string[]
}
export const programs: Record<string, Program> = { ...one, ...two, ...three }
function add(
  id: string,
  input: unknown,
  expected: unknown,
  java: string,
  py: string,
  cpp: string,
  js: string,
) {
  programs[id] = {
    input: JSON.stringify(input),
    expected: JSON.stringify(expected),
    code: [
      'import java.util.*;\n\nclass Solution {\n    static ' + java.replaceAll('\n', '\n    ') + '\n}',
      py,
      '#include <bits/stdc++.h>\nusing namespace std;\n\n' + cpp,
      'function solve' + js,
    ],
  }
}
function numeric(
  id: string,
  input: number[],
  expected: number | number[],
  body: string,
  py: string,
  js?: string,
) {
  const arr = Array.isArray(expected)
  const java = (arr ? 'int[]' : 'int') + ' solve(int[] a) {\n    ' + body + '\n}'
  add(
    id,
    input,
    expected,
    java,
    'def solve(a):\n    ' + py,
    java
      .replaceAll('int[]', 'vector<int>')
      .replaceAll('a.length', 'int(a.size())')
      .replaceAll('Math.', ''),
    '(a) {\n    ' + (js || body.replaceAll('int ', 'let ')) + '\n}',
  )
}
const sample = [7, 2, 4, 1],
  sorted = [1, 2, 4, 7]
numeric(
  'bubble',
  sample,
  sorted,
  `for (int i = 0; i < a.length - 1; i++) {
        int moved = 0;
        for (int j = 0; j < a.length - 1 - i; j++) {
            if (a[j] > a[j+1]) {
                int t = a[j];
                a[j] = a[j+1];
                a[j+1] = t;
                moved = 1;
            }
        }
        if (moved == 0) break;
    }
    return a;`,
  `for end in range(len(a)-1, 0, -1):
        moved = False
        for j in range(end):
            if a[j] > a[j+1]:
                a[j], a[j+1] = a[j+1], a[j]
                moved = True
        if not moved:
            break
    return a`,
)
numeric(
  'insertion',
  sample,
  sorted,
  `for (int i = 1; i < a.length; ++i) {
        int x = a[i], j = i;
        while (j > 0 && a[j-1] > x) {
            a[j] = a[j-1];
            --j;
        }
        a[j] = x;
    }
    return a;`,
  `for i in range(1, len(a)):
        x, j = a[i], i
        while j > 0 and a[j-1] > x:
            a[j] = a[j-1]
            j -= 1
        a[j] = x
    return a`,
)
numeric(
  'selection',
  sample,
  sorted,
  `for (int i = 0; i < a.length; i++) {
        int m = i;
        for (int j = i+1; j < a.length; j++)
            if (a[j] < a[m]) m = j;
        int t = a[m];
        a[m] = a[i];
        a[i] = t;
    }
    return a;`,
  `for i in range(len(a)):
        j = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[j] = a[j], a[i]
    return a`,
)
numeric(
  'walk',
  sample,
  14,
  `int sum = 0;
    for (int i=0; i<a.length; i++) sum += a[i];
    return sum;`,
  `total = 0
    for x in a:
        total += x
    return total`,
)
numeric(
  'gcd',
  [48, 18],
  6,
  `int x = Math.abs(a[0]), y = Math.abs(a[1]);
    while (y != 0) {
        int r = x % y;
        x = y;
        y = r;
    }
    return x;`,
  `x, y = map(abs, a)
    while y:
        x, y = y, x % y
    return x`,
)
numeric(
  'kadane',
  [-3, 2, 4, -1],
  6,
  `int end = a[0], best = end;
    for (int i=1; i<a.length; ++i) {
        end = Math.max(a[i], end+a[i]);
        best = Math.max(best, end);
    }
    return best;`,
  `end = best = a[0]
    for x in a[1:]:
        end = max(x, end+x)
        best = max(best, end)
    return best`,
)
numeric(
  'rob',
  [2, 7, 9, 3, 1],
  12,
  `int older = 0, prev = 0;
    for (int i=0; i<a.length; ++i) {
        int now = Math.max(prev, older+a[i]);
        older = prev;
        prev = now;
    }
    return prev;`,
  `older = prev = 0
    for x in a:
        older, prev = prev, max(prev, older+x)
    return prev`,
)
numeric(
  'flag',
  [2, 1, 0, 1, 0],
  [0, 0, 1, 1, 2],
  `int l=0, m=0, h=a.length-1;
    while (m <= h) {
        if (a[m] == 1) { m++; continue; }
        int j = a[m] == 0 ? l++ : h--;
        int x = a[m];
        a[m] = a[j];
        a[j] = x;
        if (x == 0) m++;
    }
    return a;`,
  `l = m = 0
    h = len(a)-1
    while m <= h:
        if a[m] == 2:
            a[m], a[h] = a[h], 2
            h -= 1
        else:
            if a[m] == 0:
                a[l], a[m] = 0, a[l]
                l += 1
            m += 1
    return a`,
)
function scalar(id: string, n: number, expected: number, body: string, py: string) {
  add(
    id,
    n,
    expected,
    'int solve(int n) {\n    ' + body + '\n}',
    'def solve(n):\n    ' + py,
    'int solve(int n) {\n    ' + body + '\n}',
    '(n) {\n    ' + body.replaceAll('int ', 'let ') + '\n}',
  )
}
scalar(
  'bits',
  45,
  4,
  `int count = 0;
    while (n > 0) {
        n &= n-1;
        count++;
    }
    return count;`,
  `count = 0
    while n > 0:
        n &= n-1
        count += 1
    return count`,
)
scalar(
  'factorial',
  5,
  120,
  'return n < 2 ? 1 : n * solve(n-1);',
  'return 1 if n < 2 else n * solve(n-1)',
)
scalar(
  'fib',
  6,
  8,
  'return n < 2 ? n : solve(n-1) + solve(n-2);',
  'return n if n < 2 else solve(n-1) + solve(n-2)',
)
for (const stairs of [false, true]) {
  const base = Number(stairs)
  scalar(
    stairs ? 'stairs' : 'fibDP',
    7,
    stairs ? 21 : 13,
    `int a = ${base}, b = 1;
    for (int i=0; i<n; ++i) {
        int next = a+b;
        a = b;
        b = next;
    }
    return a;`,
    `a, b = ${base}, 1
    for _ in range(n):
        a, b = b, a+b
    return a`,
  )
}
function target(id: string, input: [number[], number], expected: number, body: string, py: string) {
  add(
    id,
    input,
    expected,
    'int solve(int[] a, int k) {\n    ' + body + '\n}',
    'def solve(a, k):\n    ' + py,
    'int solve(vector<int>& a, int k) {\n    ' +
      body.replaceAll('a.length', 'int(a.size())').replaceAll('Math.', '') +
      '\n}',
    '([a, k]) {\n    ' + body.replaceAll('int ', 'let ') + '\n}',
  )
}
target(
  'binary',
  [[1, 3, 6, 8], 6],
  2,
  `int lo = 0, hi = a.length-1;
    while (lo <= hi) {
        int m = lo + ((hi-lo) >> 1);
        if (a[m] == k) return m;
        if (a[m] < k) lo = m+1;
        else hi = m-1;
    }
    return -1;`,
  `lo, hi = 0, len(a)-1
    while lo <= hi:
        m = (lo+hi)//2
        if a[m] == k: return m
        if a[m] < k: lo = m+1
        else: hi = m-1
    return -1`,
)
target(
  'linear',
  [sample, 4],
  2,
  `for (int i=0; i<a.length; i++)
        if (a[i] == k) return i;
    return -1;`,
  `for i, x in enumerate(a):
        if x == k: return i
    return -1`,
)
target(
  'pair',
  [[1, 2, 5, 9], 7],
  1,
  `int l=0, r=a.length-1;
    while (l < r) {
        int sum = a[l]+a[r];
        if (sum == k) return l;
        if (sum < k) ++l;
        else --r;
    }
    return -1;`,
  `l, r = 0, len(a)-1
    while l < r:
        total = a[l]+a[r]
        if total == k: return l
        if total < k: l += 1
        else: r -= 1
    return -1`,
)
target(
  'window',
  [[1, 4, 3, 2], 2],
  7,
  `int sum=0;
    for (int i=0; i<k; ++i) sum+=a[i];
    int best=sum;
    for (int i=k; i<a.length; ++i) {
        sum += a[i]-a[i-k];
        best = Math.max(best, sum);
    }
    return best;`,
  `best = total = sum(a[:k])
    for i in range(k, len(a)):
        total += a[i]-a[i-k]
        best = max(total, best)
    return best`,
)
function list(
  id: string,
  expected: number[],
  java: string,
  py: string,
  cpp: string,
  js: string,
  input: number[] = sample,
) {
  add(
    id,
    input,
    expected,
    'int[] solve(int[] a) {\n    ' + java + '\n}',
    'def solve(a):\n    ' + py,
    'vector<int> solve(vector<int> a) {\n    ' + cpp + '\n}',
    '(a) {\n    ' + js + '\n}',
  )
}
list(
  'prefix',
  [0, 7, 9, 13, 14],
  `int[] p = new int[a.length+1];
    for (int i=0; i<a.length; i++) p[i+1]=p[i]+a[i];
    return p;`,
  `p = [0]
    for x in a: p.append(p[-1]+x)
    return p`,
  `vector<int> p(1, 0);
    for (int x : a) p.push_back(p.back()+x);
    return p;`,
  `const p = [0];
    for (const x of a) p.push(p.at(-1)+x);
    return p;`,
)
list(
  'fenwick',
  [0, 7, 9, 4, 14],
  `int[] t = new int[a.length+1];
    for (int i=0; i<a.length; ++i)
        for (int j=i+1; j<t.length; j+=j&-j)
            t[j]+=a[i];
    return t;`,
  `t = [0]*(len(a)+1)
    for i, x in enumerate(a, 1):
        while i < len(t):
            t[i] += x
            i += i & -i
    return t`,
  `vector<int> t(a.size()+1);
    for (int i=0; i<a.size(); ++i)
        for (int j=i+1; j<t.size(); j+=j&-j)
            t[j]+=a[i];
    return t;`,
  `const t = Array(a.length+1).fill(0);
    for (let i=0; i<a.length; ++i)
        for (let j=i+1; j<t.length; j+=j&-j)
            t[j]+=a[i];
    return t;`,
)
list(
  'compress',
  [3, 1, 2, 0],
  `int[] b = Arrays.stream(a).distinct().sorted().toArray();
    for (int i=0; i<a.length; i++)
        a[i]=Arrays.binarySearch(b,a[i]);
    return a;`,
  `rank = {x:i for i,x in enumerate(sorted(set(a)))}
    return [rank[x] for x in a]`,
  `auto b=a;
    sort(b.begin(),b.end());
    b.erase(unique(b.begin(),b.end()), b.end());
    for (int& x:a) x=lower_bound(b.begin(),b.end(),x)-b.begin();
    return a;`,
  `const keys = [...new Set(a)].sort((x,y)=>x-y);
    const rank = new Map(keys.map((x,i)=>[x,i]));
    return a.map(x=>rank.get(x));`,
)
for (const fifo of [false, true])
  list(
    fifo ? 'queue' : 'stack',
    fifo ? sample : [1, 4, 2, 7],
    `Deque<Integer> q = new ArrayDeque<>();
    for (int x : a) q.addLast(x);
    for (int i=0; i<a.length; ++i)
        a[i]=q.${fifo ? 'removeFirst' : 'removeLast'}();
    return a;`,
    `from collections import deque
    q = deque(a)
    return [q.${fifo ? 'popleft' : 'pop'}() for _ in a]`,
    `deque<int> q(a.begin(),a.end());
    for (int& x:a) {
        x=q.${fifo ? 'front' : 'back'}();
        q.pop_${fifo ? 'front' : 'back'}();
    }
    return a;`,
    fifo
      ? `const q = [...a], out = [];
    let head = 0;
    while (head < q.length) out.push(q[head++]);
    return out;`
      : `const out = [];
    while (a.length) out.push(a.pop());
    return out;`,
  )
add(
  'palindrome',
  'racecar',
  true,
  `boolean solve(String s) {
    for (int i=0,j=s.length()-1; i<j; ++i,--j)
        if (s.charAt(i)!=s.charAt(j)) return false;
    return true;
}`,
  `def solve(s):
    return all(s[i]==s[-1-i] for i in range(len(s)//2))`,
  `bool solve(string s) {
    return equal(s.begin(),s.end(),s.rbegin());
}`,
  `(s) {
    for (let i=0,j=s.length-1; i<j; ++i,--j)
        if (s[i]!==s[j]) return false;
    return true;
}`,
)
add(
  'twoSum',
  [[2, 7, 11], 9],
  [0, 1],
  `int[] solve(int[] a, int k) {
    Map<Integer,Integer> seen = new HashMap<>();
    for (int i=0; i<a.length; ++i) {
        if (seen.containsKey(k-a[i]))
            return new int[]{seen.get(k-a[i]),i};
        seen.put(a[i],i);
    }
    return new int[0];
}`,
  `def solve(a, k):
    seen = {}
    for i,x in enumerate(a):
        if k-x in seen: return [seen[k-x], i]
        seen[x] = i
    return []`,
  `vector<int> solve(vector<int> a, int k) {
    unordered_map<int,int> seen;
    for(int i=0; i<a.size(); i++) {
        if(seen.count(k-a[i])) return {seen[k-a[i]],i};
        seen[a[i]]=i;
    }
    return {};
}`,
  `([a,k]) {
    const seen = new Map();
    for(let i=0; i<a.length; i++) {
        if(seen.has(k-a[i])) return [seen.get(k-a[i]),i];
        seen.set(a[i],i);
    }
    return [];
}`,
)
export function source(d: Algorithm, lang: (typeof languages)[number]) {
  return (
    programs[d.id]?.code[lang === 'TypeScript' ? 3 : languages.indexOf(lang)] ||
    d.lines.map((line) => (lang === 'Python' ? '# ' : '// ') + line).join('\n')
  )
}
