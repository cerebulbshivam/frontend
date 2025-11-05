'use client';

import { useEffect, useState, useCallback } from 'react';
import { Upload, FileText, Trash2, RefreshCw, Globe, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

interface Chatbot {
    bot_id: string;
    name: string;
}

interface Document {
    id: number;
    filename: string;
    file_type: string;
    file_size: number;
    status: string;
    chunks_count: number;
    uploaded_at: string;
}

interface ActiveTask {
    task_id: string;
    type: string;
    status: string;
    created_at: string;
}

export default function TrainPage() {
    const [bots, setBots] = useState<Chatbot[]>([]);
    const [selectedBot, setSelectedBot] = useState<string>('');
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [crawlEntireSite, setCrawlEntireSite] = useState(true);
    const [maxPages, setMaxPages] = useState(50);
    const [activeTasks, setActiveTasks] = useState<ActiveTask[]>([]);

    useEffect(() => {
        fetchBots();
    }, []);

    useEffect(() => {
        if (selectedBot) {
            fetchDocuments();
        }
    }, [selectedBot]);

    const fetchBots = async () => {
        try {
            const response = await api.get('/api/chatbots/');
            setBots(response.data);
            if (response.data.length > 0) {
                setSelectedBot(response.data[0].bot_id);
            }
        } catch (error) {
            console.error('Failed to fetch bots:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDocuments = async () => {
        if (!selectedBot) return;
        try {
            const response = await api.get(`/api/chatbots/${selectedBot}/documents/`);
            setDocuments(response.data.documents || response.data);
            setActiveTasks(response.data.active_tasks || []);
        } catch (error) {
            console.error('Failed to fetch documents:', error);
        }
    };

    const handleFileUpload = async (files: FileList | null) => {
        if (!files || !selectedBot) return;
        
        const formData = new FormData();
        Array.from(files).forEach((file) => {
            formData.append('files', file);
        });

        try {
            await api.post(`/api/chatbots/${selectedBot}/upload/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            fetchDocuments();
            
            const pollInterval = setInterval(() => {
                fetchDocuments();
            }, 3000);
            
            setTimeout(() => clearInterval(pollInterval), 120000);
            
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Upload failed');
        }
    };

    const handleWebsiteCrawl = async () => {
        if (!websiteUrl || !selectedBot) return;
        
        try {
            await api.post(`/api/chatbots/${selectedBot}/crawl-website/`, {
                url: websiteUrl,
                crawl_entire_site: crawlEntireSite,
                max_pages: maxPages,
            });
            
            setWebsiteUrl('');
            fetchDocuments();
            
            const pollInterval = setInterval(() => {
                fetchDocuments();
            }, 5000);
            
            setTimeout(() => clearInterval(pollInterval), 300000);
            
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Website crawl failed');
        }
    };

    const handleDeleteDocument = async (documentId: number, filename: string) => {
        if (!confirm(`Are you sure you want to delete "${filename}"? This will also remove it from the vector store.`)) {
            return;
        }

        try {
            await api.delete(`/api/chatbots/documents/${documentId}/`);
            fetchDocuments();
        } catch (error: any) {
            alert(error.response?.data?.detail || 'Delete failed');
        }
    };

    const cancelTask = async (taskId: string) => {
        try {
            await api.post(`/api/chatbots/cancel-task/${taskId}`);
            fetchDocuments();
        } catch (error) {
            console.error('Failed to cancel task:', error);
        }
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        handleFileUpload(e.dataTransfer.files);
    }, [selectedBot]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold">Train Your Chatbots</h1>
                <p className="text-muted-foreground mt-1 text-sm sm:text-base">Upload documents and crawl websites to build knowledge bases</p>
            </div>

            {bots.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-12">
                        <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No chatbots available</h3>
                        <p className="text-muted-foreground">Create a chatbot first to upload training data</p>
                    </CardContent>
                </Card>
            ) : (
                <>
                    {/* Bot Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Select Chatbot</CardTitle>
                            <CardDescription>Choose which bot to train</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* File Upload */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Upload Documents</CardTitle>
                            <CardDescription>Supported: PDF, DOCX, CSV, XLSX, JSON, TXT</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary transition-colors"
                            >
                                <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                                <h3 className="font-semibold mb-2">Drag & Drop Files Here</h3>
                                <p className="text-sm text-muted-foreground mb-4">or</p>
                                <input
                                    type="file"
                                    id="fileInput"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => handleFileUpload(e.target.files)}
                                    accept=".pdf,.docx,.csv,.xlsx,.json,.txt"
                                />
                                <Button
                                    onClick={() => document.getElementById('fileInput')?.click()}
                                >
                                    Browse Files
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Website Crawler */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Crawl Website</CardTitle>
                            <CardDescription>Extract content from web pages</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Website URL</label>
                                <input
                                    type="url"
                                    value={websiteUrl}
                                    onChange={(e) => setWebsiteUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={crawlEntireSite}
                                        onChange={(e) => setCrawlEntireSite(e.target.checked)}
                                        className="rounded"
                                    />
                                    <span className="text-sm">Crawl Entire Website</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <label className="text-sm">Max Pages:</label>
                                    <input
                                        type="number"
                                        value={maxPages}
                                        onChange={(e) => setMaxPages(parseInt(e.target.value))}
                                        min="1"
                                        max="200"
                                        className="w-20 px-2 py-1 border rounded text-sm"
                                    />
                                </div>
                            </div>

                            <Button onClick={handleWebsiteCrawl} disabled={!websiteUrl}>
                                <Globe className="w-4 h-4 mr-2" />
                                Crawl Website
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Documents List */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Knowledge Base Documents</CardTitle>
                                    <CardDescription>{documents.length} documents uploaded</CardDescription>
                                </div>
                                <Button variant="outline" size="sm" onClick={fetchDocuments}>
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Refresh
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {/* Active Tasks */}
                            {activeTasks.length > 0 && (
                                <div className="mb-4 space-y-2">
                                    {activeTasks.map((task) => (
                                        <div key={task.task_id} className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                                <div>
                                                    <h4 className="font-medium text-blue-700 dark:text-blue-300">
                                                        {task.type === 'upload' ? 'Uploading documents...' : 'Crawling website...'}
                                                    </h4>
                                                    <p className="text-xs text-blue-600 dark:text-blue-400">Processing in background</p>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => cancelTask(task.task_id)}
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            
                            {documents.length === 0 && activeTasks.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    No documents uploaded yet
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {documents.map((doc) => (
                                        <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                                            <div className="flex items-center gap-3">
                                                {doc.file_type === 'website' ? (
                                                    <Globe className="w-5 h-5 text-primary" />
                                                ) : (
                                                    <FileText className="w-5 h-5 text-primary" />
                                                )}
                                                <div>
                                                    <h4 className="font-medium">{doc.filename}</h4>
                                                    <p className="text-xs text-muted-foreground">
                                                        {doc.file_type.toUpperCase()} •
                                                        {doc.file_type === 'website'
                                                            ? `${doc.chunks_count} chunks`
                                                            : `${(doc.file_size / 1024).toFixed(1)} KB • ${doc.chunks_count} chunks`
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${doc.status === 'completed'
                                                    ? 'bg-green-100 text-green-700'
                                                    : doc.status === 'processing'
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {doc.status}
                                                </span>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDeleteDocument(doc.id, doc.filename)}
                                                    className="hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}