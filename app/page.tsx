'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, FileText, Brain, TrendingUp, Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface DashboardStats {
  total_bots: number;
  active_bots: number;
  total_queries: number;
  avg_response_score: number;
  total_documents: number;
  total_chunks: number;
}

export default function Home() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    if (!isAuthenticated && typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (!token) {
        router.push('/login');
        return;
      }
    }

    // Fetch dashboard stats
    fetchStats();
  }, [isAuthenticated, router]);

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/analytics/dashboard/');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      // Set default stats if API fails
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
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 via-indigo-50/30 to-slate-50 dark:from-slate-900 dark:via-indigo-900/10 dark:to-slate-900 -z-10"></div>
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--brand-primary),0.05),transparent_50%)] -z-10"></div>
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b glass-effect">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 animate-slide-up">
              <div className="relative">
                <Brain className="h-8 w-8 text-gradient animate-float" />
                <div className="absolute inset-0 animate-pulse-glow rounded-full"></div>
              </div>
              <h1 className="text-xl font-bold text-gradient">
                CEREBULB AI Studio
              </h1>
            </div>
            <div className="flex items-center gap-4 animate-slide-up">
              {isAuthenticated ? (
                <Button className="neon-glow hover-lift" onClick={() => router.push('/dashboard')}>
                  Go to Dashboard
                </Button>
              ) : (
                <Button className="neon-glow hover-lift" onClick={() => router.push('/login')}>Sign In</Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center py-20 lg:py-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-indigo-500/5 animate-gradient-x"></div>
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold tracking-tighter mb-6 text-gradient animate-bounce-in">
              AI Chatbot Studio
            </h2>
            <div className="animate-slide-up" style={{animationDelay: '0.2s'}}>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-4xl mx-auto mb-8 leading-relaxed px-4">
                Create, train, and deploy <span className="text-gradient font-semibold">custom AI chatbots</span> with individual
                knowledge bases using <span className="text-gradient font-semibold">Retrieval-Augmented Generation</span>.
              </p>
            </div>
            <div className="animate-slide-up" style={{animationDelay: '0.4s'}}>
              <Button size="lg" className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 neon-glow hover-lift" onClick={() => router.push('/dashboard')}>
                Get Started for Free
              </Button>
            </div>
          </div>
          {/* Floating elements */}
          <div className="absolute top-20 left-10 w-16 h-16 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-sm animate-float"></div>
          <div className="absolute top-40 right-20 w-12 h-12 bg-gradient-to-r from-purple-400/20 to-indigo-400/20 rounded-full blur-sm animate-float" style={{animationDelay: '2s'}}></div>
          <div className="absolute bottom-20 left-1/4 w-8 h-8 bg-gradient-to-r from-indigo-400/20 to-purple-400/20 rounded-full blur-sm animate-float" style={{animationDelay: '4s'}}></div>
        </section>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4 mb-8 sm:mb-12 px-4">
          <Card className="interactive-card hover-lift gradient-border animate-slide-up">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bots</CardTitle>
              <Bot className="h-6 w-6 text-gradient animate-float" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient">{stats?.total_bots || 0}</div>
              <p className="text-xs text-muted-foreground">AI chatbots created</p>
            </CardContent>
          </Card>

          <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.1s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Queries Served</CardTitle>
              <TrendingUp className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '0.5s'}} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient">{stats?.total_queries || 0}</div>
              <p className="text-xs text-muted-foreground">Total conversations</p>
            </CardContent>
          </Card>

          <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.2s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documents</CardTitle>
              <FileText className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '1s'}} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient">{stats?.total_documents || 0}</div>
              <p className="text-xs text-muted-foreground">Knowledge sources</p>
            </CardContent>
          </Card>

          <Card className="interactive-card hover-lift gradient-border animate-slide-up" style={{animationDelay: '0.3s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Knowledge Chunks</CardTitle>
              <Brain className="h-6 w-6 text-gradient animate-float" style={{animationDelay: '1.5s'}} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gradient">{stats?.total_chunks || 0}</div>
              <p className="text-xs text-muted-foreground">Embedded vectors</p>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 px-4">
          <Card className="interactive-card hover-lift glass-effect animate-slide-up" style={{animationDelay: '0.4s'}}>
            <CardHeader>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl neon-glow">
                  <Bot className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl text-gradient">Create Custom Bots</CardTitle>
              </div>
              <CardDescription className="text-base leading-relaxed">
                Build AI assistants with <span className="text-gradient font-semibold">unique personalities</span> and tailored
                knowledge bases for your specific needs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full neon-glow hover-lift text-lg py-3"
                onClick={() => router.push('/dashboard/bots')}
              >
                Create a Bot
              </Button>
            </CardContent>
          </Card>

          <Card className="interactive-card hover-lift glass-effect animate-slide-up" style={{animationDelay: '0.5s'}}>
            <CardHeader>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-xl neon-glow">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl text-gradient">Train with Your Data</CardTitle>
              </div>
              <CardDescription className="text-base leading-relaxed">
                Upload documents or crawl websites to build <span className="text-gradient font-semibold">comprehensive</span> and
                secure knowledge bases for your bots.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full neon-glow hover-lift text-lg py-3"
                variant="secondary"
                onClick={() => router.push('/dashboard/train')}
              >
                Upload Your Data
              </Button>
            </CardContent>
          </Card>

          <Card className="interactive-card hover-lift glass-effect animate-slide-up" style={{animationDelay: '0.6s'}}>
            <CardHeader>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-gradient-to-r from-violet-500 to-purple-500 rounded-xl neon-glow">
                  <Globe className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-xl text-gradient">Deploy Anywhere</CardTitle>
              </div>
              <CardDescription className="text-base leading-relaxed">
                Easily embed your trained chatbots on any website with a <span className="text-gradient font-semibold">simple</span>
                and lightweight script tag.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full neon-glow hover-lift text-lg py-3"
                variant="outline"
                onClick={() => router.push('/dashboard/deploy')}
              >
                Get Embed Code
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 glass-effect">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <p className="text-sm text-muted-foreground animate-slide-up">
              &copy; {new Date().getFullYear()} <span className="text-gradient font-semibold">CEREBULB AI</span>. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground mt-2 md:mt-0 animate-slide-up" style={{animationDelay: '0.1s'}}>
              Created by{' '}
              <a
                href="https://www.linkedin.com/in/shivam-jayswal-335a391ba/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gradient hover-glow transition-all duration-300"
              >
                Shivam Jayswal
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
