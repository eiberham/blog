"use client"

import { useState, type FormEvent } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, isTextUIPart } from 'ai'
import Link from 'next/link'
import { ArrowUp, Sparkles } from 'lucide-react'

const transport = new DefaultChatTransport({ api: '/api/chat' })

function renderAnswer(text: string) {
  const segments = text.split(/(\[[^\]]+\]\(\/[^)]+\))/g)

  return segments.map((segment, index) => {
    const match = segment.match(/^\[([^\]]+)\]\((\/[^)]+)\)$/)
    if (!match) return <span key={index}>{segment}</span>

    return (
      <Link key={index} href={match[2]} className="underline underline-offset-4 hover:text-foreground">
        {match[1]}
      </Link>
    )
  })
}

export default function Chat() {
  const [input, setInput] = useState('')
  const { messages, sendMessage, status, error } = useChat({ transport })
  const isBusy = status === 'submitted' || status === 'streaming'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = input.trim()
    if (!question || isBusy) return

    void sendMessage({ text: question })
    setInput('')
  }

  return (
    <section aria-labelledby="article-chat-title" className="mb-10">
      <h1 id="article-chat-title" className="mb-4 text-2xl font-semibold tracking-tight">
        Chat with my articles
      </h1>
      <form onSubmit={handleSubmit} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-ring">
        <Sparkles aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <label htmlFor="article-question" className="sr-only">Ask a question about the articles</label>
        <input
          id="article-question"
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="Ask me anything about my writing..."
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          maxLength={1000}
          disabled={isBusy}
        />
        <button
          type="submit"
          disabled={!input.trim() || isBusy}
          aria-label="Send question"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <ArrowUp aria-hidden="true" className="size-4" />
        </button>
      </form>

      {(messages.length > 0 || isBusy || error) && (
        <div aria-live="polite" className="mt-5 space-y-5 text-sm leading-7">
          {messages.map(message => {
            const text = message.parts.filter(isTextUIPart).map(part => part.text).join('')
            if (!text) return null

            return (
              <div key={message.id} className={message.role === 'user' ? 'text-muted-foreground' : 'text-foreground'}>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {message.role === 'user' ? 'You asked' : 'From the articles'}
                </p>
                <p className="whitespace-pre-wrap">{message.role === 'assistant' ? renderAnswer(text) : text}</p>
              </div>
            )
          })}
          {isBusy && <p className="animate-pulse text-muted-foreground">Searching the articles…</p>}
          {error && <p role="alert" className="text-destructive">I couldn’t get an answer right now. Please try again.</p>}
        </div>
      )}
    </section>
  )
}
