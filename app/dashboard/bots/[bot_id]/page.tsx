'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { ArrowLeft, Settings, MessageSquare, Upload, Code } from 'lucide-react';

export default function BotDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [bot, setBot] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        fetchBotDetails();
        fetchBotStats();
    }, [params.bot_id]);

    const fetchBotDetails = async () => {
        try {
            const response = await api.get(`/api/chatbots/${params.bot_id}/`);
            setBot(response.data);
        } catch (error) {
            console.error('Error fetching bot:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchBotStats = async () => {
        try {
            const response = await api.get(`/api/chatbots/${params.bot_id}/stats/`);
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!bot) {
        return (
            <div className="flex flex-col items-center justify-center h-96">
                <h2 className="text-2xl font-bold mb-4">Bot Not Found</h2>
                <Button onClick={() => router.push('/dashboard/bots')}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Bots
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline" onClick={() => router.push('/dashboard/bots')}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold">{bot.name}</h1>
                        <p className="text-muted-foreground">Bot ID: {bot.bot_id}</p>
                    </div>
                </div>
                <Button onClick={() => router.push('/dashboard/settings')}>
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                </Button>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="cursor-pointer hover:border-primary" onClick={() => router.push('/dashboard/chat')}>
                    <CardHeader>
                        <MessageSquare className="h-8 w-8 text-primary mb-2" />
                        <CardTitle className="text-lg">Chat Playground</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Test your bot</p>
                    </CardContent>
                </Card>

                <Card className="cursor-pointer hover:border-primary" onClick={() => router.push('/dashboard/train')}>
                    <CardHeader>
                        <Upload className="h-8 w-8 text-primary mb-2" />
                        <CardTitle className="text-lg">Train Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Upload documents</p>
                    </CardContent>
                </Card>

                <Card className="cursor-pointer hover:border-primary" onClick={() => router.push('/dashboard/deploy')}>
                    <CardHeader>
                        <Code className="h-8 w-8 text-primary mb-2" />
                        <CardTitle className="text-lg">Deploy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Get embed code</p>
                    </CardContent>
                </Card>

                <Card className="cursor-pointer hover:border-primary" onClick={() => router.push('/dashboard/settings')}>
                    <CardHeader>
                        <Settings className="h-8 w-8 text-primary mb-2" />
                        <CardTitle className="text-lg">Configure</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">Bot settings</p>
                    </CardContent>
                </Card>
            </div>

            {/* Bot Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Bot Information</CardTitle>
                        <CardDescription>Basic details about this chatbot</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Name</label>
                            <p className="text-lg">{bot.name}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Description</label>
                            <p className="text-muted-foreground">{bot.description || 'No description'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Status</label>
                            <p className={bot.is_active ? 'text-green-600' : 'text-red-600'}>
                                {bot.is_active ? 'Active' : 'Inactive'}
                            </p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Created</label>
                            <p className="text-muted-foreground">
                                {new Date(bot.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>LLM Configuration</CardTitle>
                        <CardDescription>AI model settings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Provider</label>
                            <p className="text-lg uppercase">{bot.llm_provider}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Model</label>
                            <p className="text-muted-foreground">{bot.llm_model || 'Default'}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Temperature</label>
                            <p className="text-muted-foreground">{bot.temperature}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Max Tokens</label>
                            <p className="text-muted-foreground">{bot.max_tokens}</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Knowledge Base Stats */}
            {stats && (
                <Card>
                    <CardHeader>
                        <CardTitle>Knowledge Base</CardTitle>
                        <CardDescription>Documents and training data</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 bg-primary/10 rounded-lg">
                                <p className="text-3xl font-bold text-primary">{stats.total_documents}</p>
                                <p className="text-sm text-muted-foreground">Documents</p>
                            </div>
                            <div className="text-center p-4 bg-primary/10 rounded-lg">
                                <p className="text-3xl font-bold text-primary">{stats.total_chunks}</p>
                                <p className="text-sm text-muted-foreground">Chunks</p>
                            </div>
                            <div className="text-center p-4 bg-primary/10 rounded-lg">
                                <p className="text-3xl font-bold text-primary">{stats.vector_store_size}</p>
                                <p className="text-sm text-muted-foreground">Vectors</p>
                            </div>
                            <div className="text-center p-4 bg-primary/10 rounded-lg">
                                <p className="text-3xl font-bold text-primary">
                                    {Object.keys(stats.document_types || {}).length}
                                </p>
                                <p className="text-sm text-muted-foreground">Types</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
