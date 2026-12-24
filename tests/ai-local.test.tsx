// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import Markdown from '../src/ai/Markdown'
import { emptyHistory, historyKey, loadHistory, saveHistory, titleFrom } from '../src/ai/history'
import { registerAIContext, readAIContext } from '../src/ai/bridge'

afterEach(() => {
  cleanup()
  localStorage.clear()
})
describe('AI local data and safe rendering', () => {
  it('separates profile history without writing learner records', () => {
    const a = emptyHistory()
    a.chats[0].draft = 'private draft'
    localStorage.setItem('yuktie.profiles.v2', 'existing learner backup')
    expect(saveHistory('guest', a)).toBe(true)
    expect(loadHistory('guest').chats[0].draft).toBe('private draft')
    expect(loadHistory('other').chats[0].draft).toBe('')
    expect(localStorage.getItem('yuktie.profiles.v2')).toBe('existing learner backup')
    expect(historyKey('guest')).not.toBe(historyKey('other'))
  })
  it('handles inaccessible and corrupt storage', () => {
    const broken = {
      getItem() {
        throw Error('blocked')
      },
    }
    expect(loadHistory('guest', broken).chats).toHaveLength(1)
    expect(
      saveHistory('guest', emptyHistory(), {
        setItem() {
          throw Error('blocked')
        },
      }),
    ).toBe(false)
    localStorage.setItem(historyKey('guest'), '{bad json')
    expect(loadHistory('guest').chats).toHaveLength(1)
    expect(titleFrom('   hello    DSA   ')).toBe('hello DSA')
  })
  it('does not collect bridge data until explicitly read', () => {
    let calls = 0
    const unregister = registerAIContext('code', () => {
      calls++
      return { title: 'Java', kind: 'code', text: 'class Main {}' }
    })
    expect(calls).toBe(0)
    expect(readAIContext('code')?.text).toBe('class Main {}')
    expect(calls).toBe(1)
    unregister()
    expect(readAIContext('code')).toBeUndefined()
  })
  it('renders code and tables without executing raw HTML or loading remote images', () => {
    const text =
      '# Explanation\n<img src="https://example.com/pixel" onerror="alert(1)">\n<script>alert(1)</script>\n| A | B |\n|---|---|\n|1|2|\n' +
      '\x60\x60\x60java\nclass Main {}\n\x60\x60\x60'
    const { container } = render(<Markdown text={text} />)
    expect(container.querySelector('img,script,iframe,a')).toBeNull()
    expect(container.textContent).toContain('<script>')
    expect(container.querySelector('table')).not.toBeNull()
    expect(container.querySelector('pre')?.textContent).toBe('class Main {}')
  })
})
