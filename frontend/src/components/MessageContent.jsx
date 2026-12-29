import React, { useState } from 'react'

const CodeBlock = ({ language, code, dark }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      className={`my-2 overflow-hidden rounded-xl border ${
        dark ? 'border-neutral-700/80 bg-neutral-950' : 'border-neutral-300 bg-neutral-900 text-neutral-100'
      }`}
    >
      <div className="flex items-center justify-between border-b border-neutral-800 px-3 py-1.5 text-[11px] text-neutral-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded px-2 py-0.5 text-[11px] text-neutral-300 transition hover:bg-neutral-800 hover:text-white cursor-pointer"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed font-mono text-neutral-100">
        <code>{code}</code>
      </pre>
    </div>
  )
}

const GeneratedImage = ({ src, alt, dark }) => {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="my-2 relative overflow-hidden rounded-xl border border-neutral-700/50 max-w-lg">
      {!loaded && (
        <div
          className={`flex h-64 w-full flex-col items-center justify-center gap-2 animate-pulse ${
            dark ? 'bg-neutral-800/80 text-neutral-400' : 'bg-neutral-200 text-neutral-600'
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-sky-500 animate-ping" />
          <span className="text-xs font-medium">Rendering image...</span>
        </div>
      )}
      <img
        src={src}
        alt={alt || 'Generated image'}
        onLoad={() => setLoaded(true)}
        className={`w-full rounded-xl transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0 absolute inset-0'
        }`}
      />
    </div>
  )
}

const renderInline = (text, dark) => {
  const tokenRegex =
    /(<br\s*\/?>|!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/gi
  const parts = text.split(tokenRegex)

  return parts.map((part, idx) => {
    if (!part) return null

    if (/^<br\s*\/?>$/i.test(part)) {
      return <br key={idx} />
    }

    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
    if (imgMatch) {
      return <GeneratedImage key={idx} src={imgMatch[2]} alt={imgMatch[1]} dark={dark} />
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline underline-offset-2 transition ${
            dark ? 'text-sky-400 hover:text-sky-300' : 'text-sky-600 hover:text-sky-700'
          }`}
        >
          {linkMatch[1]}
        </a>
      )
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className={`rounded px-1.5 py-0.5 font-mono text-[12px] ${
            dark ? 'bg-neutral-800 text-neutral-100' : 'bg-neutral-200 text-neutral-900'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className={`font-semibold ${dark ? 'text-white' : 'text-neutral-950'}`}>
          {part.slice(2, -2)}
        </strong>
      )
    }

    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      )
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

const MessageContent = ({ content, dark }) => {
  if (typeof content !== 'string') return <span>{String(content ?? '')}</span>

  const segments = content.split(/(```[\s\S]*?```)/g)

  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {segments.map((segment, segIdx) => {
        if (!segment) return null

        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3)
          const firstNewline = inner.indexOf('\n')
          const language = firstNewline === -1 ? '' : inner.slice(0, firstNewline).trim()
          const code = firstNewline === -1 ? inner : inner.slice(firstNewline + 1).replace(/\n$/, '')
          return <CodeBlock key={segIdx} language={language} code={code} dark={dark} />
        }

        const lines = segment.split('\n')
        const elements = []
        let listItems = []
        let tableRows = []

        const flushList = (key) => {
          if (listItems.length === 0) return
          elements.push(
            <ul key={`list-${key}`} className="my-1.5 space-y-1.5 pl-4">
              {listItems}
            </ul>
          )
          listItems = []
        }

        const flushTable = (key) => {
          if (tableRows.length === 0) return
          const isSeparatorRow = (cells) =>
            cells.every((c) => /^:?-+:?$/.test(c.trim()))

          const hasHeader =
            tableRows.length > 1 && isSeparatorRow(tableRows[1])
          const headerCells = hasHeader ? tableRows[0] : null
          const bodyRows = hasHeader
            ? tableRows.slice(2)
            : tableRows.filter((r) => !isSeparatorRow(r))

          elements.push(
            <div
              key={`table-${key}`}
              className={`my-3 overflow-x-auto rounded-xl border ${
                dark ? 'border-neutral-700/80' : 'border-neutral-200'
              }`}
            >
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                {headerCells && (
                  <thead
                    className={
                      dark ? 'bg-neutral-800/80 text-neutral-100' : 'bg-neutral-200/70 text-neutral-900'
                    }
                  >
                    <tr>
                      {headerCells.map((cell, cIdx) => (
                        <th
                          key={cIdx}
                          className={`border-b px-3 py-2 font-semibold ${
                            dark ? 'border-neutral-700/80' : 'border-neutral-300'
                          }`}
                        >
                          {renderInline(cell.trim(), dark)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {bodyRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={
                        rIdx % 2 === 1
                          ? dark
                            ? 'bg-neutral-800/30'
                            : 'bg-neutral-50'
                          : ''
                      }
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`border-b px-3 py-2 align-top last:border-b-0 ${
                            dark ? 'border-neutral-800 text-neutral-200' : 'border-neutral-200 text-neutral-800'
                          }`}
                        >
                          {renderInline(cell.trim(), dark)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
          tableRows = []
        }

        lines.forEach((line, lineIdx) => {
          const key = `${segIdx}-${lineIdx}`
          const trimmed = line.trim()

          if (!trimmed) {
            flushList(key)
            flushTable(key)
            return
          }

          if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
            flushList(key)
            const cells = trimmed.slice(1, -1).split('|')
            tableRows.push(cells)
            return
          }

          flushTable(key)

          const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/)
          if (headingMatch) {
            flushList(key)
            const level = headingMatch[1].length
            const cls =
              level === 1
                ? 'text-base font-semibold mt-3 mb-1'
                : level === 2
                  ? 'text-[15px] font-semibold mt-2.5 mb-1'
                  : 'text-sm font-semibold mt-2 mb-0.5'
            elements.push(
              <div key={key} className={`${cls} ${dark ? 'text-white' : 'text-neutral-950'}`}>
                {renderInline(headingMatch[2], dark)}
              </div>
            )
            return
          }

          const bulletMatch = line.match(/^(\s*)[-*]\s+(.*)$/)
          if (bulletMatch) {
            const indent = Math.min(Math.floor(bulletMatch[1].length / 2), 3)
            listItems.push(
              <li
                key={key}
                style={{ marginLeft: `${indent * 16}px` }}
                className="list-disc marker:text-neutral-500"
              >
                {renderInline(bulletMatch[2], dark)}
              </li>
            )
            return
          }

          const numMatch = line.match(/^(\s*)\d+\.\s+(.*)$/)
          if (numMatch) {
            flushList(key)
            elements.push(
              <div key={key} className="pl-2">
                {renderInline(trimmed, dark)}
              </div>
            )
            return
          }

          flushList(key)
          elements.push(
            <p key={key} className={dark ? 'text-neutral-200' : 'text-neutral-800'}>
              {renderInline(trimmed, dark)}
            </p>
          )
        })

        flushList(`${segIdx}-end`)
        flushTable(`${segIdx}-end`)
        return <React.Fragment key={segIdx}>{elements}</React.Fragment>
      })}
    </div>
  )
}

export default MessageContent
