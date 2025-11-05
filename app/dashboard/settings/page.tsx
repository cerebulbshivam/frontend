'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Save, Trash2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

const LLM_PROVIDERS = [
    { id: 'groq', name: 'GROQ', models: ['llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma-7b-it'] },
    { id: 'openai', name: 'OpenAI', models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'] },
    { id: 'ollama', name: 'Ollama', models: ['llama2', 'mistral', 'codellama'] },
    { id: 'mistral', name: 'Mistral AI', models: ['mistral-tiny', 'mistral-small', 'mistral-medium'] },
    { id: 'anthropic', name: 'Anthropic', models: ['claude-2', 'claude-instant'] },
];

interface Chatbot {
    id: number;
    bot_id: string;
    name: string;
    description: string;
    system_prompt: string;
    llm_provider: string;
    llm_model: string;
    temperature: number;
    max_tokens: number;
    is_active: boolean;
    is_public: boolean;  // NEW: Public/Private toggle
}

export default function SettingsPage() {
    const searchParams = useSearchParams();
    const selectedBotId = searchParams.get('bot');

    const [bots, setBots] = useState<Chatbot[]>([]);
    const [currentBot, setCurrentBot] = useState<Chatbot | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        fetchBots();
    }, []);

    useEffect(() => {
        if (selectedBotId && bots.length > 0) {
            const bot = bots.find(b => b.bot_id === selectedBotId);
            if (bot) setCurrentBot(bot);
        } else if (bots.length > 0 && !currentBot) {
            setCurrentBot(bots[0]);
        }
    }, [selectedBotId, bots]);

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

    const handleSave = async () => {
        if (!currentBot) return;

        setSaving(true);
        try {
            await api.put(`/api/chatbots/${currentBot.bot_id}/`, {
                name: currentBot.name,
                description: currentBot.description,
                system_prompt: currentBot.system_prompt,
                llm_provider: currentBot.llm_provider,
                llm_model: currentBot.llm_model,
                temperature: currentBot.temperature,
                max_tokens: currentBot.max_tokens,
                is_active: currentBot.is_active,
                is_public: currentBot.is_public,  // NEW: Include public status
            });
            alert('Settings saved successfully!');
            fetchBots();
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!currentBot) return;

        try {
            await api.delete(`/api/chatbots/${currentBot.bot_id}/`);
            alert('Chatbot deleted successfully!');
            setShowDeleteConfirm(false);
            fetchBots();
            setCurrentBot(null);
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Failed to delete chatbot');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const selectedProvider = LLM_PROVIDERS.find(p => p.id === currentBot?.llm_provider);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Chatbot Settings</h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">Configure your AI chatbot behavior and settings</p>
            </div>

            {bots.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-12">
                        <h3 className="text-xl font-semibold mb-2">No chatbots available</h3>
                        <p className="text-muted-foreground">Create a chatbot first to manage settings</p>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Bot Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select Chatbot</CardTitle>
                            <CardDescription>Choose which bot to configure</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {bots.map((bot) => (
                                    <div
                                        key={bot.bot_id}
                                        onClick={() => setCurrentBot(bot)}
                                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${currentBot?.bot_id === bot.bot_id
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50'
                                            }`}
                                    >
                                        <h4 className="font-semibold text-sm sm:text-base">{bot.name}</h4>
                                        <p className="text-xs text-muted-foreground mt-1">{bot.bot_id}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {currentBot && (
                        <>
                            {/* Basic Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Basic Information</CardTitle>
                                    <CardDescription>Update chatbot name and description</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Chatbot Name</label>
                                        <input
                                            type="text"
                                            value={currentBot.name}
                                            onChange={(e) => setCurrentBot({ ...currentBot, name: e.target.value })}
                                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">Description</label>
                                        <textarea
                                            rows={3}
                                            value={currentBot.description || ''}
                                            onChange={(e) => setCurrentBot({ ...currentBot, description: e.target.value })}
                                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="isActive"
                                            checked={currentBot.is_active}
                                            onChange={(e) => setCurrentBot({ ...currentBot, is_active: e.target.checked })}
                                            className="rounded"
                                        />
                                        <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                                            Active (users can interact with this bot)
                                        </label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="isPublic"
                                            checked={currentBot.is_public}
                                            onChange={(e) => setCurrentBot({ ...currentBot, is_public: e.target.checked })}
                                            className="rounded"
                                        />
                                        <label htmlFor="isPublic" className="text-sm font-medium cursor-pointer">
                                            Public (other users can see and use this bot)
                                        </label>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* LLM Configuration */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>LLM Configuration</CardTitle>
                                    <CardDescription>Configure AI model and provider</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">Provider</label>
                                        <select
                                            value={currentBot.llm_provider}
                                            onChange={(e) => {
                                                const provider = LLM_PROVIDERS.find(p => p.id === e.target.value);
                                                setCurrentBot({
                                                    ...currentBot,
                                                    llm_provider: e.target.value,
                                                    llm_model: provider?.models[0] || ''
                                                });
                                            }}
                                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                        >
                                            {LLM_PROVIDERS.map((provider) => (
                                                <option key={provider.id} value={provider.id}>
                                                    {provider.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">Model</label>
                                        <select
                                            value={currentBot.llm_model || ''}
                                            onChange={(e) => setCurrentBot({ ...currentBot, llm_model: e.target.value })}
                                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                        >
                                            {selectedProvider?.models.map((model) => (
                                                <option key={model} value={model}>
                                                    {model}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* System Prompt */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>System Prompt</CardTitle>
                                    <CardDescription>Define your chatbot's personality and behavior</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <textarea
                                        rows={6}
                                        value={currentBot.system_prompt || ''}
                                        onChange={(e) => setCurrentBot({ ...currentBot, system_prompt: e.target.value })}
                                        placeholder="You are a helpful assistant that provides accurate information based on the knowledge base..."
                                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                    <p className="text-xs text-muted-foreground mt-2">
                                        This prompt guides how the AI responds. Leave empty to use the default system prompt.
                                    </p>
                                </CardContent>
                            </Card>

                            {/* Advanced Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Advanced Settings</CardTitle>
                                    <CardDescription>Fine-tune response generation</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Temperature: {currentBot.temperature.toFixed(1)}
                                        </label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="2"
                                            step="0.1"
                                            value={currentBot.temperature}
                                            onChange={(e) => setCurrentBot({ ...currentBot, temperature: parseFloat(e.target.value) })}
                                            className="w-full"
                                        />
                                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                            <span>More Precise</span>
                                            <span>More Creative</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">Max Tokens</label>
                                        <input
                                            type="number"
                                            min="256"
                                            max="4096"
                                            step="256"
                                            value={currentBot.max_tokens}
                                            onChange={(e) => setCurrentBot({ ...currentBot, max_tokens: parseInt(e.target.value) })}
                                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Maximum length of generated responses
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                                <Button
                                    variant="destructive"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="w-full sm:w-auto"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Chatbot
                                </Button>

                                <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
                                    <Save className="w-4 h-4 mr-2" />
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>

                            {/* Delete Confirmation */}
                            {showDeleteConfirm && (
                                <Card className="border-destructive">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 text-destructive">
                                            <AlertTriangle className="w-5 h-5" />
                                            <CardTitle>Confirm Deletion</CardTitle>
                                        </div>
                                        <CardDescription>
                                            This action cannot be undone. All training data and conversations will be permanently deleted.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => setShowDeleteConfirm(false)}
                                            className="flex-1"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            onClick={handleDelete}
                                            className="flex-1"
                                        >
                                            Delete Permanently
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
