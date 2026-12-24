import assert from 'node:assert/strict'
import test from 'node:test'

import { Citations } from '../src/utils/citations'

const footnotes = [1, 2, 3].map((n) => `[source ${n}](https://archive.tw/talk-${n}#s10${n})`)

function render(chunks: string[]): { body: string; notes: string } {
  const citations = new Citations(footnotes)
  let body = ''
  for (const chunk of chunks) body += citations.write(chunk)
  return { body: body + citations.end(), notes: citations.notes() }
}

test('a mark that the model writes itself becomes a citation or goes', () => {
  assert.deepEqual(render(['As I said[^1], and again[^9].']), {
    body: 'As I said[^1], and again.',
    notes: `[^1]: ${footnotes[0]}\n`,
  })
  assert.equal(render(['A footnote[^note] of its own']).body, 'A footnote[note] of its own')
})

test('a list of sources at the end does not take the place of the footnotes', () => {
  const answer = 'We listen first[1].\n\nSources:\n[1]: https://example.org/other\n- [^2]: Something else\n'
  const { body, notes } = render([answer])
  assert.equal(
    body,
    'We listen first[^1].\n\nSources:\n[^1] https://example.org/other\n- [^2] Something else\n',
  )
  assert.equal(notes, `[^1]: ${footnotes[0]}\n[^2]: ${footnotes[1]}\n`)
  assert.equal(render(['We say so[1]: listen first.']).body, 'We say so[^1]: listen first.')
})

test('no address in the archive passes, however it is written', () => {
  for (const address of [
    'https://archive.tw/talk#s1',
    'http://archive.tw/talk#s1',
    'https://www.archive.tw/talk#s1',
    'archive.tw/talk#s1',
    'HTTP://ARCHIVE.TW/talk#s1',
  ]) {
    assert.equal(render([`See ${address} for more`]).body, 'See  for more')
    assert.equal(render([`See [the talk](${address}) for more`]).body, 'See the talk for more')
    assert.equal(render([`See [2](${address}) for more`]).body, 'See [^2] for more')
  }
  assert.equal(render(['It is all on archive.tw.']).body, 'It is all on archive.tw.')
  assert.equal(
    render(['See [their page](http://example.org/a) for more']).body,
    'See [their page](http://example.org/a) for more',
  )
})

test('what is no citation is left as it was', () => {
  for (const answer of [
    'A list[], a [note], [a [nested] one], an array a[i] and an open [',
    `[${'x'.repeat(64)}] and [${'y'.repeat(65)}]`,
    '[[[[[[[[[[deep]]]]]]]]]]',
    '「引號」、（括號）與 5^2 = 25：都不變。\r\n第二行 🙂',
  ]) {
    assert.deepEqual(render([answer]), { body: answer, notes: '' })
  }
})

const FRAGMENTS = [
  'Yes. ', '[1]', '[2]', '[4]', '[0]', '[1, 2]', '[1,9]', '[', ']', '[12', '3]', '(', ')', 'h', 'ht',
  'https://archive.tw/talk-1#s101', '(https://archive.tw/talk-2#s102)', 'http://archive.tw/z', 'archive', '.tw/',
  '[1](https://archive.tw/talk-1#s101)', '[a link](https://archive.tw/evil#s9)', '[a](https://example.org)',
  '[^1]', '[^', '^', '[^2]: x', ':', '\n', '\n[1]: x', '- ', '。', '唐鳳', '🙂', ' ', '[63852758]', 'HTTPS://ARCHIVE.TW/y', '](',
]

test('whatever a model writes and however it is cut, every citation leads to a source', () => {
  let seed = 11
  const dice = (sides: number) => {
    seed = (seed * 48271) % 2147483647
    return seed % sides
  }

  for (let round = 0; round < 6000; round += 1) {
    const answer = Array.from({ length: 1 + dice(12) }, () => FRAGMENTS[dice(FRAGMENTS.length)]!).join('')
    const whole = render([answer])
    const chunks: string[] = []
    for (let at = 0; at < answer.length;) {
      const size = 1 + dice(5)
      chunks.push(answer.slice(at, at + size))
      at += size
    }
    const about = JSON.stringify(answer)
    assert.deepEqual(render(chunks), whole, `cutting changed the answer: ${about}`)

    const cited = new Set([...whole.body.matchAll(/\[\^([^\]]*)\]/g)].map((mark) => mark[1]))
    const noted = new Set([...whole.notes.matchAll(/^\[\^(\d+)\]: /gm)].map((note) => note[1]))
    assert.deepEqual([...cited].sort(), [...noted].sort(), `citations and footnotes differ: ${about}`)
    assert.doesNotMatch(whole.body, /archive\.tw\//i, about)
    assert.doesNotMatch(whole.body, /^[ \t>*+-]*\[\^\d+\]:/m, `a footnote of its own: ${about}`)
    assert.doesNotMatch(whole.body, /\[\^(?!\d+\])/, about)
  }
})
