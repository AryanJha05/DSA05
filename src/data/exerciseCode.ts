// Java methods live in the same class. Hash exercises use java.util.*.
export function exerciseCode(id: string) {
  if (id === 'spiral')
    return `static int[] solve(int[][] a) {
    int top = 0, left = 0;
    int bottom = a.length - 1, right = a[0].length - 1;
    int[] out = new int[a.length * a[0].length];
    int n = 0;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) out[n++] = a[top][j];
        top++;
        for (int i = top; i <= bottom; i++) out[n++] = a[i][right];
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) out[n++] = a[bottom][j];
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) out[n++] = a[i][left];
            left++;
        }
    }
    return out;
}`
  if (id === 'transpose' || id === 'rotateMatrix')
    return `static int[][] solve(int[][] a) {
    int h = a.length, w = a[0].length;
    int[][] out = new int[w][h];
    for (int r = 0; r < h; r++)
        for (int c = 0; c < w; c++)
            out[c][${id === 'transpose' ? 'r' : 'h - 1 - r'}] = a[r][c];
    return out;
}`
  if (id !== 'chainMap' && id !== 'probeMap') throw Error('Unknown exercise')
  return `static List<List<int[]>> table(int capacity) {
    List<List<int[]>> t = new ArrayList<>();
    for (int i = 0; i < capacity; i++) t.add(new ArrayList<>());
    return t;
}

static int slot(List<List<int[]>> t, int k) {
    int i = Math.floorMod(k, t.size());
${
  id === 'probeMap'
    ? `    while (!t.get(i).isEmpty() && t.get(i).get(0)[0] != k)
        i = (i + 1) % t.size();
`
    : ''
}    return i;
}

static int[][] solve(int[] keys) {
    List<List<int[]>> t = table(4);
    int size = 0;
    outer: for (int k : keys) {
        int i = slot(t, k);
        for (int[] entry : t.get(i)) {
            if (entry[0] == k) {
                entry[1]++;
                continue outer;
            }
        }
        if ((size + 1) * 4 > t.size() * 3) {
            List<List<int[]>> bigger = table(t.size() * 2);
            for (List<int[]> bucket : t)
                for (int[] e : bucket)
                    bigger.get(slot(bigger, e[0])).add(e);
            t = bigger;
            i = slot(t, k);
        }
        t.get(i).add(new int[]{k, 1});
        size++;
    }
    List<int[]> out = new ArrayList<>();
    for (List<int[]> bucket : t) out.addAll(bucket);
    return out.toArray(new int[0][]);
}`
}
