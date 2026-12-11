import { useState } from 'react'
import chatbotData from '@/data/chatbot.json'

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    text: string
}

function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
}

function getReply(question: string): string {
    const normalizedQuestion = ` ${normalize(question)} `

    const eventRule = chatbotData.find(rule => rule.id === 'chat-8')

    if (
        eventRule?.keywords.some(keyword =>
            normalizedQuestion.includes(` ${normalize(keyword)} `),
        )
    ) {
        return eventRule.answer
    }

    const matchingRule = chatbotData.find(rule =>
        rule.keywords.some(keyword =>
            normalizedQuestion.includes(` ${normalize(keyword)} `),
        ),
    )

    return matchingRule?.answer ??
        'I can help with popular dishes, vegetarian and gluten-free options, desserts, pickup, delivery, and reservations. Try asking about one of those!'
}

export default function useChatbot() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            text: "Hi! I'm Thyme, your menu assistant. Ask me about our dishes, ordering, or reservations.",
        },
    ])

    function sendMessage(text: string): boolean {
        const question = text.trim()

        if (!question || question.length > 500) {
            return false
        }

        const reply = getReply(question)

        setMessages(previous => [
            ...previous,
            {
                id: crypto.randomUUID(),
                role: 'user',
                text: question,
            },
            {
                id: crypto.randomUUID(),
                role: 'assistant',
                text: reply,
            },
        ])

        return true
    }

    return {
        messages,
        sendMessage,
    }
}
