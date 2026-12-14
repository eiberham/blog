import { convertToModelMessages, streamText, type UIMessage } from 'ai'
import { getAllPosts, getPostBySlug } from '@/lib/posts'

function getText(message: UIMessage) {
  return message.parts
    .filter(part => part.type === 'text')
    .map(part => part.text)
    .join(' ')
}

function scorePost(query: string, title: string, body: string) {
  const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? [])]
  const searchable = `${title} ${body}`.toLowerCase()

  return terms.reduce((score, term) => {
    const occurrences = searchable.split(term).length - 1
    const titleOccurrences = title.toLowerCase().split(term).length - 1
    return score + Math.min(occurrences, 8) + titleOccurrences * 5
  }, 0)
}

export async function POST(req: Request) {
  const body: unknown = await req.json()
  if (!body || typeof body !== 'object' || !('messages' in body) || !Array.isArray(body.messages)) {
    return Response.json({ error: 'Invalid chat messages.' }, { status: 400 })
  }

  const messages = body.messages as UIMessage[]
  const latestUserMessage = [...messages].reverse().find(message => message.role === 'user')
  const query = latestUserMessage ? getText(latestUserMessage).slice(0, 1000) : ''
  if (!query.trim()) return Response.json({ error: 'Enter a question about the articles.' }, { status: 400 })

  const relevantPosts = getAllPosts()
    .map(post => {
      const article = getPostBySlug(post.slug)
      if (!article) return null

      const title = String(post.title)
      return {
        slug: post.slug,
        title,
        body: article.content,
        score: scorePost(query, title, article.content),
      }
    })
    .filter((post): post is NonNullable<typeof post> => post !== null && post.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  const articleContext = relevantPosts.map(post =>
    `Title: ${post.title}\nURL: /${post.slug}\nContent:\n${post.body.slice(0, 7000)}`
  ).join('\n\n---\n\n')

  const result = streamText({
    model: 'anthropic/claude-sonnet-4.5',
    system: `You answer questions using only the supplied published blog articles. If they do not contain enough information, say so plainly and do not make up an answer. Keep the response concise and conversational. Cite supporting articles inline using Markdown links in exactly this format: [Article title](/article-slug). Only cite URLs included in the supplied context. If no articles are relevant, say that you could not find an answer in the published articles.\n\nRelevant published articles:\n${articleContext || '(No matching articles found.)'}`,
    messages: await convertToModelMessages(messages),
  })

  return result.toUIMessageStreamResponse()
}
