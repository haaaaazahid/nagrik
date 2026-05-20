import React from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Bell, Heart, MessageSquare, CheckCircle2,
    Activity, CheckCheck, Shield, MapPin, Clock
} from 'lucide-react';

const iconMap = {
    like: { icon: Heart, color: 'text-red-500', bg: 'bg-red-500/10' },
    comment: { icon: MessageSquare, color: 'text-primary', bg: 'bg-primary/10' },
    verify: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    status: { icon: Activity, color: 'text-secondary', bg: 'bg-secondary/10' },
    default: { icon: Bell, color: 'text-gray-500', bg: 'bg-white/10' }
};

const Notifications = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const { data: notificationsData, isLoading: loadingNotifs } = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/notifications`);
            return res.data.notifications;
        }
    });

    // Fetch recent reports from OTHER users to verify
    const { data: recentReports, isLoading: loadingReports } = useQuery({
        queryKey: ['recentReports'],
        queryFn: async () => {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/complaints`);
            // Filter out the logged-in user's own reports
            return res.data.complaints?.filter(c => c.userId !== user?.id).slice(0, 10) || [];
        },
        enabled: !!user?.id
    });

    const markAllReadMutation = useMutation({
        mutationFn: async () => {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/users/notifications/read-all`);
        },
        onSuccess: () => queryClient.invalidateQueries(['notifications'])
    });

    const markReadMutation = useMutation({
        mutationFn: async (id) => {
            await axios.put(`${import.meta.env.VITE_API_BASE_URL}/users/notifications/${id}/read`);
        },
        onSuccess: () => queryClient.invalidateQueries(['notifications'])
    });

    const verifyMutation = useMutation({
        mutationFn: async (complaintId) => {
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/complaints/${complaintId}/verify`);
        },
        onSuccess: () => queryClient.invalidateQueries(['recentReports'])
    });

    const notifications = notificationsData || [];
    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div className="max-w-3xl mx-auto space-y-10 pb-20">

            {/* My Notifications */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-black tracking-tighter">Notifications</h1>
                        <p className="text-gray-500 font-bold uppercase text-xs tracking-widest mt-1">
                            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                        </p>
                    </div>
                    {unreadCount > 0 && (
                        <button
                            onClick={() => markAllReadMutation.mutate()}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest text-gray-400 hover:text-white hover:border-white/20 transition-all"
                        >
                            <CheckCheck size={14} /> Mark all read
                        </button>
                    )}
                </div>

                {loadingNotifs ? (
                    <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 bg-white/5 animate-pulse rounded-3xl" />)}</div>
                ) : notifications.length === 0 ? (
                    <div className="glass-card p-12 text-center border-white/5">
                        <Bell className="mx-auto text-gray-700 mb-4" size={40} />
                        <p className="text-gray-500 font-black uppercase tracking-widest text-sm">No notifications yet</p>
                        <p className="text-gray-600 text-xs mt-2">You'll be notified when someone interacts with your reports</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {notifications.map((notif, i) => {
                            const config = iconMap[notif.type] || iconMap.default;
                            const Icon = config.icon;
                            return (
                                <motion.div
                                    key={notif.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    onClick={() => !notif.isRead && markReadMutation.mutate(notif.id)}
                                    className={`glass-card p-5 border-white/5 flex items-start gap-4 cursor-pointer transition-all hover:border-primary/20 ${!notif.isRead ? 'border-primary/20 bg-primary/5' : ''}`}
                                >
                                    <div className={`p-3 rounded-2xl flex-shrink-0 ${config.bg}`}>
                                        <Icon size={20} className={config.color} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="font-black text-sm text-white">{notif.title}</p>
                                                <p className="text-xs text-gray-400 font-medium mt-0.5">{notif.message}</p>
                                            </div>
                                            {!notif.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />}
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">
                                                {new Date(notif.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Reports from other citizens to verify */}
            <div className="space-y-6">
                <div>
                    <h2 className="text-2xl font-black tracking-tighter flex items-center gap-3">
                        <Shield className="text-primary" size={24} /> Help Verify Reports
                    </h2>
                    <p className="text-gray-500 font-bold uppercase text-xs tracking-widest mt-1">
                        Reports by other citizens that need community verification
                    </p>
                </div>

                {loadingReports ? (
                    <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-24 bg-white/5 animate-pulse rounded-3xl" />)}</div>
                ) : recentReports?.length === 0 ? (
                    <div className="glass-card p-12 text-center border-white/5">
                        <Shield className="mx-auto text-gray-700 mb-4" size={40} />
                        <p className="text-gray-500 font-black uppercase tracking-widest text-sm">No reports to verify</p>
                        <p className="text-gray-600 text-xs mt-2">When other citizens file reports, they'll appear here</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {recentReports?.map((report, i) => (
                            <motion.div
                                key={report.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="glass-card p-5 border-white/5 hover:border-primary/20 transition-all"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20 uppercase tracking-widest">
                                                {report.category}
                                            </span>
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${report.status === 'Resolved' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                                    'bg-orange-500/10 text-orange-500 border border-orange-500/20'
                                                }`}>{report.status}</span>
                                        </div>
                                        <h3 className="font-black text-white text-base mb-1">{report.title}</h3>
                                        <p className="text-xs text-gray-400 line-clamp-2 mb-2">{report.description}</p>
                                        <div className="flex items-center gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                            <span className="flex items-center gap-1"><MapPin size={10} /> {report.address?.split(',')[0] || 'Unknown'}</span>
                                            <span className="flex items-center gap-1"><CheckCircle2 size={10} /> {report.verificationCount || 0} verified</span>
                                            <span className="flex items-center gap-1"><Clock size={10} /> {new Date(report.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => verifyMutation.mutate(report.complaintId)}
                                            disabled={verifyMutation.isPending}
                                            className="px-4 py-2 bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/30 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50 flex items-center gap-1"
                                        >
                                            <Shield size={12} /> Verify
                                        </button>
                                        <Link
                                            to={`/complaint/${report.complaintId}`}
                                            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center"
                                        >
                                            View
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;