'use client'

import React, { useState, useRef, useMemo } from 'react'
import { safeUrl } from '@/lib/security/sanitize'
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  ListTodo,
  Link,
  Image,
  Table,
  Eye,
  Edit3,
  Columns,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Clock,
  FileText,
  HelpCircle,
  Code2,
  Minus
} from 'lucide-react'

interface MarkdownEditorProps {
  initialValue?: string
  onChange?: (value: string) => void
  placeholder?: string
}

const defaultMarkdown = `# Welcome to the Live Markdown & Rich Text Editor ✨

This is a modern **WYSIWYG live renderer** and **Markdown editor** built with React & TypeScript.

## Key Features
- 🚀 **Live Dual-View**: Real-time rendering alongside writing.
- 🎨 **Rich Formatting Toolbar**: Quick formatting for bold, italics, headings, lists, tables & code.
- 📊 **Real-time Analytics**: Word count, character count, and estimated reading time.
- ⌨️ **Smart Keyboard Shortcuts**: Use \`Ctrl+B\` for bold, \`Ctrl+I\` for italics.

---

### Code Formatting
\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}! Welcome to Next.js.\`;
}
\`\`\`

### Sample Table
| Feature | Status | Priority |
| :--- | :---: | ---: |
| Dual Preview | ✅ Completed | High |
| Custom Toolbar | ✅ Completed | High |
| Export & Copy | ✅ Completed | Medium |

> "Simplicity is prerequisite for reliability." — *Edsger W. Dijkstra*

#### Task Checklist
- [x] Create custom component
- [x] Add formatting toolbar
- [ ] Add export capabilities
`

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  initialValue = defaultMarkdown,
  onChange,
  placeholder = 'Start writing markdown here...'
}) => {
  const [content, setContent] = useState<string>(initialValue)
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split')
  const [copied, setCopied] = useState<boolean>(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Handle content change
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setContent(val)
    if (onChange) onChange(val)
  }

  // Formatting helper to wrap or prefix selected text in textarea
  const insertFormatting = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.substring(start, end) || defaultText

    const replacement = `${prefix}${selectedText}${suffix}`
    const newContent = content.substring(0, start) + replacement + content.substring(end)

    setContent(newContent)
    if (onChange) onChange(newContent)

    // Reset focus and selection
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length
      )
    }, 0)
  }

  // Prefix line for headers, blockquotes, lists
  const insertLinePrefix = (prefix: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd

    const before = content.substring(0, start)
    const after = content.substring(end)
    const selected = content.substring(start, end)

    // Find the beginning of the line
    const lastNewline = before.lastIndexOf('\n')
    const lineStart = lastNewline === -1 ? 0 : lastNewline + 1

    const textBeforeLine = content.substring(0, lineStart)
    const textFromLineStart = content.substring(lineStart, start) + selected

    const newContent = `${textBeforeLine}${prefix}${textFromLineStart}${after}`
    setContent(newContent)
    if (onChange) onChange(newContent)

    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + prefix.length, end + prefix.length)
    }, 0)
  }

  // Handle Keyboard Shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault()
        insertFormatting('**', '**', 'bold text')
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault()
        insertFormatting('*', '*', 'italic text')
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault()
        insertFormatting('[', '](https://example.com)', 'link text')
      }
    }
  }

  // Copy Markdown to Clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Statistics
  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0
    const chars = content.length
    const lines = content.split('\n').length
    const readingTime = Math.ceil(words / 200) // Avg 200 words/min
    return { words, chars, lines, readingTime }
  }, [content])

  // Custom Light Markdown Parser to Rendered React Elements
  const renderedPreview = useMemo(() => {
    if (!content.trim()) {
      return <p className="text-slate-500 italic">Nothing to preview yet...</p>
    }

    const lines = content.split('\n')
    const elements: React.ReactNode[] = []
    let inCodeBlock = false
    let codeBlockBuffer: string[] = []
    let codeBlockLang = ''
    let inTable = false
    let tableRows: string[][] = []

    const parseInline = (text: string): React.ReactNode => {
      // Inline Code
      let parts: (string | React.ReactNode)[] = [text]

      // Regex replacements for inline elements
      // Code
      const codeRegex = /`([^`]+)`/g
      // Bold
      const boldRegex = /\*\*([^*]+)\*\*/g
      // Italic
      const italicRegex = /\*([^*]+)\*/g
      // Strikethrough
      const strikeRegex = /~~([^~]+)~~/g
      // Link
      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
      // Image
      const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g

      // Parse Images
      let newParts: (string | React.ReactNode)[] = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        imgRegex.lastIndex = 0
        while ((match = imgRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <img
              key={`img-${match.index}`}
              src={safeUrl(match[2] ?? '', { allowDataImages: true })}
              alt={match[1]}
              className="max-w-full rounded-lg shadow-md my-2 border border-slate-700 inline-block"
            />
          )
          lastIdx = imgRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })
      parts = newParts

      // Parse Links
      newParts = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        linkRegex.lastIndex = 0
        while ((match = linkRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <a
              key={`link-${match.index}`}
              href={safeUrl(match[2] ?? '')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline font-medium transition-colors"
            >
              {match[1]}
            </a>
          )
          lastIdx = linkRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })
      parts = newParts

      // Parse Inline Code
      newParts = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        codeRegex.lastIndex = 0
        while ((match = codeRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <code
              key={`code-${match.index}`}
              className="bg-slate-800 text-cyan-300 px-1.5 py-0.5 rounded text-sm font-mono border border-slate-700/60"
            >
              {match[1]}
            </code>
          )
          lastIdx = codeRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })
      parts = newParts

      // Parse Bold
      newParts = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        boldRegex.lastIndex = 0
        while ((match = boldRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <strong key={`bold-${match.index}`} className="font-bold text-slate-100">
              {match[1]}
            </strong>
          )
          lastIdx = boldRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })
      parts = newParts

      // Parse Italic
      newParts = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        italicRegex.lastIndex = 0
        while ((match = italicRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <em key={`italic-${match.index}`} className="italic text-slate-200">
              {match[1]}
            </em>
          )
          lastIdx = italicRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })
      parts = newParts

      // Parse Strikethrough
      newParts = []
      parts.forEach((part) => {
        if (typeof part !== 'string') {
          newParts.push(part)
          return
        }
        let lastIdx = 0
        let match: RegExpExecArray | null
        strikeRegex.lastIndex = 0
        while ((match = strikeRegex.exec(part)) !== null) {
          if (match.index > lastIdx) {
            newParts.push(part.substring(lastIdx, match.index))
          }
          newParts.push(
            <del key={`strike-${match.index}`} className="line-through text-slate-400">
              {match[1]}
            </del>
          )
          lastIdx = strikeRegex.lastIndex
        }
        if (lastIdx < part.length) {
          newParts.push(part.substring(lastIdx))
        }
      })

      return <>{newParts}</>
    }

    const flushTable = (keyIndex: number) => {
      if (tableRows.length === 0) return null

      // Filter out syntax divider row like |:---|---:|
      const validRows = tableRows.filter(
        (row) => !row.every((cell) => cell.trim().match(/^[:\-]+$/))
      )

      if (validRows.length === 0) {
        tableRows = []
        return null
      }

      const headerRow = validRows[0] ?? []
      const bodyRows = validRows.slice(1)

      tableRows = []
      return (
        <div key={`table-wrapper-${keyIndex}`} className="overflow-x-auto my-4 rounded-lg border border-slate-700 shadow-md">
          <table className="w-full text-start text-sm text-slate-300">
            <thead className="bg-slate-800/90 text-slate-200 uppercase text-xs border-b border-slate-700 font-semibold">
              <tr>
                {headerRow.map((cell, idx) => (
                  <th key={`th-${idx}`} className="px-4 py-2.5">
                    {parseInline(cell.trim())}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {bodyRows.map((row, rIdx) => (
                <tr key={`tr-${rIdx}`} className="hover:bg-slate-800/40 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={`td-${cIdx}`} className="px-4 py-2 text-slate-300">
                      {parseInline(cell.trim())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }

    lines.forEach((line, index) => {
      // Code block toggles
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // Flush code block
          elements.push(
            <div key={`codeblock-${index}`} className="relative my-4 group">
              <div className="flex items-center justify-between bg-slate-900 px-4 py-1.5 rounded-t-lg text-xs font-mono text-slate-400 border-t border-x border-slate-700">
                <span>{codeBlockLang || 'code'}</span>
                <span className="text-[10px] text-slate-500">Syntax Highlight</span>
              </div>
              <pre className="bg-slate-950 p-4 rounded-b-lg overflow-x-auto text-sm font-mono text-cyan-300 border border-slate-700 leading-relaxed">
                <code>{codeBlockBuffer.join('\n')}</code>
              </pre>
            </div>
          )
          codeBlockBuffer = []
          codeBlockLang = ''
          inCodeBlock = false
        } else {
          inCodeBlock = true
          codeBlockLang = line.trim().replace('```', '').trim()
        }
        return
      }

      if (inCodeBlock) {
        codeBlockBuffer.push(line)
        return
      }

      // Check Table rows
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        inTable = true
        const cells = line
          .trim()
          .slice(1, -1)
          .split('|')
        tableRows.push(cells)
        return
      } else if (inTable) {
        inTable = false
        const tbl = flushTable(index)
        if (tbl) elements.push(tbl)
      }

      // Horizontal Rule
      if (line.trim() === '---' || line.trim() === '***' || line.trim() === '___') {
        elements.push(<hr key={`hr-${index}`} className="my-6 border-slate-700" />)
        return
      }

      // Headings
      if (line.startsWith('# ')) {
        elements.push(
          <h1 key={`h1-${index}`} className="text-3xl font-extrabold text-slate-100 mt-6 mb-3 tracking-tight border-b border-slate-700/60 pb-2">
            {parseInline(line.slice(2))}
          </h1>
        )
        return
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${index}`} className="text-2xl font-bold text-slate-100 mt-5 mb-2.5 tracking-tight">
            {parseInline(line.slice(3))}
          </h2>
        )
        return
      }
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${index}`} className="text-xl font-semibold text-slate-200 mt-4 mb-2">
            {parseInline(line.slice(4))}
          </h3>
        )
        return
      }
      if (line.startsWith('#### ')) {
        elements.push(
          <h4 key={`h4-${index}`} className="text-lg font-semibold text-slate-300 mt-3 mb-1.5">
            {parseInline(line.slice(5))}
          </h4>
        )
        return
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        elements.push(
          <blockquote key={`bq-${index}`} className="border-s-4 border-cyan-500 bg-slate-800/50 ps-4 py-2 my-3 italic text-slate-300 rounded-e-md">
            {parseInline(line.slice(2))}
          </blockquote>
        )
        return
      }

      // Task List items
      if (line.trim().startsWith('- [ ] ') || line.trim().startsWith('- [x] ')) {
        const checked = line.trim().startsWith('- [x] ')
        const text = line.trim().slice(6)
        elements.push(
          <div key={`task-${index}`} className="flex items-center space-x-2 my-1.5 text-slate-300">
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="w-4 h-4 rounded text-cyan-500 bg-slate-800 border-slate-700 focus:ring-0 cursor-default"
            />
            <span className={checked ? 'line-through text-slate-500' : ''}>
              {parseInline(text)}
            </span>
          </div>
        )
        return
      }

      // Unordered Lists
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        elements.push(
          <li key={`ul-${index}`} className="ms-5 list-disc text-slate-300 my-1">
            {parseInline(line.trim().slice(2))}
          </li>
        )
        return
      }

      // Ordered Lists
      const olMatch = line.trim().match(/^(\d+)\.\s+(.*)/)
      if (olMatch) {
        elements.push(
          <li key={`ol-${index}`} className="ms-5 list-decimal text-slate-300 my-1">
            {parseInline(olMatch[2] ?? '')}
          </li>
        )
        return
      }

      // Empty Lines
      if (!line.trim()) {
        elements.push(<div key={`empty-${index}`} className="h-3" />)
        return
      }

      // Paragraphs
      elements.push(
        <p key={`p-${index}`} className="text-slate-300 leading-relaxed my-1.5">
          {parseInline(line)}
        </p>
      )
    })

    // If still in table at end of document
    if (inTable) {
      const tbl = flushTable(lines.length)
      if (tbl) elements.push(tbl)
    }

    return elements
  }, [content])

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-sm">
      {/* Header Toolbar */}
      <div className="bg-slate-950/80 p-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        {/* Formatting Buttons */}
        <div className="flex items-center flex-wrap gap-1">
          {/* Headings */}
          <button
            onClick={() => insertLinePrefix('# ')}
            title="Heading 1"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertLinePrefix('## ')}
            title="Heading 2"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertLinePrefix('### ')}
            title="Heading 3"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Inline Text Styles */}
          <button
            onClick={() => insertFormatting('**', '**', 'bold text')}
            title="Bold (Ctrl+B)"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('*', '*', 'italic text')}
            title="Italic (Ctrl+I)"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('~~', '~~', 'strikethrough text')}
            title="Strikethrough"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Strikethrough className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('`', '`', 'code')}
            title="Inline Code"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Code className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Blocks */}
          <button
            onClick={() => insertLinePrefix('> ')}
            title="Blockquote"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('```typescript\n', '\n```', '// code here')}
            title="Code Block"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Code2 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Lists */}
          <button
            onClick={() => insertLinePrefix('- ')}
            title="Bullet List"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertLinePrefix('1. ')}
            title="Numbered List"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertLinePrefix('- [ ] ')}
            title="Task Checklist"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <ListTodo className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1" />

          {/* Links, Media & Tables */}
          <button
            onClick={() => insertFormatting('[', '](https://example.com)', 'link text')}
            title="Insert Link"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Link className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('![', '](https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600)', 'Image description')}
            title="Insert Image"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Image className="w-4 h-4" />
          </button>
          <button
            onClick={() =>
              insertFormatting(
                '\n| Header 1 | Header 2 |\n| :--- | :--- |\n| Cell 1 | Cell 2 |\n',
                '',
                ''
              )
            }
            title="Insert Table"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Table className="w-4 h-4" />
          </button>
          <button
            onClick={() => insertFormatting('\n---\n', '', '')}
            title="Horizontal Divider"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* View Mode & Actions */}
        <div className="flex items-center space-x-2">
          {/* View Mode Toggles */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-1 flex items-center space-x-1 text-xs">
            <button
              onClick={() => setViewMode('edit')}
              className={`px-2.5 py-1 rounded-md flex items-center space-x-1 transition-all ${
                viewMode === 'edit'
                  ? 'bg-cyan-600 text-white font-medium shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Write</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`px-2.5 py-1 rounded-md flex items-center space-x-1 transition-all ${
                viewMode === 'split'
                  ? 'bg-cyan-600 text-white font-medium shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Split</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-2.5 py-1 rounded-md flex items-center space-x-1 transition-all ${
                viewMode === 'preview'
                  ? 'bg-cyan-600 text-white font-medium shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Copy Button */}
          <button
            onClick={copyToClipboard}
            className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-all flex items-center space-x-1 text-xs"
            title="Copy Markdown"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 hidden sm:inline">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Body (Split / Edit / Preview Views) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 min-h-[450px]">
        {/* Editor Area */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div
            className={`flex flex-col ${
              viewMode === 'edit' ? 'md:col-span-2' : 'md:col-span-1'
            }`}
          >
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full h-full p-4 bg-slate-900/60 text-slate-200 font-mono text-sm leading-relaxed border-0 focus:ring-0 focus:outline-none resize-none placeholder-slate-600"
            />
          </div>
        )}

        {/* Live Preview Area */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            className={`p-6 bg-slate-950/40 overflow-y-auto ${
              viewMode === 'preview' ? 'md:col-span-2' : 'md:col-span-1'
            }`}
          >
            {renderedPreview}
          </div>
        )}
      </div>

      {/* Footer Stats & Info Bar */}
      <div className="bg-slate-950/90 px-4 py-2 border-t border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              <strong className="text-slate-200">{stats.words}</strong> words
            </span>
          </span>
          <span className="flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>
              <strong className="text-slate-200">{stats.chars}</strong> chars
            </span>
          </span>
          <span className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              <strong className="text-slate-200">{stats.readingTime}</strong> min read
            </span>
          </span>
        </div>

        <div className="flex items-center space-x-2 text-[11px] text-slate-500">
          <HelpCircle className="w-3 h-3" />
          <span>Supports GFM (GitHub Flavored Markdown)</span>
        </div>
      </div>
    </div>
  )
}

export default MarkdownEditor
