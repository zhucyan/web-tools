import { diffArrays, diffChars } from 'diff'

export interface Row {
  left: number | null
  right: number | null
  changed: boolean
}

function lines(text: string) {
  return text ? text.split(/\r\n?|\n/) : []
}

export function compare(original: string, revised: string) {
  const left = lines(original)
  const right = lines(revised)
  const blocks = diffArrays(left, right, { timeout: 250 })
  if (!blocks) return null

  const rows: Row[] = []
  let a = 0
  let b = 0
  let added = 0
  let removed = 0
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]!
    if (!block.added && !block.removed) {
      for (let j = 0; j < block.count; j++) rows.push({ left: a++, right: b++, changed: false })
      continue
    }
    // jsdiff 将替换表示为连续的删除块和新增块，按行配对，多余的一侧留空。
    const minus = block.removed ? block.count : 0
    const plus = block.added ? block.count : blocks[i + 1]?.added ? blocks[++i]!.count : 0
    removed += minus
    added += plus
    for (let j = 0; j < Math.max(minus, plus); j++) {
      rows.push({ left: j < minus ? a++ : null, right: j < plus ? b++ : null, changed: true })
    }
  }
  return { rows, left, right, added, removed }
}

export function highlight(row: Row, left: string[], right: string[]) {
  const before = row.left === null ? '' : left[row.left]!
  const after = row.right === null ? '' : right[row.right]!
  const parts = row.changed && before && after
    ? diffChars(before, after, { maxEditLength: 256, timeout: 5 })
    : undefined
  return [
    { index: row.left, text: before, parts: parts?.filter(part => !part.added) },
    { index: row.right, text: after, parts: parts?.filter(part => !part.removed) },
  ]
}
