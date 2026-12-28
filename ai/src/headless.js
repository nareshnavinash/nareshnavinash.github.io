import { chunkResume } from './corpus/resumeChunker.js'
import { createLexicalSearch } from './search/lexicalSearch.js'
import { resolveIntent } from './search/intentMatcher.js'
import { initTopicGuard, isOffTopic, getOffTopicResponse, GREETING_RESPONSE } from './search/topicGuard.js'
import { queryRAG, findPrepared, getRemaining, getMax } from './rag/ragPipeline.js'

/**
 * The chat pipeline without its DOM: question in, answer text and sources out.
 * Same steps as ui/chatAdapter.js, minus section navigation (a page without
 * those sections has nowhere to scroll to), and a prepared answer is used
 * before the topic guard so prepared questions always resolve.
 *
 * ask(question) resolves to
 *   { kind, text, sources, model, cached, error, intent, remaining, max }
 * kind: 'answer' | 'meta' | 'greeting' | 'offtopic' | 'fallback'
 * error (fallback only): 'DAILY_LIMIT' | 'RATE_LIMITED' | 'NO_API_KEY' | other
 */
export function createAsk({ resumeData }) {
    const chunks = chunkResume(resumeData)
    const search = createLexicalSearch(chunks)
    initTopicGuard(chunks)

    const reply = (kind, text, extra) => ({
        kind,
        text,
        sources: [],
        model: null,
        cached: false,
        error: null,
        intent: null,
        ...extra,
        remaining: getRemaining(),
        max: getMax()
    })

    return async function ask(question) {
        const q = String(question ?? '').trim()
        if (!q) return null

        const resolution = resolveIntent(q, search)
        const intent = resolution?.intent?.id || null
        if (resolution?.intent?.type === 'meta') return reply('meta', resolution.intent.response, { intent })

        if (!(await findPrepared(q))) {
            const topic = isOffTopic(q, search)
            if (topic.greeting) return reply('greeting', GREETING_RESPONSE, { intent })
            if (topic.offTopic) return reply('offtopic', getOffTopicResponse(), { intent })
        }

        const result = await queryRAG(q, search, chunks)
        return reply(result.type === 'answer' ? 'answer' : 'fallback', result.text, {
            sources: result.sources || [],
            model: result.model || null,
            cached: !!result.cached,
            error: result.error || null,
            intent
        })
    }
}
