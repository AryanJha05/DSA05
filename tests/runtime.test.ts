import { it, expect } from 'vitest'
import { programs } from '../src/data/programs'
import { instrument } from '../src/runner/instrument'
import { parseResult } from '../src/runner/schema'
import { execute } from '../src/runner/execute'
it('executes the entire JS collection in the bounded VM', async () => {
  for (const [name, p] of Object.entries(programs)) {
    const result = parseResult(await execute(p.code[3], p.input, false))
    expect(result.output, name).toBe(p.expected)
    expect(result.error).toBe('')
  }
}, 30000)
it('records real typed code, time-ordered snapshots and console output', async () => {
  const r = parseResult(
    await execute(
      'function solve(a: number[]): number {\nlet i: number=0;\ntrace("before",a,[i],{i});\na[i]=8;console.log(a[0]);return a[i]}',
      '[3]',
      true,
    ),
  )
  const e = r.events.find((x) => x.operation === 'before')!
  expect(e.line).toBe(3)
  expect(e.snapshot).toEqual([3])
  expect(e.indices).toEqual([0])
  expect(r.log).toEqual(['8'])
  expect(r.output).toBe('8')
})
it('has no host bindings and limits event and output data', async () => {
  const r = parseResult(
    await execute(
      'function solve(){for(let i=0;i<500;i++){console.log(i)}return [typeof fetch,typeof document,typeof localStorage,typeof postMessage,typeof Worker,typeof XMLHttpRequest,typeof WebSocket]}',
      '[]',
      false,
    ),
  )
  expect(r.events.length).toBe(400)
  expect(r.truncated).toBe(true)
  expect(r.log).toHaveLength(20)
  expect(JSON.parse(r.output)).toEqual(Array(7).fill('undefined'))
  const fail = parseResult(await execute('function solve(){return "a".repeat(20000)}', '[]', false))
  expect(fail.error).toContain('10,000')
})
it('rejects unsupported syntax, malformed and oversized messages', () => {
  expect(() => instrument('async function solve(){}', false)).toThrow()
  expect(() => instrument('function solve(){return import("module")}', false)).toThrow()
  for (const bad of [
    '[]',
    '{"version":1}',
    'a'.repeat(500001),
    JSON.stringify({
      version: 1,
      events: [{ line: -1 }],
      output: '',
      error: '',
      log: [],
      truncated: false,
    }),
  ])
    expect(() => parseResult(bad)).toThrow()
})

it('limits growth of automatic tracing for repeated long names', () => {
  const id = 'v'.repeat(3000)
  expect(() => instrument('function solve(' + id + '){' + '1;'.repeat(300) + '}', false)).toThrow(
    'size limit',
  )
})
it('rejects excess input and handles an impossible guest array allocation', async () => {
  await expect(execute('function solve(){}', '1'.repeat(8001), false)).rejects.toThrow('Input too large')
  const result = await execute('function solve(){return new ArrayBuffer(64*1024*1024)}', '[]', false)
  expect(parseResult(result).error).toMatch(/memory|allocation|length/i)
})
