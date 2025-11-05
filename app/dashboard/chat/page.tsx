'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Send, Bot, User, FileText, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import ReactMarkdown from 'react-markdown';  // NEW: Markdown support
import remarkGfm from 'remark-gfm';  // NEW: GitHub Flavored Markdown
import rehypeHighlight from 'rehype-highlight';  // NEW: Code highlighting

interface Message {
    role: 'user' | 'bot';
    content: string;
    context?: any[];
    relevance_score?: number;
}

interface Chatbot {
    bot_id: string;
    name: string;
}

export default function ChatPage() {
    const searchParams = useSearchParams();
    const selectedBotId = searchParams.get('bot');

    const [bots, setBots] = useState<Chatbot[]>([]);
    const [currentBot, setCurrentBot] = useState<string>('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [showContext, setShowContext] = useState(false);
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);  // NEW: Suggested questions
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);  // NEW

    useEffect(() => {
        fetchBots();
    }, []);

    useEffect(() => {
        if (selectedBotId) {
            setCurrentBot(selectedBotId);
        }
    }, [selectedBotId]);

    useEffect(() => {
        if (currentBot && messages.length === 0) {
            fetchSuggestedQuestions();
        }
    }, [currentBot]);  // NEW: Fetch suggestions when bot changes

    const fetchBots = async () => {
        try {
            const response = await api.get('/api/chatbots/');
            setBots(response.data);
            if (response.data.length > 0 && !currentBot && !selectedBotId) {
                setCurrentBot(response.data[0].bot_id);
            }
        } catch (error) {
            console.error('Failed to fetch bots:', error);
        }
    };

    const fetchSuggestedQuestions = async () => {
        if (!currentBot) return;
        setLoadingSuggestions(true);
        try {
            const response = await api.get(`/api/chat/suggestions/${currentBot}?count=3`);
            setSuggestedQuestions(response.data);
        } catch (error) {
            console.error('Failed to fetch suggestions:', error);
            setSuggestedQuestions([]);
        } finally {
            setLoadingSuggestions(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || !currentBot) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages([...messages, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await api.post('/api/chat/', {
                bot_id: currentBot,
                message: input,
            });

            const botMessage: Message = {
                role: 'bot',
                content: response.data.bot_response,
                context: response.data.context_used,
                relevance_score: response.data.relevance_score,
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error: any) {
            const errorMessage: Message = {
                role: 'bot',
                content: error.response?.data?.detail || 'Failed to get response',
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const currentBotName = bots.find(b => b.bot_id === currentBot)?.name || 'Select Bot';

    return (
        <div className="h-[calc(100vh-12rem)] flex flex-col lg:flex-row gap-4 lg:gap-6">
            {/* Sidebar */}
            <div className="w-full lg:w-64 flex-shrink-0 space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Select Chatbot</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {bots.map((bot) => (
                            <button
                                key={bot.bot_id}
                                onClick={() => {
                                    setCurrentBot(bot.bot_id);
                                    setMessages([]);
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${currentBot === bot.bot_id
                                    ? 'bg-primary text-primary-foreground'
                                    : 'hover:bg-muted'
                                    }`}
                            >
                                {bot.name}
                            </button>
                        ))}
                        {bots.length === 0 && (
                            <p className="text-sm text-muted-foreground">No bots available</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Options</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={showContext}
                                onChange={(e) => setShowContext(e.target.checked)}
                                className="rounded"
                            />
                            <span className="text-sm">Show Context</span>
                        </label>
                    </CardContent>
                </Card>
            </div>

            {/* Chat Area */}
            <Card className="flex-1 flex flex-col min-h-0">
                <CardHeader className="border-b">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Bot className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>{currentBotName}</CardTitle>
                            <p className="text-xs text-muted-foreground">Chat Playground</p>
                        </div>
                    </div>
                </CardHeader>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                            <div>
                                <Bot className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                <p className="mb-4">Start a conversation with your chatbot</p>

                                {/* Suggested Questions */}
                                {currentBot && suggestedQuestions.length > 0 && (
                                    <div className="mt-6 space-y-2">
                                        <div className="flex items-center gap-2 text-sm font-medium mb-3">
                                            <Sparkles className="w-4 h-4 text-primary" />
                                            <span>Suggested Questions</span>
                                        </div>
                                        {suggestedQuestions.map((question, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setInput(question)}
                                                className="block w-full text-left px-4 py-3 bg-muted hover:bg-muted/70 rounded-lg transition-colors text-sm"
                                            >
                                                {question}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {loadingSuggestions && (
                                    <div className="mt-6 text-sm text-muted-foreground">
                                        Generating suggestions...
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'bot' && (
                                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                        <Bot className="w-5 h-5 text-primary" />
                                    </div>
                                )}
                                <div className={`max-w-[70%] ${msg.role === 'user' ? 'order-first' : ''}`}>
                                    <div className={`px-4 py-3 rounded-lg ${msg.role === 'user'
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted'
                                        }`}>
                                        {msg.role === 'bot' ? (
                                            <div className="prose prose-sm dark:prose-invert max-w-none">
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm]}
                                                    rehypePlugins={[rehypeHighlight]}
                                                    components={{
                                                        p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                                                        ul: ({ node, ...props }) => <ul className="list-disc ml-4 mb-2" {...props} />,
                                                        ol: ({ node, ...props }) => <ol className="list-decimal ml-4 mb-2" {...props} />,
                                                        li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                                                        code: ({ node, inline, ...props }: any) =>
                                                            inline ? <code className="bg-background/50 px-1 py-0.5 rounded text-xs" {...props} />
                                                                : <code className="block bg-background/50 p-2 rounded my-2 text-xs" {...props} />,
                                                        h1: ({ node, ...props }) => <h1 className="text-lg font-bold mb-2" {...props} />,
                                                        h2: ({ node, ...props }) => <h2 className="text-base font-bold mb-2" {...props} />,
                                                        h3: ({ node, ...props }) => <h3 className="text-sm font-bold mb-2" {...props} />,
                                                        strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
                                                    }}
                                                >
                                                    {msg.content}
                                                </ReactMarkdown>
                                            </div>
                                        ) : (
                                            <div>{msg.content}</div>
                                        )}
                                    </div>
                                    {showContext && msg.context && msg.context.length > 0 && (
                                        <div className="mt-2 p-2 bg-muted/50 rounded text-xs">
                                            <div className="flex items-center gap-1 font-medium mb-1">
                                                <FileText className="w-3 h-3" />
                                                Context ({msg.context.length} chunks)
                                            </div>
                                            {msg.relevance_score && (
                                                <p className="text-muted-foreground">Relevance: {(msg.relevance_score * 100).toFixed(1)}%</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                {msg.role === 'user' && (
                                    <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                        <User className="w-5 h-5 text-secondary" />
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                    {loading && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                <Bot className="w-5 h-5 text-primary" />
                            </div>
                            <div className="bg-muted px-4 py-2 rounded-lg">
                                <div className="flex gap-1">
                                    <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                    <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                    <span className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <div className="border-t p-3 sm:p-4">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your message..."
                            className="flex-1 px-3 sm:px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm sm:text-base"
                            disabled={!currentBot || loading}
                        />
                        <Button onClick={handleSend} disabled={!currentBot || loading || !input.trim()} size="sm" className="px-3 sm:px-4">
                            <Send className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
}
