'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, FileText, Brain, TrendingUp, Plus, Upload, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface DashboardStats {
    total_bots: number;
    active_bots: number;
    total_queries: number;
    avg_response_score: number;
    total_documents: number;
    total_chunks: number;
}

export default function DashboardPage() {
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/api/analytics/dashboard/');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            setStats({
                total_bots: 0,
                active_bots: 0,
                total_queries: 0,
                avg_response_score: 0,
                total_documents: 0,
                total_chunks: 0,
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 relative">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50/50 via-indigo-50/30 to-slate-50/50 dark:from-slate-900/50 dark:via-indigo-900/10 dark:to-slate-900/50 rounded-3xl -z-10"></div>
            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gradient animate-bounce-in">Welcome to CEREBULB Studio</h1>
                    <p className="text-muted-foreground mt-2 text-base sm:text-lg">Manage your AI chatbots and knowledge bases</p>
                </div>
                <Button className="neon-glow hover-lift w-full sm:w-auto" onClick={() => router.push('/dashboard/bots/create')}>
                    <Plus className="w-5 h-5 mr-2" />
                    <span className="hidden sm:inline">Create New Bot</span>
                    <span className="sm:hidden">Create Bot</span>
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
                <Card className="interactive-card hover-lift gradient-border animate-slide-up">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Bots</CardTitle>
                        <Bot className="h-6 w-6 text-gradient animate-float" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-gradient">{stats?.total_bots || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats?.active_bots || 0} active
                        </p>
                    </CardContent>
                </Card>

                <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.1s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Queries Served</CardTitle>
                        <TrendingUp className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '0.5s'}} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-gradient">{stats?.total_queries || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Total conversations
                        </p>
                    </CardContent>
                </Card>

                <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.2s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Documents</CardTitle>
                        <FileText className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '1s'}} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-gradient">{stats?.total_documents || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Knowledge sources
                        </p>
                    </CardContent>
                </Card>

                <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.3s'}}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Knowledge Chunks</CardTitle>
                        <Brain className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '1.5s'}} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-gradient">{stats?.total_chunks || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Embedded vectors
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                <Card className="interactive-card hover-lift glass-effect cursor-pointer animate-slide-up" onClick={() => router.push('/dashboard/bots')} style={{animationDelay: '0.4s'}}>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="p-4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl neon-glow">
                            <Bot className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-xl text-gradient">Manage Chatbots</CardTitle>
                            <CardDescription className="text-base">
                                View, edit, and configure your AI chatbots
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>

                <Card className="interactive-card hover-lift glass-effect cursor-pointer animate-slide-up" onClick={() => router.push('/dashboard/train')} style={{animationDelay: '0.5s'}}>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="p-4 bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-xl neon-glow">
                            <Upload className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-xl text-gradient">Upload Documents</CardTitle>
                            <CardDescription className="text-base">
                                Add training data to your chatbot knowledge bases
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>

                <Card className="interactive-card hover-lift glass-effect cursor-pointer animate-slide-up" onClick={() => router.push('/dashboard/chat')} style={{animationDelay: '0.6s'}}>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <div className="p-4 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl neon-glow">
                            <MessageSquare className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-xl text-gradient">Test Chatbots</CardTitle>
                            <CardDescription className="text-base">
                                Try out your chatbots in the playground
                            </CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </div>

            {/* Getting Started */}
            {stats && stats.total_bots === 0 && (
                <Card className="glass-effect border-2 border-gradient-to-r from-blue-500/20 to-purple-500/20 mt-6 animate-slide-up" style={{animationDelay: '0.7s'}}>
                    <CardHeader>
                        <CardTitle className="text-2xl text-gradient">Get Started with CEREBULB</CardTitle>
                        <CardDescription className="text-lg">Create your first AI chatbot in 3 simple steps</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="flex items-start gap-6 animate-slide-up" style={{animationDelay: '0.8s'}}>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold text-lg neon-glow">
                                1
                            </div>
                            <div>
                                <h4 className="font-semibold text-lg text-gradient">Create a Chatbot</h4>
                                <p className="text-muted-foreground">Set up your bot with a name, personality, and instructions.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-6 animate-slide-up" style={{animationDelay: '0.9s'}}>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 to-indigo-500 text-white font-bold text-lg neon-glow">
                                2
                            </div>
                            <div>
                                <h4 className="font-semibold text-lg text-gradient">Upload Knowledge</h4>
                                <p className="text-muted-foreground">Add documents, websites, or other data sources for training.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-6 animate-slide-up" style={{animationDelay: '1s'}}>
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-violet-500 to-purple-500 text-white font-bold text-lg neon-glow">
                                3
                            </div>
                            <div>
                                <h4 className="font-semibold text-lg text-gradient">Deploy & Share</h4>
                                <p className="text-muted-foreground">Embed your chatbot on your website with a simple script.</p>
                            </div>
                        </div>
                        <Button onClick={() => router.push('/dashboard/bots/create')} className="mt-6 neon-glow hover-lift text-lg px-8 py-4">
                            <Plus className="w-5 h-5 mr-2" />
                            Create Your First Bot
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
