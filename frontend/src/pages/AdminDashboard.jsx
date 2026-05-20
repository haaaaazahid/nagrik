import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  FileText, 
  Users as UsersIcon, 
  AlertTriangle,
  TrendingUp,
  Filter,
  Download,
  Search,
  MoreVertical,
  CheckCircle2,
  Clock,
  XCircle
} from 'lucide-react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const COLORS = ['#8b5cf6', '#06b6d4', '#f97316', '#10b981', '#ef4444'];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const queryClient = useQueryClient();

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ['places', 'visualization'],
  });

  const { data: stats } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/admin/stats`);
      return res.data;
    }
  });

  const { data: complaints } = useQuery({
    queryKey: ['adminComplaints'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/complaints`);
      return res.data.complaints;
    }
  });

  const { data: heatmapData } = useQuery({
    queryKey: ['heatmapData'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/admin/heatmap`);
      return res.data.complaints;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/complaints/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['adminComplaints']);
    }
  });

  const sidebarItems = [
    { id: 'overview', name: 'Overview', icon: LayoutDashboard },
    { id: 'map', name: 'Live Map', icon: MapIcon },
    { id: 'reports', name: 'Report Feed', icon: FileText },
    { id: 'users', name: 'User Management', icon: UsersIcon },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 min-h-[80vh]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 space-y-2">
        {sidebarItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${
              activeTab === item.id 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'bg-white/5 text-gray-500 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/5'
            }`}
          >
            <item.icon size={20} />
            {item.name}
          </button>
        ))}
        
        <div className="pt-8 px-6">
          <div className="text-[10px] font-black text-gray-600 uppercase tracking-[0.2em] mb-4">Quick Actions</div>
          <button className="w-full btn-secondary text-xs py-3 flex items-center justify-center gap-2">
            <Download size={14} /> Export CSV
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 space-y-8">
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter capitalize">{activeTab} Center</h1>
            <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest">Nagrik Administrative Intelligence v1.0</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input 
                type="text" 
                placeholder="Search systems..." 
                className="bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/50 w-full" 
              />
            </div>
            <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-gray-400">
              <Filter size={18} />
            </button>
          </div>
        </header>

        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
             {/* Key Metrics */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: 'Unresolved', value: stats.pendingComplaints, color: 'text-orange-500', icon: Clock },
                  { label: 'Resolved (Last 24h)', value: stats.resolvedComplaints || '0', color: 'text-green-500', icon: CheckCircle2 },
                  { label: 'Citizen Growth', value: '+18%', color: 'text-primary', icon: TrendingUp },
                ].map((m, i) => (
                  <div key={i} className="glass-card p-6 border-white/5 flex items-center justify-between group overflow-hidden">
                    <div>
                      <div className="text-3xl font-black mb-1">{m.value}</div>
                      <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{m.label}</div>
                    </div>
                    <m.icon className={`${m.color} opacity-20 group-hover:opacity-100 transition-opacity`} size={40} />
                  </div>
                ))}
             </div>

             {/* Charts */}
             <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div className="glass-card p-8 border-white/5 h-[400px]">
                  <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <TrendingUp size={16} className="text-primary" /> Daily Incident Volume
                  </h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.dailyStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                      <XAxis dataKey="date" stroke="#555" fontSize={10} />
                      <YAxis stroke="#555" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#16161a', border: '1px solid #333', borderRadius: '12px', fontSize: '12px' }} />
                      <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} dot={{ fill: '#8b5cf6', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass-card p-8 border-white/5 h-[400px]">
                  <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-secondary" /> Category Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.categoryStats}
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="category"
                      >
                        {stats.categoryStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#16161a', border: '1px solid #333', borderRadius: '12px', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'reports' && complaints && (
          <div className="glass-card overflow-hidden border-white/5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">ID / Date</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Issue</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Category</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-xs font-black text-white">{c.complaintId}</div>
                      <div className="text-[10px] font-bold text-gray-600">{new Date(c.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-black text-white max-w-[200px] truncate">{c.title}</div>
                      <div className="text-[10px] font-bold text-gray-500">{c.address?.split(',')[0]}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black bg-primary/10 text-primary-glow px-2 py-1 rounded border border-primary/20">
                        {c.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={c.status}
                        onChange={(e) => updateStatusMutation.mutate({ id: c.complaintId, status: e.target.value })}
                        className="bg-transparent text-[10px] font-black uppercase tracking-widest focus:outline-none cursor-pointer"
                      >
                        <option value="Pending" className="bg-background">Pending</option>
                        <option value="In Review" className="bg-background">In Review</option>
                        <option value="Resolved" className="bg-background">Resolved</option>
                        <option value="Rejected" className="bg-background">Rejected</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 hover:bg-white/5 rounded-lg text-gray-500 transition-colors">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'map' && heatmapData && (
          <div className="glass-card h-[600px] border-white/10 overflow-hidden relative">
             {isLoaded ? (
               <GoogleMap
                 mapContainerStyle={{ width: '100%', height: '100%' }}
                 center={{ lat: 21.1458, lng: 79.0882 }}
                 zoom={12}
                 options={{
                   disableDefaultUI: true,
                   styles: options.styles
                 }}
               >
                 {heatmapData.map((c, i) => (
                   <Marker 
                      key={i} 
                      position={{ lat: parseFloat(c.latitude), lng: parseFloat(c.longitude) }} 
                      icon={{
                        url: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
                        scaledSize: { width: 30, height: 30 }
                      }}
                   />
                 ))}
               </GoogleMap>
             ) : (
               <div className="w-full h-full bg-white/5 animate-pulse flex items-center justify-center text-gray-500 font-black">INITIALIZING SYSTEMS...</div>
             )}
             <div className="absolute top-6 left-6 flex flex-col gap-2">
                <div className="glass-card px-4 py-2 text-[10px] font-black uppercase tracking-widest border-white/5 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500" /> Active Issues
                </div>
                <div className="glass-card px-4 py-2 text-[10px] font-black uppercase tracking-widest border-white/5 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" /> Resolved Zones
                </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

const options = {
  styles: [
    { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
    { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#212121" }] },
    { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
  ]
};

export default AdminDashboard;
