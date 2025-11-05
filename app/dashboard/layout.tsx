'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Bot, FileText, MessageSquare, Settings, LayoutDashboard, Upload, Code, LogOut, Menu, X, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuthStore } from '@/lib/store';

interface DashboardLayoutProps {
    children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { user, logout, hydrate } = useAuthStore();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Hydrate and check auth only once on mount
    useEffect(() => {
        console.log('🏭 Dashboard Layout Mounted');
        console.log('🔍 Hydrating auth store...');

        hydrate();

        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('user');

        console.log('🔑 Token exists:', !!token);
        console.log('👤 User exists:', !!user);

        if (!token) {
            console.log('❌ No token found - Redirecting to login');
            router.replace('/login');
        } else {
            console.log('✅ Auth verified - Mounting dashboard');
            setMounted(true);
        }
    }, []); // Empty deps - run only once

    const handleLogout = () => {
        logout();
        router.replace('/login');
    };

    // Show loading until mounted and auth verified
    if (!mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Chatbots', href: '/dashboard/bots', icon: Bot },
        { name: 'Train Data', href: '/dashboard/train', icon: Upload },
        { name: 'Chat Playground', href: '/dashboard/chat', icon: MessageSquare },
        { name: 'Integrations', href: '/dashboard/deploy', icon: Code },
        { name: 'Settings', href: '/dashboard/settings', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-background">
            {/* Mobile sidebar backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 glass-effect border-r transform transition-all duration-500 ease-in-out lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center justify-between p-6 border-b">
                        <div className="flex items-center gap-3 animate-slide-up">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg neon-glow">
                                <Sparkles className="w-7 h-7 text-white animate-float" />
                            </div>
                            <div>
                                <h1 className="font-bold text-xl text-gradient">CEREBULB</h1>
                                <p className="text-xs text-gradient opacity-80">AI Studio</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-2 rounded-lg hover:bg-muted hover-glow transition-all">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-2">
                        {navigation.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href));
                            return (
                                <button
                                    key={item.name}
                                    onClick={() => {
                                        router.push(item.href);
                                        setSidebarOpen(false);
                                    }}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-sm font-medium animate-slide-up hover-lift ${isActive
                                        ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg neon-glow'
                                        : 'text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                                        }`}
                                    style={{ animationDelay: `${index * 0.1}s` }}>
                                    <Icon className={`w-5 h-5 ${isActive ? 'animate-float' : ''}`} />
                                    <span>{item.name}</span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* User section */}
                    <div className="p-4 border-t glass-effect">
                        <div className="flex items-center gap-3 mb-4 animate-slide-up">
                            <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center neon-glow">
                                <span className="font-bold text-white text-lg">
                                    {user?.email?.[0]?.toUpperCase() || 'U'}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold truncate text-gradient">{user?.full_name || 'User'}</p>
                                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            className="w-full justify-start hover-lift neon-glow transition-all duration-300"
                            onClick={handleLogout}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Main content */}
            <div className="lg:pl-64">
                {/* Top bar */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b glass-effect px-4 sm:px-6">
                    <div className="flex items-center gap-4 animate-slide-up">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-lg hover:bg-muted hover-glow transition-all">
                            <Menu className="w-6 h-6" />
                        </button>
                        <h2 className="text-xl font-semibold hidden md:block text-gradient">Dashboard</h2>
                    </div>
                    <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 lg:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}