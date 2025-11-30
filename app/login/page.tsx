'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Key, Lock, ArrowRight, ExternalLink, AlertCircle, BarChart3, ShieldCheck, Wallet } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    const [consumerKey, setConsumerKey] = useState('');
    const [consumerSecret, setConsumerSecret] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ consumerKey, consumerSecret }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to login');
            }

            router.push('/');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col lg:flex-row">
            {/* Hero Section */}
            <div className="lg:w-1/2 bg-indigo-600 p-12 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-700 opacity-90" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />

                <div className="relative z-10">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-xl">S</span>
                        </div>
                        <span className="text-2xl font-bold text-white">Splitwise+</span>
                    </div>

                    <h1 className="text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
                        Your Expenses,<br />
                        <span className="text-indigo-200">Reimagined.</span>
                    </h1>
                    <p className="text-indigo-100 text-lg max-w-md leading-relaxed">
                        A powerful dashboard for your Splitwise data. Deep analytics, net balances, and insights that help you understand your spending.
                    </p>
                </div>

                <div className="relative z-10 grid gap-6 mt-12">
                    <div className="flex items-start space-x-4">
                        <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                            <BarChart3 className="w-6 h-6 text-indigo-200" />
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">Deep Analytics</h3>
                            <p className="text-indigo-200 text-sm">Visualize spending trends and category breakdowns.</p>
                        </div>
                    </div>
                    <div className="flex items-start space-x-4">
                        <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                            <Wallet className="w-6 h-6 text-indigo-200" />
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">Net Balances</h3>
                            <p className="text-indigo-200 text-sm">See exactly who owes what, simplified.</p>
                        </div>
                    </div>
                    <div className="flex items-start space-x-4">
                        <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                            <ShieldCheck className="w-6 h-6 text-indigo-200" />
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">Secure & Private</h3>
                            <p className="text-indigo-200 text-sm">Your keys are stored locally. We never see your data.</p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 mt-12 text-indigo-300 text-sm">
                    &copy; {new Date().getFullYear()} Splitwise+ Dashboard
                </div>
            </div>

            {/* Login Form Section */}
            <div className="lg:w-1/2 bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-8 lg:p-12">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Connect Account</h2>
                        <p className="mt-2 text-gray-600 dark:text-gray-400">
                            Enter your Splitwise API keys to get started.
                        </p>
                    </div>

                    <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-xl rounded-2xl sm:px-10 border border-gray-100 dark:border-gray-700">
                        <form className="space-y-6" onSubmit={handleSubmit}>
                            {error && (
                                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start">
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-3 flex-shrink-0" />
                                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                                </div>
                            )}

                            <div>
                                <label htmlFor="consumerKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Consumer Key
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Key className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="consumerKey"
                                        name="consumerKey"
                                        type="text"
                                        required
                                        value={consumerKey}
                                        onChange={(e) => setConsumerKey(e.target.value)}
                                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl h-11"
                                        placeholder="Enter your Consumer Key"
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="consumerSecret" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Consumer Secret
                                </label>
                                <div className="mt-1 relative rounded-md shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Lock className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        id="consumerSecret"
                                        name="consumerSecret"
                                        type="password"
                                        required
                                        value={consumerSecret}
                                        onChange={(e) => setConsumerSecret(e.target.value)}
                                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-xl h-11"
                                        placeholder="Enter your Consumer Secret"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
                                >
                                    {loading ? 'Verifying...' : 'Connect Dashboard'}
                                    {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
                                </button>
                            </div>
                        </form>

                        <div className="mt-8">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200 dark:border-gray-700" />
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white dark:bg-gray-800 text-gray-500">
                                        Need API Keys?
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6">
                                <Link
                                    href="https://secure.splitwise.com/oauth_clients"
                                    target="_blank"
                                    className="w-full flex justify-center items-center px-4 py-3 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-xl text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    Get Keys from Splitwise
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
