import React from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Settings,
  Bell,
  MapPin,
  Clock,
  AlertCircle,
  MessageSquare,
  Heart,
  CheckCircle2
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();

  const { data: userComplaints, isLoading } = useQuery({
    queryKey: ['userComplaints', user?.id],
    queryFn: async () => {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/complaints?userId=${user?.id}`
      );
      return res.data.complaints;
    },
    enabled: !!user?.id
  });

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/notifications`);
      return res.data.notifications;
    },
    enabled: !!user?.id
  });

  const unreadCount = notificationsData?.filter(n => !n.isRead).length || 0;

  const stats = [
    {
      label: 'Reports Filed',
      value: userComplaints?.length || 0,
      color: 'text-primary'
    },
    {
      label: 'Resolved',
      value: userComplaints?.filter(c => c.status === 'Resolved').length || 0,
      color: 'text-green-500'
    },
    {
      label: 'Times Verified',
      value: userComplaints?.reduce((acc, c) => acc + (c.verificationCount || 0), 0) || 0,
      color: 'text-secondary'
    },
    {
      label: 'Community Karma',
      value: userComplaints?.reduce((acc, c) => acc + (c.likes?.length || 0), 0) || 0,
      color: 'text-accent'
    },
  ];

  return (
    <div className="space-y-12 pb-20">

      {/* Profile Header */}
      <section className="flex flex-col md:flex-row items-center gap-8 glass-card p-10 border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full" />

        <div className="relative">
          <div className="w-32 h-32 rounded-full border-4 border-primary/30 p-1 ring-8 ring-primary/5 overflow-hidden bg-primary/10 flex items-center justify-center">
            {user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt={user.name}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <span className="text-5xl font-black text-primary">
                {user?.name?.charAt(0) || 'N'}
              </span>
            )}
          </div>
          <div className="absolute bottom-1 right-1 w-8 h-8 bg-green-500 rounded-full border-4 border-background flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full animate-ping" />
          </div>
        </div>

        <div className="flex-1 text-center md:text-left space-y-2">
          <h1 className="text-4xl font-black tracking-tighter">{user?.name || 'Nagrik User'}</h1>
          <div className="flex items-center justify-center md:justify-start gap-4 text-gray-500 font-bold uppercase text-xs tracking-widest">
            <span className="flex items-center gap-1">
              <MapPin size={14} /> Mumbai, MH
            </span>
            <span className="w-1 h-1 bg-gray-700 rounded-full" />
            <span className="text-primary capitalize">{user?.role || 'citizen'} Agent</span>
          </div>
          <p className="text-gray-400 font-medium max-w-xl">
            Active citizen since May 2026. Dedicated to improving local infrastructure and community safety.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            to="/settings"
            className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all"
          >
            <Settings size={20} className="text-gray-400" />
          </Link>
          <Link
            to="/notifications"
            className="p-3 bg-primary/10 hover:bg-primary/20 rounded-2xl border border-primary/20 transition-all relative"
          >
            <Bell size={20} className="text-primary" />
            {unreadCount > 0 && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-[10px] font-black text-white">{unreadCount}</span>
              </div>
            )}
          </Link>
        </div>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 border-white/5 group hover:border-primary/20 transition-all"
          >
            <div className={`text-4xl font-black mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Reports Section */}
      <section className="space-y-6">
        <h2 className="text-2xl font-black tracking-tighter flex items-center gap-3">
          <Clock className="text-primary" /> My Recent Activity
        </h2>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-white/5 animate-pulse rounded-3xl" />
            ))}
          </div>
        ) : !userComplaints?.length ? (
          <div className="glass-card p-20 text-center border-white/5 bg-white/[0.02]">
            <AlertCircle className="mx-auto text-gray-700 mb-4" size={48} />
            <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">
              No reports filed yet
            </p>
            <Link
              to="/report"
              className="text-primary font-black mt-2 hover:underline block"
            >
              Start your first report →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {userComplaints.map((report, i) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-6 border-white/5 hover:border-primary/20 transition-all flex flex-col md:flex-row items-center gap-6 group"
              >
                <div className="w-full md:w-40 h-24 rounded-2xl overflow-hidden border border-white/5 bg-white/5 flex items-center justify-center">
                  {report.media?.[0]?.url ? (
                    <img
                      src={report.media[0].url}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      alt={report.title}
                    />
                  ) : (
                    <MapPin size={24} className="text-gray-600" />
                  )}
                </div>

                <div className="flex-1 space-y-1 w-full text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black bg-white/5 px-2 py-0.5 rounded border border-white/10 text-gray-400 uppercase tracking-widest">
                      {report.complaintId}
                    </span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                      {report.category}
                    </span>
                  </div>
                  <h3 className="text-lg font-black">{report.title}</h3>
                  <div className="flex items-center gap-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest flex-wrap">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {new Date(report.created_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare size={12} /> {report.comments?.length || 0} Comments
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart size={12} /> {report.likes?.length || 0} Boosts
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 size={12} /> {report.verificationCount || 0} Verified
                    </span>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col items-center gap-4 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/5 md:pl-8">
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] w-full text-center border ${report.status === 'Resolved'
                      ? 'bg-green-500/10 text-green-500 border-green-500/20'
                      : report.status === 'Pending'
                        ? 'bg-orange-500/10 text-orange-500 border-orange-500/20'
                        : report.status === 'In Review'
                          ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                          : 'bg-red-500/10 text-red-500 border-red-500/20'
                    }`}>
                    {report.status}
                  </div>
                  <Link
                    to={`/complaint/${report.complaintId}`}
                    className="text-gray-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest whitespace-nowrap"
                  >
                    View Details →
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;