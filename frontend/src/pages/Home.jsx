import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Trash2,
  Lightbulb,
  Droplets,
  Truck,
  Map as MapIcon,
  MapPin,
  Users,
  Radio,
  PlusSquare,
  ShieldCheck,
  Zap,
  Heart,
  MessageSquare,
  Navigation,
  Activity
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';

const categoryDefs = [
  { id: 'ROADS', name: 'Potholes', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { id: 'WASTE', name: 'Garbage', icon: Trash2, color: 'text-green-500', bg: 'bg-green-500/10' },
  { id: 'ELEC', name: 'Streetlights', icon: Lightbulb, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
  { id: 'WATER', name: 'Water Leakage', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { id: 'WASTE', name: 'Illegal Dumping', icon: Truck, color: 'text-red-500', bg: 'bg-red-500/10' },
  { id: 'TRAFFIC', name: 'Traffic Problems', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

const Home = () => {
  const { data: allComplaints } = useQuery({
    queryKey: ['allComplaints'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/complaints`, { params: { limit: 6 } });
      return res.data.complaints;
    },
    staleTime: 30000,
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false
  });

  const getCategoryCount = (id) =>
    allComplaints?.filter(c => c.category === id).length || 0;

  const resolvedCount = allComplaints?.filter(c => c.status === 'Resolved').length || 0;
  const totalCount = allComplaints?.length || 0;

  // Latest 3 for the ticker
  const latestThree = allComplaints?.slice(0, 3) || [];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-20 w-[600px] h-[600px] bg-primary/10 blur-[150px] rounded-full z-0"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 space-y-8"
        >
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.3em] uppercase text-primary-glow animate-glow">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            Live Civic Network Active
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] max-w-5xl mx-auto">
            Reporting <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
              Redefined.
            </span>
          </h1>

          <p className="text-gray-400 font-medium max-w-2xl mx-auto text-xl leading-relaxed">
            Nagrik uses AI and Geo-spatial intelligence to bridge the gap between citizens and local governance. Fast, transparent, and social.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6">
            <Link to="/report" className="btn-primary flex items-center gap-3 py-4 px-8 text-lg group">
              Report Incident <PlusSquare size={22} className="group-hover:rotate-90 transition-transform duration-500" />
            </Link>
            <Link to="/dashboard" className="btn-secondary flex items-center gap-3 py-4 px-8 text-lg border-white/5 hover:border-white/20">
              My Dashboard <MapIcon size={22} />
            </Link>
          </div>
        </motion.div>

        {/* Real-time Ticker — real data */}
        <div className="mt-20 glass-card px-8 py-4 border-white/5 flex items-center gap-8 overflow-hidden max-w-4xl w-full">
          <div className="flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest whitespace-nowrap">
            <Activity size={16} /> Latest:
          </div>
          <div className="flex-1 flex gap-10">
            {latestThree.length > 0 ? latestThree.map((c, i) => (
              <div key={i} className="text-xs font-bold text-gray-500 whitespace-nowrap">
                {c.title} at <span className="text-white">{c.address?.split(',')[0] || 'Unknown'}</span>
              </div>
            )) : (
              <div className="text-xs font-bold text-gray-500">No reports yet — be the first!</div>
            )}
          </div>
        </div>
      </section>

      {/* Issue Categories — real counts */}
      <section className="space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black tracking-tighter italic">Issue Categories</h2>
          <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.4em]">Visual Identification System</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {categoryDefs.map((cat, i) => (
            <Link to={`/report`} key={i}>
              <motion.div
                whileHover={{ y: -12, scale: 1.02 }}
                className="glass-card p-8 border-white/5 text-center group cursor-pointer hover:border-primary/40 transition-all relative overflow-hidden"
              >
                <div className={`w-16 h-16 mx-auto rounded-2xl ${cat.bg} ${cat.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-black/20`}>
                  <cat.icon size={32} />
                </div>
                <h3 className="font-black text-lg mb-1 tracking-tight">{cat.name}</h3>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  {getCategoryCount(cat.id)} Reports
                </p>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      {/* Nearby Alerts Feature Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center py-20 border-y border-white/5">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <h2 className="text-5xl font-black tracking-tighter leading-tight">
              Nearby <br />
              <span className="text-secondary-glow">Citizen Alerts.</span>
            </h2>
            <p className="text-gray-400 font-medium text-lg max-w-lg leading-relaxed">
              Our Geofencing engine automatically notifies you of issues within a 5km radius. Join the community effort to verify and track progress in your area.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { title: 'Radius Detection', desc: 'Automatic 1-5km geofencing for local reports.', icon: Navigation },
              { title: 'Social Verification', desc: 'Upvote and confirm issues to increase priority.', icon: Users },
              { title: 'Real-time Updates', desc: 'Instant push notifications for status changes.', icon: Radio },
            ].map((f, i) => (
              <div key={i} className="flex gap-4">
                <div className="mt-1 text-secondary"><f.icon size={20} /></div>
                <div>
                  <h4 className="font-black text-sm uppercase tracking-widest">{f.title}</h4>
                  <p className="text-gray-500 text-sm font-medium">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="glass-card p-4 border-white/10 aspect-video overflow-hidden relative group">
            <img
              src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop"
              className="w-full h-full object-cover rounded-2xl opacity-40 group-hover:scale-105 transition-transform duration-1000"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <div className="w-24 h-24 bg-primary/20 rounded-full animate-ping absolute -inset-0" />
                <div className="w-24 h-24 bg-primary/40 rounded-full animate-pulse absolute -inset-0" />
                <div className="relative w-24 h-24 bg-primary rounded-full flex items-center justify-center shadow-2xl shadow-primary/50">
                  <MapPin size={40} />
                </div>
              </div>
            </div>
          </div>

          {allComplaints?.length > 0 && (
            <motion.div
              initial={{ x: 50, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-8 -right-8 glass-card p-6 border-white/20 shadow-2xl w-64 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Latest Alert</span>
                <span className="text-[8px] font-bold text-gray-500">JUST NOW</span>
              </div>
              <div className="text-xs font-black">{allComplaints[0]?.title}</div>
              <div className="text-[10px] text-gray-400">{allComplaints[0]?.address?.split(',')[0]}</div>
              <div className="flex gap-2">
                <Link to={`/complaint/${allComplaints[0]?.complaintId}`} className="flex-1 bg-primary py-2 rounded-lg text-[10px] font-black uppercase text-center">View</Link>
                <button className="flex-1 bg-white/5 py-2 rounded-lg text-[10px] font-black uppercase">Ignore</button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* Community Feed — real data */}
      <section className="space-y-12">
        <div className="flex flex-col md:flex-row items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tighter">Community Pulse</h2>
            <p className="text-gray-500 font-bold uppercase text-[10px] tracking-[0.4em]">
              {totalCount} issues reported in your city
            </p>
          </div>
          <Link to="/dashboard" className="btn-secondary text-xs uppercase tracking-widest font-black py-3 px-6">
            View Full Feed →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allComplaints?.slice(0, 6).map((item, i) => (
            <Link
              to={`/complaint/${item.complaintId}`}
              key={item.id}
              aria-label={`View full report: ${item.title}`}
              className="block h-full rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card h-full overflow-hidden border-white/5 group hover:border-primary/40 hover:-translate-y-1 transition-all cursor-pointer"
              >
              <div className="h-56 relative overflow-hidden">
                <img
                  src={item.media?.[0]?.url || 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop'}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 glass-card px-3 py-1 text-[10px] font-black uppercase text-white/90 border-white/10">
                  {item.priority}
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black to-transparent">
                  <div className="flex items-center gap-2 text-[10px] font-black text-primary-glow uppercase tracking-tighter">
                    <MapPin size={12} /> {item.address?.split(',')[0] || 'Unknown Location'}
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-white/10 border border-white/20 overflow-hidden">
                    {item.user?.profilePhoto && (
                      <img src={item.user.profilePhoto} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    {item.user?.name || 'Anonymous'}
                  </span>
                </div>
                <h3 className="text-xl font-black group-hover:text-primary transition-colors line-clamp-1">
                  {item.title}
                </h3>
                <p className="text-gray-500 text-sm font-medium line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5 text-xs font-black text-gray-500">
                      <Heart size={16} /> {item.likes?.length || 0}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs font-black text-gray-500">
                      <MessageSquare size={16} /> {item.comments?.length || 0}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase text-primary tracking-widest">
                    {item.status} · VIEW DETAILS
                  </span>
                </div>
              </div>
              </motion.div>
            </Link>
          ))}

          {!allComplaints?.length && [1, 2, 3].map(i => (
            <div key={i} className="h-96 bg-white/5 rounded-3xl animate-pulse" />
          ))}

          {allComplaints?.length === 0 && (
            <div className="col-span-3 text-center py-20 text-gray-500">
              <p className="font-black text-xl mb-4">No reports yet!</p>
              <Link to="/report" className="btn-primary">Be the first to report an issue →</Link>
            </div>
          )}
        </div>
      </section>

      {/* Real Impact Stats */}
      <section className="glass-card p-12 border-white/5 text-center bg-gradient-to-br from-primary/10 via-transparent to-secondary/10">
        <h2 className="text-4xl font-black tracking-tighter mb-12 italic">City Impact</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Total Reports', value: totalCount, icon: Users },
            { label: 'Resolved', value: resolvedCount, icon: ShieldCheck },
            { label: 'Active Issues', value: totalCount - resolvedCount, icon: Activity },
            { label: 'Resolution Rate', value: totalCount > 0 ? `${Math.round((resolvedCount / totalCount) * 100)}%` : '0%', icon: Zap },
          ].map((s, i) => (
            <div key={i} className="space-y-2">
              <div className="text-4xl font-black text-white">{s.value}</div>
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="pt-20 border-t border-white/5 text-center space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center font-black text-2xl">N</div>
          <div className="text-2xl font-black tracking-tighter">NAGRIK</div>
          <p className="text-gray-500 font-medium max-w-md">
            The modern standard for civic intelligence and community action. Built for the cities of tomorrow.
          </p>
        </div>
        <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest pb-10">
          © 2026 Nagrik Platform • Mumbai Pilot Phase • Secured by Enterprise Auth
        </div>
      </footer>
    </div>
  );
};

export default Home;