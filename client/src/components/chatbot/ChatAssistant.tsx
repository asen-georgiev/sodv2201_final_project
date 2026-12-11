import { useEffect, useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
import useChatbot from '@/hooks/useChatbot'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'

const suggestedQuestions = [
    "Today's special",
    'Vegetarian meals',
    'Best dessert',
]

export default function ChatAssistant() {
    const [isOpen, setIsOpen] = useState(false)
    const [question, setQuestion] = useState('')
    const { messages, sendMessage } = useChatbot()

    const conversationRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const conversation = conversationRef.current

        if (conversation) {
            conversation.scrollTop = conversation.scrollHeight
        }
    }, [messages, isOpen])

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        if (sendMessage(question)) {
            setQuestion('')
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger
                render={
                    <Button
                        type="button"
                        className="fixed bottom-5 right-5 z-40 h-auto gap-2 rounded-full bg-emerald-900 px-5 py-3 text-white shadow-lg hover:bg-emerald-950"
                    />
                }
            >
                <MessageCircle className="size-5" />
                Ask Thyme
            </DialogTrigger>

            <DialogContent
                showCloseButton={false}
                className="bottom-5! left-auto! right-5! top-auto! flex max-h-[85dvh] w-[calc(100%-2.5rem)] max-w-sm translate-x-0! translate-y-0! flex-col gap-0 overflow-hidden rounded-2xl p-0"
            >
                <div className="flex items-center justify-between gap-4 bg-emerald-900 px-5 py-4 text-white">
                    <div>
                        <DialogTitle className="text-lg font-bold">
                            Ask Thyme
                        </DialogTitle>

                        <DialogDescription className="mt-1 text-xs text-emerald-100">
                            Your friendly menu assistant
                        </DialogDescription>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Close assistant"
                        onClick={() => setIsOpen(false)}
                        className="shrink-0 text-white hover:bg-white/10 hover:text-white"
                    >
                        <X className="size-5" />
                    </Button>
                </div>

                <div
                    ref={conversationRef}
                    role="log"
                    aria-label="Conversation with Thyme"
                    aria-live="polite"
                    aria-relevant="additions"
                    tabIndex={0}
                    className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-stone-50 p-5"
                >
                    {messages.map(message => (
                        <div
                            key={message.id}
                            className={`flex ${
                                message.role === 'user'
                                    ? 'justify-end'
                                    : 'justify-start'
                            }`}
                        >
                            <div
                                className={`max-w-[90%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere] ${
                                    message.role === 'user'
                                        ? 'bg-emerald-900 text-white'
                                        : 'border border-stone-200 bg-white text-stone-800'
                                }`}
                            >
                                <span className="sr-only">
                                    {message.role === 'user' ? 'You: ' : 'Thyme: '}
                                </span>

                                {message.text}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="shrink-0 border-t border-stone-200 bg-white p-4">
                    <div className="mb-4 flex flex-wrap gap-2">
                        {suggestedQuestions.map(suggestion => (
                            <Button
                                key={suggestion}
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    sendMessage(suggestion)
                                }}
                                className="h-auto rounded-full px-3 py-2 text-xs text-emerald-800"
                            >
                                {suggestion}
                            </Button>
                        ))}
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-2"
                    >
                        <Input
                            aria-label="Ask Thyme a question"
                            placeholder="Ask about our menu…"
                            value={question}
                            onChange={event => setQuestion(event.target.value)}
                            maxLength={500}
                            autoComplete="off"
                            className="h-11 min-w-0 flex-1"
                            required
                        />

                        <Button
                            type="submit"
                            size="icon"
                            disabled={!question.trim()}
                            aria-label="Send question"
                            className="size-11 shrink-0 bg-emerald-900 text-white hover:bg-emerald-950"
                        >
                            <Send className="size-4" />
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}
