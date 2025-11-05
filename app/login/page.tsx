'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Sparkles, Mail, Lock, User, ArrowRight, Zap } from 'lucide-react';

export default function LoginPage() {
    const router = useRouter();
    const { setAuth, hydrate } = useAuthStore();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
    });

    // Redirect if already authenticated (check once on mount)
    useEffect(() => {
        hydrate();
        const token = localStorage.getItem('access_token');
        if (token) {
            router.replace('/dashboard');
        }
    }, [hydrate, router]); // Empty deps - check only once

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const endpoint = isLogin ? '/api/auth/login/' : '/api/auth/register/';
            const payload = isLogin
                ? { email: formData.email, password: formData.password }
                : formData;

            const response = await api.post(endpoint, payload);
            const { access_token, user } = response.data;

            setAuth(user, access_token);
            router.replace('/dashboard');  // Use replace to prevent back button issues
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full lg:grid lg:grid-cols-2 relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/8 via-purple-500/8 to-indigo-500/8 animate-gradient-x">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(var(--brand-primary),0.08) 1px, transparent 0)',
                    backgroundSize: '40px 40px'
                }}></div>
                {/* Floating orbs */}
                <div className="absolute top-20 left-20 w-24 h-24 bg-gradient-to-r from-indigo-400/15 to-purple-400/15 rounded-full blur-xl animate-float"></div>
                <div className="absolute bottom-20 right-20 w-32 h-32 bg-gradient-to-r from-purple-400/15 to-indigo-400/15 rounded-full blur-xl animate-float" style={{animationDelay: '3s'}}></div>
                <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-gradient-to-r from-indigo-400/15 to-purple-400/15 rounded-full blur-xl animate-float" style={{animationDelay: '6s'}}></div>
            </div>

            {/* Left Column - Branding */}
            <div className="hidden lg:flex relative z-10 flex-col items-center justify-center bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-700 p-12 text-white overflow-hidden">
                {/* Animated background elements */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/15 via-purple-500/15 to-indigo-500/15 animate-gradient-x"></div>
                <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-float"></div>
                <div className="absolute bottom-20 right-10 w-16 h-16 bg-white/10 rounded-full animate-float" style={{animationDelay: '1s'}}></div>
                <div className="absolute top-1/3 right-20 w-12 h-12 bg-white/10 rounded-full animate-float" style={{animationDelay: '2s'}}></div>
                
                <div className="max-w-lg space-y-8 animate-fade-in relative z-10">
                    {/* Logo with animation */}
                    <div className="flex items-center justify-center">
                        <div className="relative">
                            <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full"></div>
                            <div className="relative glass-effect p-6 rounded-2xl border border-white/20">
                                <Sparkles className="h-12 w-12 text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Title with gradient */}
                    <div className="text-center space-y-4">
                        <h1 className="text-4xl font-bold mb-2 text-white">
                            CEREBULB AI Studio
                        </h1>
                        <p className="text-lg text-white/90 leading-relaxed">
                            The future of <span className="font-semibold text-yellow-300">intelligent conversation</span> is here. Build, train, and deploy powerful AI chatbots with ease.
                        </p>
                    </div>

                    {/* Feature highlights */}
                    <div className="grid gap-4 mt-8">
                        {[
                            { icon: Zap, text: 'Lightning-fast RAG responses', color: 'from-amber-400 to-orange-500' },
                            { icon: Sparkles, text: 'Multi-LLM provider support', color: 'from-purple-400 to-indigo-500' },
                            { icon: ArrowRight, text: 'Deploy in minutes', color: 'from-emerald-400 to-indigo-500' }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className="flex items-center gap-3 glass-effect p-4 rounded-lg border border-white/20 hover:bg-white/5 transition-colors"
                            >
                                <div className={`p-2 bg-gradient-to-r ${feature.color} rounded-lg`}>
                                    <feature.icon className="h-4 w-4 text-white" />
                                </div>
                                <span className="text-white text-sm font-medium">{feature.text}</span>
                            </div>
                        ))}
                    </div>

                    {/* Footer text */}
                    <p className="text-center text-sm text-white/70 mt-8">
                        Created by <span className="font-medium text-yellow-300">Shivam Jayswal</span> • <span className="font-medium">CEREBULB India Pvt. Ltd.</span>
                    </p>
                </div>
            </div>

            {/* Right Column - Form */}
            <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="w-full max-w-md space-y-8 animate-slide-in">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl mb-4 shadow-lg">
                            <Sparkles className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-xl font-bold text-gradient">
                            CEREBULB AI Studio
                        </h1>
                    </div>

                    <Card className="w-full shadow-lg border transition-shadow duration-300 bg-slate-900 border-slate-700 text-white">
                        <CardHeader className="text-center space-y-2 pb-6">
                            <h2 className="text-2xl font-bold tracking-tight text-gradient">
                                {isLogin ? 'Welcome Back' : 'Create Account'}
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                {isLogin
                                    ? 'Enter your credentials to access your dashboard'
                                    : 'Join us to build amazing AI chatbots'}
                            </p>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {!isLogin && (
                                    <div className="group relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-primary" />
                                        <input
                                            type="text"
                                            className="w-full pl-10 pr-4 py-2.5 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-slate-800 text-white placeholder:text-slate-400"
                                            value={formData.full_name}
                                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                            placeholder="Full Name"
                                            required
                                        />
                                    </div>
                                )}

                                <div className="group relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-primary" />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-slate-800 text-white placeholder:text-slate-400"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="Email address"
                                    />
                                </div>

                                <div className="group relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-primary" />
                                    <input
                                        type="password"
                                        required
                                        minLength={6}
                                        className="w-full pl-10 pr-4 py-2.5 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-slate-800 text-white placeholder:text-slate-400"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        placeholder="Password (min 6 characters)"
                                    />
                                </div>

                                {error && (
                                    <div className="p-3 bg-red-900/20 border border-red-700/50 text-red-400 text-sm rounded-lg">
                                        <p>{error}</p>
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    className="w-full py-2.5 font-medium rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Processing...
                                        </span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2">
                                            {isLogin ? 'Sign In' : 'Sign Up'}
                                            <ArrowRight className="h-5 w-5" />
                                        </span>
                                    )}
                                </Button>
                            </form>

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-muted"></div>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-card px-2 text-muted-foreground">Or</span>
                                </div>
                            </div>

                            <div className="text-center space-y-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsLogin(!isLogin);
                                        setError('');
                                    }}
                                    className="text-sm text-primary hover:underline font-medium transition-colors inline-flex items-center gap-1"
                                >
                                    {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                                {isLogin && (
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => router.push('/forgot-password')}
                                            className="text-sm text-primary hover:underline font-medium transition-colors"
                                        >
                                            Forgot your password?
                                        </button>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Footer for mobile */}
                    <p className="lg:hidden text-center text-xs text-muted-foreground">
                        Created by <span className="text-primary font-medium">Shivam Jayswal</span><br />
                        <span className="font-medium text-primary">CEREBULB India Pvt. Ltd.</span>
                    </p>
                </div>
            </div>

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slide-in {
                    from { 
                        opacity: 0;
                        transform: translateX(20px);
                    }
                    to { 
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                .animate-fade-in {
                    animation: fade-in 0.6s ease-out;
                }
                .animate-slide-in {
                    animation: slide-in 0.5s ease-out;
                }
                .animate-float {
                    animation: float 3s ease-in-out infinite;
                }
                .animate-shake {
                    animation: shake 0.3s ease-in-out;
                }
            `}</style>
        </div>
    );
}
