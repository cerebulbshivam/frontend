'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Bot, FileText, Brain, Settings, Trash2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface Chatbot {
    id: number;
    name: string;
    bot_id: string;
    description: string;
    llm_provider: string;
    llm_model: string;
    is_active: boolean;
    created_at: string;
}

export default function BotsPage() {
    const router = useRouter();
    const [bots, setBots] = useState<Chatbot[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [selectedBot, setSelectedBot] = useState<Chatbot | null>(null);

    useEffect(() => {
        fetchBots();
    }, []);

    const fetchBots = async () => {
        try {
            const response = await api.get('/api/chatbots/');
            setBots(response.data);
        } catch (error) {
            console.error('Failed to fetch bots:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteConfirmation = (bot: Chatbot) => {
        setSelectedBot(bot);
        setShowDeleteDialog(true);
    };

    const handleDelete = async () => {
        if (selectedBot) {
            try {
                await api.delete(`/api/chatbots/${selectedBot.bot_id}/`);
                fetchBots(); // Refresh the bot list
            } catch (error) {
                console.error('Failed to delete bot:', error);
            } finally {
                setShowDeleteDialog(false);
                setSelectedBot(null);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 relative">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50/50 via-indigo-50/30 to-slate-50/50 dark:from-slate-900/50 dark:via-indigo-900/10 dark:to-slate-900/50 rounded-3xl -z-10"></div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gradient animate-bounce-in">My Chatbots</h1>
                    <p className="text-muted-foreground mt-2 text-base sm:text-lg">Manage your AI assistants</p>
                </div>
                <Button className="neon-glow hover-lift w-full sm:w-auto" onClick={() => router.push('/dashboard/bots/create')}>
                    <Plus className="w-5 h-5 mr-2" />
                    <span className="hidden sm:inline">Create New Bot</span>
                    <span className="sm:hidden">Create Bot</span>
                </Button>
            </div>

            {showDeleteDialog && selectedBot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <Card className="w-full max-w-md">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-destructive/10 rounded-full">
                                    <AlertTriangle className="h-6 w-6 text-destructive" />
                                </div>
                                <CardTitle>Delete Chatbot</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p>Are you sure you want to delete the chatbot "<strong>{selectedBot.name}</strong>"? This action cannot be undone.</p>
                        </CardContent>
                        <CardFooter className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
                                Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDelete}>
                                Delete
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            )}

            {bots.length === 0 ? (
                <Card className="text-center p-16 border-dashed glass-effect animate-slide-up">
                    <div className="relative inline-block mb-8">
                        <Bot className="w-24 h-24 mx-auto text-gradient animate-float" />
                        <div className="absolute inset-0 animate-pulse-glow rounded-full"></div>
                    </div>
                    <h3 className="text-3xl font-bold mb-4 text-gradient">No Chatbots Created Yet</h3>
                    <p className="text-muted-foreground mb-8 max-w-md mx-auto text-lg leading-relaxed">
                        Get started by creating your first <span className="text-gradient font-semibold">AI-powered chatbot</span>. It only takes a few clicks!
                    </p>
                    <Button className="neon-glow hover-lift text-lg px-8 py-4" onClick={() => router.push('/dashboard/bots/create')}>
                        <Plus className="w-5 h-5 mr-2" />
                        Create First Bot
                    </Button>
                </Card>
            ) : (
                <div>
                    {/* Desktop Table */}
                    <Card className="glass-effect animate-slide-up hidden md:block">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-border">
                            <thead className="bg-gradient-to-r from-slate-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-900/20">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gradient uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gradient uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gradient uppercase tracking-wider">Model</th>
                                    <th className="px-6 py-4 text-left text-sm font-bold text-gradient uppercase tracking-wider">Created</th>
                                    <th className="px-6 py-4 text-right text-sm font-bold text-gradient uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {bots.map((bot, index) => (
                                    <tr key={bot.id} className="hover:bg-gradient-to-r hover:from-slate-50/50 hover:to-indigo-50/50 transition-all duration-300 animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                                        <td className="px-6 py-6 whitespace-nowrap">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center neon-glow">
                                                    <Bot className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <div className="text-lg font-semibold text-gradient">{bot.name}</div>
                                                    <div className="text-sm text-muted-foreground font-mono">{bot.bot_id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 whitespace-nowrap">
                                            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold neon-glow ${bot.is_active
                                                ? 'bg-gradient-to-r from-emerald-500 to-indigo-500 text-white'
                                                : 'bg-gradient-to-r from-gray-400 to-gray-600 text-white'
                                                }`}>
                                                {bot.is_active ? 'Active' : 'Inactive'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 whitespace-nowrap text-sm">
                                            <div className="font-bold text-gradient capitalize text-lg">{bot.llm_provider}</div>
                                            <div className="text-muted-foreground">{bot.llm_model || 'Default'}</div>
                                        </td>
                                        <td className="px-6 py-6 whitespace-nowrap text-sm text-muted-foreground font-medium">
                                            {new Date(bot.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-6 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-3">
                                                <Button variant="outline" size="sm" className="hover-lift neon-glow" onClick={() => router.push(`/dashboard/chat?bot=${bot.bot_id}`)}>
                                                    Test
                                                </Button>
                                                <Button variant="outline" size="icon" className="hover-lift neon-glow" onClick={() => router.push(`/dashboard/settings?bot=${bot.bot_id}`)}>
                                                    <Settings className="h-5 w-5" />
                                                </Button>
                                                <Button variant="outline" size="icon" className="hover-lift text-red-500 hover:bg-red-50" onClick={() => handleDeleteConfirmation(bot)}>
                                                    <Trash2 className="h-5 w-5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Mobile Cards */}
                <div className="md:hidden space-y-4">
                    {bots.map((bot, index) => (
                        <Card key={bot.id} className="glass-effect animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                            <div className="p-4">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center neon-glow">
                                        <Bot className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gradient">{bot.name}</h3>
                                        <p className="text-xs text-muted-foreground font-mono">{bot.bot_id}</p>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${bot.is_active
                                        ? 'bg-gradient-to-r from-emerald-500 to-indigo-500 text-white'
                                        : 'bg-gradient-to-r from-gray-400 to-gray-600 text-white'
                                        }`}>
                                        {bot.is_active ? 'Active' : 'Inactive'}
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Provider</p>
                                        <p className="font-medium text-gradient capitalize">{bot.llm_provider}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted-foreground">Created</p>
                                        <p className="font-medium">{new Date(bot.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" className="flex-1 hover-lift" onClick={() => router.push(`/dashboard/chat?bot=${bot.bot_id}`)}>
                                        Test
                                    </Button>
                                    <Button variant="outline" size="sm" className="hover-lift" onClick={() => router.push(`/dashboard/settings?bot=${bot.bot_id}`)}>
                                        <Settings className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm" className="hover-lift text-red-500" onClick={() => handleDeleteConfirmation(bot)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </Card>
                    ))}
                    </div>
                </div>
            )}
        </div>
    );
}
