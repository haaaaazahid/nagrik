import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  LayoutDashboard, Map as MapIcon, FileText, Users as UsersIcon, 
  AlertTriangle, TrendingUp, Filter, Download, Search, MoreVertical,
  CheckCircle2, Clock, XCircle, Eye, Trash2, Shield, ShieldOff, User
} from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const COLORS = ['#8b5cf6', '#06b6d4', '#f97316', '#10b981', '#ef4444'];

// 3-dot dropdown component
const ActionsDropdown = ({ complaint, onStatusChange, onView }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="p-2 hover:bg-white/10 rounded-lg text-gray-500 transition-colors">
        <MoreVertical size={16} />
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-50 w-44 bg-[#1a1a2e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          <button onClick={() => { onView(complaint.complaintId); setOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-colors text-gray-300">
            <Eye size={14} /> View Details
          </button>
          <button onClick={() => { onStatusChange(complaint.complaintId, 'In Review'); setOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-colors text-blue-400">
            <Clock size={14} /> Mark In Review
          </button>
          <button onClick={() => { onStatusChange(complaint.complaintId, 'Resolved'); setOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-colors text-green-400">
            <CheckCircle2 size={14} /> Mark Resolved
          </button>
          <button onClick={() => { onStatusChange(complaint.complaintId, 'Rejected'); setOpen(false); }}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-colors text-red-400">
            <XCircle size={14} /> Reject
          </button>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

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

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/admin/users`);
      return res.data.users;
    },
    enabled: activeTab === 'users'
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/complaints/${id}/status`, { status });
    },
    onSuccess: () => queryClient.invalidateQueries(['adminComplaints'])
  });

  const toggleAdminMutation = useMutation({
    mutationFn: async ({ userId, role }) => {
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/admin/users/${userId}/role`, { role });
    },
    onSuccess: () => queryClient.invalidateQueries(['adminUsers'])
  });

  const filteredComplaints = complaints?.filter(c =>
    !search || c.title?.toLowerCase().includes(search.toLowerCase()) ||
    c.complaintId?.toLowerCase().includes(search.toLowerCase()) ||
    c.category?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users?.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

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
          <button key={item.id} onClick={() => { setActiveTab(item.id); setSearch(''); }}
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

      {/* Main Content */}
      <main className="flex-1 space-y-8">
        <header className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tighter capitalize">{activeTab} Center</h1>
            <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest">Nagrik Administrative Intelligence v1.0</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
              <input type="text" placeholder="Search systems..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs font-bold outline-none focus:ring-2 focus:ring-primary/50 w-full" />
            </div>
            <button className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-gray-400">
              <Filter size={18} />
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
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
                    <Pie data={stats.categoryStats} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="count" nameKey="category">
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

        {/* REPORTS */}
        {activeTab === 'reports' && (
          <div className="glass-card overflow-hidden border-white/5">
            {!complaints ? (
              <div className="p-12 text-center text-gray-500 font-black uppercase tracking-widest text-xs">Loading reports...</div>
            ) : filteredComplaints?.length === 0 ? (
              <div className="p-12 text-center text-gray-500 font-black uppercase tracking-widest text-xs">No reports found</div>
            ) : (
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
                  {filteredComplaints.map((c) => (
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
                        <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">
                          {c.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select value={c.status}
                          onChange={(e) => updateStatusMutation.mutate({ id: c.complaintId, status: e.target.value })}
                          className="bg-transparent text-[10px] font-black uppercase tracking-widest focus:outline-none cursor-pointer">
                          <option value="Pending" className="bg-[#16161a]">Pending</option>
                          <option value="In Review" className="bg-[#16161a]">In Review</option>
                          <option value="Resolved" className="bg-[#16161a]">Resolved</option>
                          <option value="Rejected" className="bg-[#16161a]">Rejected</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ActionsDropdown
                          complaint={c}
                          onStatusChange={(id, status) => updateStatusMutation.mutate({ id, status })}
                          onView={(id) => navigate(`/complaint/${id}`)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* MAP */}
        {activeTab === 'map' && (
          <div className="glass-card h-[600px] border-white/10 overflow-hidden relative">
            <MapContainer center={[21.1458, 79.0882]} zoom={12} style={{ width: '100%', height: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />
              {heatmapData && heatmapData.map((c, i) => {
                const lat = parseFloat(c.latitude);
                const lng = parseFloat(c.longitude);
                if (isNaN(lat) || isNaN(lng)) return null;
                return <Marker key={i} position={[lat, lng]} />;
              })}
            </MapContainer>
            <div className="absolute top-6 left-6 flex flex-col gap-2 z-[999]">
              <div className="glass-card px-4 py-2 text-[10px] font-black uppercase tracking-widest border-white/5 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500" /> Active Issues
              </div>
              <div className="glass-card px-4 py-2 text-[10px] font-black uppercase tracking-widest border-white/5 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" /> Resolved Zones
              </div>
            </div>
          </div>
        )}

        {/* USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="glass-card overflow-hidden border-white/5">
            {usersLoading ? (
              <div className="p-12 text-center text-gray-500 font-black uppercase tracking-widest text-xs">Loading users...</div>
            ) : !users || users.length === 0 ? (
              <div className="p-12 text-center text-gray-500 font-black uppercase tracking-widest text-xs">No users found</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/5">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">User</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Email</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Role</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Joined</th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers?.map((u) => (
                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {u.profilePhoto
                              ? <img src={u.profilePhoto} className="w-full h-full object-cover" alt="" />
                              : <span className="text-xs font-black text-primary">{u.name?.charAt(0) || 'U'}</span>
                            }
                          </div>
                          <div className="text-sm font-black text-white">{u.name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-gray-400">{u.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-black px-2 py-1 rounded border ${
                          u.role === 'admin'
                            ? 'bg-primary/10 text-primary border-primary/20'
                            : 'bg-white/5 text-gray-400 border-white/10'
                        }`}>
                          {u.role || 'citizen'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-gray-500">
                          {new Date(u.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => toggleAdminMutation.mutate({
                            userId: u.id,
                            role: u.role === 'admin' ? 'citizen' : 'admin'
                          })}
                          disabled={toggleAdminMutation.isPending}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ml-auto disabled:opacity-50 ${
                            u.role === 'admin'
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                              : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20'
                          }`}
                        >
                          {u.role === 'admin' ? <><ShieldOff size={12} /> Revoke Admin</> : <><Shield size={12} /> Make Admin</>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;