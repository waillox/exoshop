import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
    Settings as SettingsIcon, Globe, Lock, Bell,
    Shield, CreditCard, Database, Terminal,
    Save, RefreshCcw, ChevronRight, User,
    Mail, Smartphone, Languages, Moon, Sun,
    Eye, EyeOff, Key, Server, Cloud, Cpu
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button, Input } from '../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

export const Settings = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [saving, setSaving] = useState(false);

    const tabs = [
        { id: 'general', label: 'General', icon: Globe },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'api', label: 'API & Webhooks', icon: Terminal },
        { id: 'billing', label: 'Billing', icon: CreditCard },
    ];

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            toast.success('Configuration synced successfully');
        }, 1200);
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                        System Configuration
                    </h1>
                    <p className="text-zinc-500 text-sm font-medium mt-1">
                        Control the global parameters and security protocols of ExoShop.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" size="md">
                        <RefreshCcw className="w-4 h-4 mr-2" /> Reset Node
                    </Button>
                    <Button variant="primary" size="md" onClick={handleSave} loading={saving}>
                        <Save className="w-4 h-4 mr-2" /> Save Changes
                    </Button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Tabs */}
                <div className="lg:w-64 flex flex-col gap-1.5">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-left",
                                activeTab === tab.id
                                    ? "bg-white text-black shadow-[0_10px_30px_rgba(255,255,255,0.1)]"
                                    : "text-zinc-500 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {activeTab === 'general' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <Card className="bg-[#080808] border-white/5 overflow-hidden">
                                <CardHeader className="p-8 border-b border-white/5">
                                    <CardTitle className="text-lg font-black text-white tracking-tighter uppercase">Store Identity</CardTitle>
                                </CardHeader>
                                <CardContent className="p-8 space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <Input label="Store Name" defaultValue="ExoShop Premium" />
                                        <Input label="Public Email" defaultValue="ops@exoshop.io" />
                                        <Input label="Support Phone" defaultValue="+1 (555) 000-0000" />
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-1">Store Language</label>
                                            <select className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 transition-all appearance-none cursor-pointer">
                                                <option>English (Universal)</option>
                                                <option>French (Regional)</option>
                                                <option>Spanish (Regional)</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-400 border border-white/5">
                                                <Moon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-white uppercase tracking-tight">System Appearance</p>
                                                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Force dark-mode aesthetics across all terminals.</p>
                                            </div>
                                        </div>
                                        <div className="w-12 h-6 bg-emerald-500 rounded-full p-1 cursor-pointer">
                                            <div className="w-4 h-4 bg-black rounded-full ml-auto shadow-sm" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-[#080808] border-white/5">
                                <CardHeader className="p-8 border-b border-white/5">
                                    <CardTitle className="text-lg font-black text-white tracking-tighter uppercase">Regional Settings</CardTitle>
                                </CardHeader>
                                <CardContent className="p-8 space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <Input label="Base Currency" defaultValue="USD ($)" />
                                        <Input label="Timezone" defaultValue="UTC-0 (GMT)" />
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}

                    {activeTab === 'security' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <Card className="bg-[#080808] border-white/5">
                                <CardHeader className="p-8 border-b border-white/5">
                                    <CardTitle className="text-lg font-black text-white tracking-tighter uppercase">Access Security</CardTitle>
                                </CardHeader>
                                <CardContent className="p-8 space-y-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all cursor-pointer">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                                                    <Lock className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-white uppercase tracking-tight">Two-Factor Auth</p>
                                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Add an extra layer of biometric or token protection.</p>
                                                </div>
                                            </div>
                                            <Badge variant="success">Active</Badge>
                                        </div>

                                        <div className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.04] transition-all cursor-pointer">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20">
                                                    <Key className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-white uppercase tracking-tight">Passkey Nodes</p>
                                                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Manage hardware security keys (Yubikey, etc.)</p>
                                                </div>
                                            </div>
                                            <Button variant="outline" size="sm">Modify</Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-red-500/[0.02] border-red-500/20">
                                <CardContent className="p-8 space-y-4">
                                    <h3 className="text-sm font-black text-red-500 uppercase tracking-widest">Danger Protocol</h3>
                                    <p className="text-xs text-zinc-500 font-medium">Be cautious: These actions are irreversible and will affect the main node availability.</p>
                                    <div className="flex gap-4">
                                        <Button variant="outline" size="sm" className="border-red-500/50 text-red-500 hover:bg-red-500/10 uppercase font-black text-[10px]">Flush Cache</Button>
                                        <Button variant="primary" size="sm" className="bg-red-500 hover:bg-red-600 text-white border-none uppercase font-black text-[10px]">Purge All Session Data</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}

                    {activeTab === 'api' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <Card className="bg-[#080808] border-white/5 overflow-hidden">
                                <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between">
                                    <CardTitle className="text-lg font-black text-white tracking-tighter uppercase">Environment Credentials</CardTitle>
                                    <Button variant="outline" size="sm">
                                        <Plus className="w-4 h-4 mr-2" /> New Key
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="divide-y divide-white/5">
                                        {[1, 2].map((i) => (
                                            <div key={i} className="p-6 flex items-center justify-between group hover:bg-white/[0.01] transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-500">
                                                        <Server className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-white uppercase tracking-tight">Production API Key {i}</p>
                                                        <p className="text-[10px] text-zinc-600 font-mono mt-1">sk-exo-••••••••••••••••</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                                    <button className="p-2 rounded-lg bg-white/5 text-zinc-400 hover:text-white"><Eye className="w-4 h-4" /></button>
                                                    <button className="p-2 rounded-lg bg-red-500/5 text-zinc-700 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-blue-500/[0.02] border-blue-500/10">
                                <CardContent className="p-8 flex items-center gap-6">
                                    <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                                        <Cloud className="w-8 h-8" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-md font-black text-white uppercase tracking-tighter">Webhook Bridge</h3>
                                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Connect your node to external systems like Slack, Discord or custom CRM pipelines.</p>
                                    </div>
                                    <Button variant="primary" size="md">Configure Webhooks</Button>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Plus = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
);

const Trash2 = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
);
