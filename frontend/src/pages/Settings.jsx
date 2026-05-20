import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { User, Bell, Shield, LogOut, Save } from 'lucide-react';

const Toggle = ({ value, onChange }) => (
    <button
        onClick={() => onChange(!value)}
        className={`w-12 h-6 rounded-full transition-all relative flex-shrink-0 ${value ? 'bg-primary' : 'bg-white/10'}`}
    >
        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
    </button>
);

const Settings = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const [profileForm, setProfileForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        city: 'Mumbai, MH',
        bio: 'Active citizen dedicated to improving local infrastructure.'
    });

    const [notifications, setNotifications] = useState({
        newReports: true,
        comments: true,
        likes: true,
        statusUpdates: true,
        nearbyAlerts: true,
        emailDigest: false
    });

    const [privacy, setPrivacy] = useState({
        showProfile: true,
        showActivity: true,
        allowLocation: true
    });

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/users/profile`, {
                name: profileForm.name
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error('Save failed:', err);
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'privacy', label: 'Privacy', icon: Shield },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            <div>
                <h1 className="text-4xl font-black tracking-tighter">Settings</h1>
                <p className="text-gray-500 font-bold uppercase text-xs tracking-widest mt-1">
                    Manage your account preferences
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                {/* Sidebar */}
                <div className="space-y-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${activeTab === tab.id
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                    : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/5'
                                }`}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                        </button>
                    ))}

                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 mt-4"
                    >
                        <LogOut size={18} /> Log Out
                    </button>
                </div>

                {/* Content */}
                <div className="lg:col-span-3 space-y-6">

                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-8 border-white/5 space-y-6"
                        >
                            <h2 className="text-xl font-black tracking-tighter">Profile Information</h2>

                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-full border-4 border-primary/30 overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    {user?.profilePhoto ? (
                                        <img src={user.profilePhoto} className="w-full h-full object-cover" alt="" />
                                    ) : (
                                        <span className="text-3xl font-black text-primary">{user?.name?.charAt(0) || 'N'}</span>
                                    )}
                                </div>
                                <div>
                                    <p className="font-black text-white">{user?.name}</p>
                                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">{user?.role} · Nagrik Platform</p>
                                    <p className="text-xs text-gray-600 mt-1">Profile photo synced from Google</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Display Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.name}
                                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        value={profileForm.email}
                                        disabled
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-gray-500 font-semibold cursor-not-allowed"
                                    />
                                    <p className="text-xs text-gray-600 mt-1 ml-1">Email is managed by Google</p>
                                </div>

                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">City</label>
                                    <input
                                        type="text"
                                        value={profileForm.city}
                                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">Bio</label>
                                    <textarea
                                        value={profileForm.bio}
                                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                                        rows={3}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleSaveProfile}
                                disabled={saving}
                                className="btn-primary flex items-center gap-2 disabled:opacity-50"
                            >
                                {saving ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : saved ? '✅ Saved!' : (
                                    <><Save size={16} /> Save Changes</>
                                )}
                            </button>
                        </motion.div>
                    )}

                    {/* Notifications Tab */}
                    {activeTab === 'notifications' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-8 border-white/5 space-y-6"
                        >
                            <h2 className="text-xl font-black tracking-tighter">Notification Preferences</h2>
                            <div className="space-y-4">
                                {[
                                    { key: 'newReports', label: 'New reports near me', desc: 'Get notified when issues are reported in your area' },
                                    { key: 'comments', label: 'Comments on my reports', desc: 'When someone comments on your report' },
                                    { key: 'likes', label: 'Boosts on my reports', desc: 'When someone boosts your report' },
                                    { key: 'statusUpdates', label: 'Status updates', desc: 'When your report status changes' },
                                    { key: 'nearbyAlerts', label: 'Nearby alerts', desc: 'Emergency issues within 5km radius' },
                                    { key: 'emailDigest', label: 'Weekly email digest', desc: 'Summary of activity in your area' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 bg-white/[0.03] rounded-2xl border border-white/5">
                                        <div>
                                            <div className="font-black text-sm text-white">{item.label}</div>
                                            <div className="text-xs text-gray-500 font-medium">{item.desc}</div>
                                        </div>
                                        <Toggle
                                            value={notifications[item.key]}
                                            onChange={(v) => setNotifications(prev => ({ ...prev, [item.key]: v }))}
                                        />
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Privacy Tab */}
                    {activeTab === 'privacy' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-card p-8 border-white/5 space-y-6"
                        >
                            <h2 className="text-xl font-black tracking-tighter">Privacy & Security</h2>
                            <div className="space-y-4">
                                {[
                                    { key: 'showProfile', label: 'Public profile', desc: 'Allow others to see your profile and reports' },
                                    { key: 'showActivity', label: 'Show activity', desc: 'Display your comments and boosts publicly' },
                                    { key: 'allowLocation', label: 'Location services', desc: 'Allow Nagrik to use your location for nearby alerts' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 bg-white/[0.03] rounded-2xl border border-white/5">
                                        <div>
                                            <div className="font-black text-sm text-white">{item.label}</div>
                                            <div className="text-xs text-gray-500 font-medium">{item.desc}</div>
                                        </div>
                                        <Toggle
                                            value={privacy[item.key]}
                                            onChange={(v) => setPrivacy(prev => ({ ...prev, [item.key]: v }))}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-white/5 space-y-3">
                                <h3 className="text-sm font-black uppercase tracking-widest text-gray-500">Danger Zone</h3>
                                <button className="w-full p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 font-black text-sm uppercase tracking-widest hover:bg-red-500/20 transition-all text-left">
                                    Delete My Account
                                </button>
                            </div>
                        </motion.div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Settings;