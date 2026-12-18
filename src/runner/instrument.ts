import { parse } from '@babel/parser'
import type { Node, LVal, PatternLike } from '@babel/types'
type Edit = { start: number; end: number; value: string }
// Preserve the original AST's one-based locations. Only trace statements
// inside block bodies, never split a for-loop header or a conditional arm.
export function instrument(source: string, typed: boolean) {
  if (source.length > 60000) throw Error('Code exceeds 60,000 characters')
  const ast = parse(source, {
    sourceType: 'script',
    plugins: typed ? ['typescript'] : [],
    strictMode: true,
  })
  const edits: Edit[] = []
  let inserted = 0
  let found = false,
    count = 0
  function insert(pos: number, value: string, end = pos) {
    // Repeatedly recording long variable names can dwarf a short input.
    inserted += value.length
    if (inserted > 1000000) throw Error('Trace instrumentation exceeds the size limit')
    edits.push({ start: pos, end, value })
  }
  function names(node: LVal | PatternLike | Node | null): string[] {
    if (!node) return []
    if (node.type === 'Identifier') return [node.name]
    if (node.type === 'ArrayPattern') return node.elements.flatMap(names)
    if (node.type === 'AssignmentPattern') return names(node.left)
    if (node.type === 'RestElement') return names(node.argument)
    return []
  }
  function point(node: Node, op: string, locals: string[]) {
    const list = [...new Set(locals)].filter((x) => x !== '__proto__').slice(-10)
    return (
      ';__ykStep(' +
      node.loc!.start.line +
      ',' +
      JSON.stringify(op) +
      ',[' +
      list.map((x) => '[' + JSON.stringify(x) + ',' + x + ']').join(',') +
      ']);'
    )
  }
  function walk(node: Node, scope: string[], depth: number) {
    if (depth > 100 || ++count > 12000) throw Error('Use a smaller, less deeply nested program')
    if (node.type === 'Identifier' && node.name.startsWith('__yk'))
      throw Error('The __yk prefix is reserved')
    if (node.type === 'TSTypeAnnotation') {
      insert(node.start!, ' '.repeat(node.end! - node.start!), node.end!)
      return
    }
    if (
      node.type.startsWith('TS') ||
      ['ImportExpression', 'Import', 'AwaitExpression', 'WithStatement', 'YieldExpression'].includes(
        node.type,
      ) ||
      ('async' in node && node.async) ||
      ('generator' in node && node.generator)
    )
      throw Error('Unsupported syntax on line ' + node.loc?.start.line + ' · ' + node.type)
    if (
      node.type === 'CallExpression' &&
      node.callee.type === 'Identifier' &&
      node.callee.name === 'trace'
    ) {
      if (!node.arguments.length) throw Error('trace needs an operation and a snapshot')
      insert(node.callee.start!, '__ykManual', node.callee.end!)
      insert(node.arguments[0].start!, String(node.loc!.start.line) + ',')
    }
    if (
      node.type === 'FunctionDeclaration' ||
      node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression'
    ) {
      const label = node.type === 'ArrowFunctionExpression' ? 'arrow' : node.id?.name || 'function'
      if (label === 'solve') found = true
      scope = node.params.flatMap(names)
      if (node.body.type === 'BlockStatement')
        insert(node.body.start! + 1, point(node, 'enter ' + label, scope))
    }
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && node.id.name === 'solve')
      found = true
    if (node.type === 'ForStatement' && node.init?.type === 'VariableDeclaration') {
      const iter = node.init.declarations.flatMap((d) => names(d.id))
      scope = [...scope, ...iter]
      if (node.body.type === 'BlockStatement') insert(node.body.start! + 1, point(node, 'loop', scope))
    }
    if (node.type === 'BlockStatement') {
      // Exclude outer names shadowed in this block, including the TDZ.
      const shadow = new Set(
        node.body.flatMap((n) =>
          n.type === 'VariableDeclaration' ? n.declarations.flatMap((d) => names(d.id)) : [],
        ),
      )
      const local = scope.filter((x) => !shadow.has(x))
      for (const stmt of node.body) {
        if (stmt.type === 'ReturnStatement' || stmt.type === 'ThrowStatement')
          insert(stmt.start!, point(stmt, stmt.type === 'ThrowStatement' ? 'throw' : 'return', local))
        walk(stmt, local, depth + 1)
        if (stmt.type === 'VariableDeclaration') {
          local.push(...stmt.declarations.flatMap((d) => names(d.id)))
          insert(stmt.end!, point(stmt, 'assign', local))
        }
        if (stmt.type === 'ExpressionStatement') insert(stmt.end!, point(stmt, 'update', local))
      }
      return
    }
    for (const [k, v] of Object.entries(node)) {
      if (
        ['loc', 'leadingComments', 'trailingComments', 'innerComments', 'extra', 'comments'].includes(k)
      )
        continue
      for (const child of Array.isArray(v) ? v : [v])
        if (child && typeof child === 'object' && 'type' in child) walk(child, scope, depth + 1)
    }
  }
  walk(ast.program, [], 0)
  if (!found) throw Error('Define solve(input) before running.')
  // Merge insertions from adjacent statements in traversal order.
  edits.sort((a, b) => a.start - b.start || a.end - b.end)
  let cursor = 0,
    out = ''
  for (const x of edits) {
    if (x.start < cursor) throw Error('Overlapping syntax. Simplify the statement.')
    out += source.slice(cursor, x.start) + x.value
    cursor = x.end
  }
  return out + source.slice(cursor)
}
