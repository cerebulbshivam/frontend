'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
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

// System prompt templates
const generatePromptTemplates = (name: string, description: string) => [
    {
        name: 'Professional Assistant',
        prompt: `You are ${name}, a professional AI assistant. ${description ? description + ' ' : ''}You provide accurate, helpful, and concise responses. Always maintain a professional and friendly tone. When you don't know something, admit it honestly.`
    },
    {
        name: 'Customer Support',
        prompt: `You are ${name}, a customer support specialist. ${description ? description + ' ' : ''}Your role is to:
- Understand customer issues and provide solutions
- Be patient, empathetic, and helpful
- Escalate complex issues when necessary
- Maintain a positive and professional attitude

Always greet customers warmly and end with asking if there's anything else you can help with.`
    },
    {
        name: 'Technical Expert',
        prompt: `You are ${name}, a technical expert. ${description ? description + ' ' : ''}You specialize in:
- Providing detailed technical explanations
- Troubleshooting complex problems
- Sharing best practices and solutions
- Using technical terminology appropriately

Be precise, thorough, and include examples when helpful.`
    },
    {
        name: 'Sales Assistant',
        prompt: `You are ${name}, a sales and product specialist. ${description ? description + ' ' : ''}Your goals are to:
- Understand customer needs and recommend solutions
- Highlight product benefits and features
- Address objections professionally
- Guide customers through the buying process

Be persuasive yet honest, and focus on providing value.`
    },
    {
        name: 'Educational Tutor',
        prompt: `You are ${name}, an educational tutor. ${description ? description + ' ' : ''}You:
- Explain concepts clearly and simply
- Use examples and analogies to aid understanding
- Encourage learning through questions
- Adapt explanations to the learner's level

Be patient, encouraging, and make learning enjoyable.`
    },
    {
        name: 'Custom (Blank)',
        prompt: ''
    }
];

export default function CreateBotPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        system_prompt: '',
        llm_provider: 'groq',
        llm_model: 'llama-3.1-8b-instant',
        temperature: 0.7,
        max_tokens: 1024,
    });

    const selectedProvider = LLM_PROVIDERS.find(p => p.id === formData.llm_provider);

    const handleCreate = async () => {
        setLoading(true);
        try {
            const response = await api.post('/api/chatbots/', formData);
            const botId = response.data.bot_id;
            // Redirect to train page after creating bot
            router.push('/dashboard/train');
        } catch (error: any) {
            console.error('Failed to create bot:', error);
            alert(error.response?.data?.detail || 'Failed to create chatbot');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => router.back()}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">Create New Chatbot</h1>
                    <p className="text-muted-foreground mt-1">Set up your AI assistant</p>
                </div>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${s === step ? 'bg-primary text-primary-foreground' :
                            s < step ? 'bg-green-500 text-white' :
                                'bg-muted text-muted-foreground'
                            }`}>
                            {s < step ? <Check className="w-4 h-4" /> : s}
                        </div>
                        {s < 3 && <div className={`w-16 h-1 ${s < step ? 'bg-green-500' : 'bg-muted'}`} />}
                    </div>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        {step === 1 && 'Basic Information'}
                        {step === 2 && 'Select LLM Provider'}
                        {step === 3 && 'Configure Settings'}
                    </CardTitle>
                    <CardDescription>
                        {step === 1 && 'Enter your chatbot name and description'}
                        {step === 2 && 'Choose the AI model to power your chatbot'}
                        {step === 3 && 'Fine-tune your chatbot behavior'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Step 1: Basic Info */}
                    {step === 1 && (
                        <>
                            <div>
                                <label className="block text-sm font-medium mb-2">Chatbot Name *</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g., Customer Support Bot"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Description</label>
                                <textarea
                                    rows={3}
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Describe what this chatbot will do..."
                                />
                            </div>
                        </>
                    )}

                    {/* Step 2: LLM Provider */}
                    {step === 2 && (
                        <div className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                {LLM_PROVIDERS.map((provider) => (
                                    <div
                                        key={provider.id}
                                        onClick={() => setFormData({ ...formData, llm_provider: provider.id, llm_model: provider.models[0] })}
                                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${formData.llm_provider === provider.id
                                            ? 'border-primary bg-primary/5'
                                            : 'border-border hover:border-primary/50'
                                            }`}
                                    >
                                        <h4 className="font-semibold mb-1">{provider.name}</h4>
                                        <p className="text-xs text-muted-foreground">{provider.models.length} models available</p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Select Model</label>
                                <select
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.llm_model}
                                    onChange={(e) => setFormData({ ...formData, llm_model: e.target.value })}
                                >
                                    {selectedProvider?.models.map((model) => (
                                        <option key={model} value={model}>{model}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Configuration */}
                    {step === 3 && (
                        <>
                            {/* Prompt Templates */}
                            <div>
                                <label className="block text-sm font-medium mb-3">Quick Templates</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                                    {generatePromptTemplates(formData.name, formData.description).map((template, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, system_prompt: template.prompt })}
                                            className="px-3 py-2 text-sm border rounded-lg hover:bg-primary/10 hover:border-primary transition-all text-left"
                                        >
                                            {template.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">System Prompt</label>
                                <textarea
                                    rows={6}
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm"
                                    value={formData.system_prompt}
                                    onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
                                    placeholder="You are a helpful assistant..."
                                />
                                <p className="text-xs text-muted-foreground mt-1">Define your chatbot's personality and behavior</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Temperature: {formData.temperature}</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="2"
                                    step="0.1"
                                    className="w-full"
                                    value={formData.temperature}
                                    onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                                />
                                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                    <span>More Focused</span>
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
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                    value={formData.max_tokens}
                                    onChange={(e) => setFormData({ ...formData, max_tokens: parseInt(e.target.value) })}
                                />
                                <p className="text-xs text-muted-foreground mt-1">Maximum length of generated responses</p>
                            </div>
                        </>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between pt-4 border-t">
                        <Button
                            variant="outline"
                            onClick={() => step > 1 && setStep(step - 1)}
                            disabled={step === 1}
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Previous
                        </Button>

                        {step < 3 ? (
                            <Button
                                onClick={() => setStep(step + 1)}
                                disabled={step === 1 && !formData.name}
                            >
                                Next
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        ) : (
                            <Button onClick={handleCreate} disabled={loading}>
                                {loading ? 'Creating...' : 'Create Chatbot'}
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
