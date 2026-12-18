import katex from 'katex'

type InlineSegment =
  | { kind: 'text'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'math'; value: string; display: boolean }

type BlockSegment =
  | { kind: 'codeblock'; lang: string; value: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'paragraph'; value: string }

const inlinePattern = /(`[^`\n]+`|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$(?!\$)[^$\n]+?\$)/g

function splitInline(content: string): InlineSegment[] {
  const segments: InlineSegment[] = []
  let cursor = 0

  for (const match of content.matchAll(inlinePattern)) {
    const token = match[0]
    const start = match.index ?? 0
    if (start > cursor) segments.push({ kind: 'text', value: content.slice(cursor, start) })

    if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ kind: 'code', value: token.slice(1, -1) })
    } else {
      const display = token.startsWith('$$') || token.startsWith('\\[')
      const trim = token.startsWith('$$') || token.startsWith('\\[') || token.startsWith('\\(') ? 2 : 1
      segments.push({ kind: 'math', value: token.slice(trim, -trim), display })
    }
    cursor = start + token.length
  }

  if (cursor < content.length) segments.push({ kind: 'text', value: content.slice(cursor) })
  return segments.length ? segments : [{ kind: 'text', value: content }]
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim()
  return /^\|?(\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/.test(trimmed)
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split('|').map((cell) => cell.trim())
}

function splitBlocks(content: string): BlockSegment[] {
  const lines = content.split('\n')
  const blocks: BlockSegment[] = []
  let textBuffer: string[] = []

  const flushText = () => {
    const text = textBuffer.join('\n').trim()
    if (text) blocks.push({ kind: 'paragraph', value: text })
    textBuffer = []
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const fenceMatch = line.trim().match(/^```(\w*)$/)
    if (fenceMatch) {
      flushText()
      const lang = fenceMatch[1] ?? ''
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      i += 1 // skip closing fence
      blocks.push({ kind: 'codeblock', lang, value: codeLines.join('\n') })
      continue
    }

    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flushText()
      const headers = parseTableRow(line)
      i += 2
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseTableRow(lines[i]))
        i += 1
      }
      blocks.push({ kind: 'table', headers, rows })
      continue
    }

    textBuffer.push(line)
    i += 1
  }

  flushText()
  return blocks
}

function renderMath(value: string, display: boolean): string | null {
  try {
    const compatibleLatex = value.replace(/\\sqrtx\b/g, '\\sqrt{x}')
    return katex.renderToString(compatibleLatex, {
      displayMode: display,
      output: 'htmlAndMathml',
      throwOnError: true,
      trust: false,
    })
  } catch {
    return null
  }
}

function renderInline(content: string, keyPrefix: string) {
  return splitInline(content).map((segment, index) => {
    if (segment.kind === 'text') {
      return <span className="math-prose" key={`${keyPrefix}-text-${index}`}>{segment.value}</span>
    }
    if (segment.kind === 'code') {
      return <code className="math-inline-code" key={`${keyPrefix}-code-${index}`}>{segment.value}</code>
    }
    const rendered = renderMath(segment.value, segment.display)
    if (!rendered) {
      return <span className="math-error" role="status" aria-label="Формула недоступна" key={`${keyPrefix}-error-${index}`}>Формула недоступна</span>
    }
    return segment.display
      ? <div className="math-scroll" key={`${keyPrefix}-display-${index}`}><span dangerouslySetInnerHTML={{ __html: rendered }} /></div>
      : <span className="math-inline" key={`${keyPrefix}-inline-${index}`} style={{ display: 'inline-block', maxWidth: '100%', overflowX: segment.value.length > 40 ? 'auto' : 'hidden', overflowY: 'hidden', verticalAlign: 'middle' }} dangerouslySetInnerHTML={{ __html: rendered }} />
  })
}

export function MathContent({ content, className = '' }: { content: string; className?: string }) {
  const hasBlockSyntax = content.includes('```') || (content.includes('\n|') && content.includes('---'))
  if (!hasBlockSyntax) {
    return (
      <div className={`math-content ${className}`.trim()}>
        {renderInline(content, 'root')}
      </div>
    )
  }

  const blocks = splitBlocks(content)
  return (
    <div className={`math-content space-y-3 ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.kind === 'codeblock') {
          return (
            <pre className="math-code-block" key={`code-${index}`}>
              <code>{block.value}</code>
            </pre>
          )
        }
        if (block.kind === 'table') {
          return (
            <div className="math-table-wrap" key={`table-${index}`}>
              <table className="math-table">
                <thead>
                  <tr>
                    {block.headers.map((header, cellIndex) => (
                      <th key={`th-${cellIndex}`}>{renderInline(header, `th-${index}-${cellIndex}`)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={`tr-${rowIndex}`}>
                      {row.map((cell, cellIndex) => (
                        <td key={`td-${cellIndex}`}>{renderInline(cell, `td-${index}-${rowIndex}-${cellIndex}`)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        return (
          <div key={`p-${index}`}>
            {renderInline(block.value, `p-${index}`)}
          </div>
        )
      })}
    </div>
  )
}
