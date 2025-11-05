'use client';

import { useEffect, useState } from 'react';
import { Copy, Check, Code, ExternalLink, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface Chatbot {
    bot_id: string;
    name: string;
    description: string;
}

export default function DeployPage() {
    const [bots, setBots] = useState<Chatbot[]>([]);
    const [selectedBot, setSelectedBot] = useState<string>('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(true);
    const [integrationData, setIntegrationData] = useState<any>(null);
    const [config, setConfig] = useState({
        position: 'bottom-right',
        primaryColor: '#6366f1',
        theme: 'light',
        title: ''
    });

    useEffect(() => {
        fetchBots();
    }, []);

    const fetchBots = async () => {
        try {
            const response = await api.get('/api/chatbots/');
            setBots(response.data);
            if (response.data.length > 0) {
                setSelectedBot(response.data[0].bot_id);
                setConfig(prev => ({ ...prev, title: response.data[0].name }));
            }
        } catch (error) {
            console.error('Failed to fetch bots:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchIntegrationCode = async (botId: string) => {
        try {
            const response = await api.get(`/api/widget/${botId}/integration`);
            setIntegrationData(response.data);
        } catch (error) {
            console.error('Failed to fetch integration code:', error);
        }
    };

    useEffect(() => {
        if (selectedBot) {
            fetchIntegrationCode(selectedBot);
            const bot = bots.find(b => b.bot_id === selectedBot);
            if (bot) {
                setConfig(prev => ({ ...prev, title: bot.name }));
            }
        }
    }, [selectedBot, bots]);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    const generateEmbedCode = () => {
        return `<!-- CEREBULB AI Chatbot Widget -->
<script>
  window.CEREBULB_CONFIG = {
    botId: "${selectedBot}",
    apiUrl: "${apiUrl}",
    position: "${config.position}",
    primaryColor: "${config.primaryColor}",
    theme: "${config.theme}",
    title: "${config.title}"
  };
</script>
<script src="${apiUrl}/static/js/widget.js" defer></script>`;
    };

    const generateReactCode = () => {
        return `import { useEffect } from 'react';

function ChatbotWidget() {
  useEffect(() => {
    const config = {
      botId: "${selectedBot}",
      apiUrl: "${apiUrl}",
      position: "${config.position}",
      primaryColor: "${config.primaryColor}",
      theme: "${config.theme}",
      title: "${config.title}"
    };
    
    window.CEREBULB_CONFIG = config;
    
    const script = document.createElement('script');
    script.src = '${apiUrl}/static/js/widget.js';
    script.defer = true;
    document.body.appendChild(script);
    
    return () => {
      const existingScript = document.querySelector('script[src*="widget.js"]');
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
    };
  }, []);
  
  return null;
}

export default ChatbotWidget;`;
    };

    const generateVanillaJS = () => {
        return `// CEREBULB AI Chatbot Widget - Vanilla JavaScript
const config = {
  botId: "${selectedBot}",
  apiUrl: "${apiUrl}",
  position: "${config.position}",
  primaryColor: "${config.primaryColor}",
  theme: "${config.theme}",
  title: "${config.title}"
};

window.CEREBULB_CONFIG = config;

const script = document.createElement('script');
script.src = '${apiUrl}/static/js/widget.js';
script.defer = true;
document.body.appendChild(script);`;
    };

    const handleCopy = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const currentBot = bots.find(b => b.bot_id === selectedBot);

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Deploy Your Chatbot</h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">Embed your AI chatbot anywhere with a simple script</p>
            </div>

            {bots.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-12">
                        <Code className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No chatbots to deploy</h3>
                        <p className="text-muted-foreground">Create a chatbot first to get the embed code</p>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Bot Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select Chatbot</CardTitle>
                            <CardDescription>Choose which bot you want to deploy</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {bots.map((bot) => (
                                    <div
                                        key={bot.bot_id}
                                        onClick={() => setSelectedBot(bot.bot_id)}
                                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedBot === bot.bot_id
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

                    {/* HTML Embed Code */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>HTML Embed Code</CardTitle>
                                    <CardDescription>Add this code before the closing &lt;/body&gt; tag</CardDescription>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(generateEmbedCode())}
                                >
                                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-muted p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                                <code>{generateEmbedCode()}</code>
                            </pre>
                        </CardContent>
                    </Card>

                    {/* React Integration */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>React Component</CardTitle>
                                    <CardDescription>For React applications</CardDescription>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(generateReactCode())}
                                >
                                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-muted p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                                <code>{generateReactCode()}</code>
                            </pre>
                        </CardContent>
                    </Card>

                    {/* Vanilla JavaScript Integration */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Vanilla JavaScript</CardTitle>
                                    <CardDescription>For plain JavaScript applications</CardDescription>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(generateVanillaJS())}
                                >
                                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <pre className="bg-muted p-3 sm:p-4 rounded-lg overflow-x-auto text-xs sm:text-sm">
                                <code>{generateVanillaJS()}</code>
                            </pre>
                        </CardContent>
                    </Card>

                    {/* Widget Preview */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Widget Preview</CardTitle>
                            <CardDescription>How your chatbot will appear on your website</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="border-2 border-dashed rounded-lg p-8 text-center">
                                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Code className="w-8 h-8 text-primary-foreground" />
                                </div>
                                <h3 className="font-semibold mb-2">{currentBot?.name}</h3>
                                <p className="text-sm text-muted-foreground mb-4">{currentBot?.description}</p>
                                <p className="text-xs text-muted-foreground">
                                    The widget will appear as a floating button on your website
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Configuration Options */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Configuration Options</CardTitle>
                            <CardDescription>Customize your widget appearance</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Position</label>
                                    <select 
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={config.position}
                                        onChange={(e) => setConfig(prev => ({ ...prev, position: e.target.value }))}
                                    >
                                        <option value="bottom-right">Bottom Right</option>
                                        <option value="bottom-left">Bottom Left</option>
                                        <option value="top-right">Top Right</option>
                                        <option value="top-left">Top Left</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Primary Color</label>
                                    <input
                                        type="color"
                                        value={config.primaryColor}
                                        onChange={(e) => setConfig(prev => ({ ...prev, primaryColor: e.target.value }))}
                                        className="w-full h-10 px-2 border rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Theme</label>
                                    <select 
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={config.theme}
                                        onChange={(e) => setConfig(prev => ({ ...prev, theme: e.target.value }))}
                                    >
                                        <option value="light">Light</option>
                                        <option value="dark">Dark</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Widget Title</label>
                                    <input
                                        type="text"
                                        value={config.title}
                                        onChange={(e) => setConfig(prev => ({ ...prev, title: e.target.value }))}
                                        className="w-full px-3 py-2 border rounded-lg"
                                        placeholder="AI Assistant"
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Configuration updates automatically in the embed codes below
                            </p>
                        </CardContent>
                    </Card>

                    {/* Test Link */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Test Your Widget</CardTitle>
                            <CardDescription>See a live demo of your chatbot</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <a href={`${apiUrl}/test-widget`} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="w-full">
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        Open Test Page
                                    </Button>
                                </a>
                                <a href={`${apiUrl}/demo?bot=${selectedBot}`} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="w-full">
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        Open Original Demo
                                    </Button>
                                </a>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
