import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useAuth } from '../context/AuthContext';
import {
  MapPin, Clock, Shield, CheckCircle2, MessageSquare,
  Heart, Share2, ChevronLeft, Calendar, Send, AlertCircle
} from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ComplaintDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [showComments, setShowComments] = useState(true);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  const { data: complaint, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: async () => {
      const res = await api.get(`/complaints/${id}`);
      return res.data.complaint;
    }
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/complaints/${id}/like`);
      return response.data;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['complaint', id] });
      const previous = queryClient.getQueryData(['complaint', id]);
      const currentlyLiked = Boolean(previous?.likes?.some(like => Number(like.userId) === Number(user?.id)));
      queryClient.setQueryData(['complaint', id], current => {
        if (!current) return current;
        const likes = current.likes || [];
        return {
          ...current,
          likes: currentlyLiked
            ? likes.filter(like => Number(like.userId) !== Number(user?.id))
            : [...likes, { userId: user?.id }]
        };
      });
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(['complaint', id], context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['complaint', id] })
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/complaints/${id}/verify`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      setVerifiedSuccess(true);
    }
  });

  const commentMutation = useMutation({
    mutationFn: async (content) => {
      const response = await api.post(`/complaints/${id}/comment`, { content });
      return response.data.comment;
    },
    onSuccess: (newComment) => {
      queryClient.setQueryData(['complaint', id], current => current
        ? { ...current, comments: [...(current.comments || []), newComment] }
        : current
      );
      setComment('');
    }
  });

  const handleComment = () => {
    if (!comment.trim()) return;
    commentMutation.mutate(comment.trim());
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: complaint.title, text: complaint.description, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const isOwnReport = user?.id === complaint?.userId;

  if (isLoading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );

  if (!complaint) return (
    <div className="h-screen flex items-center justify-center flex-col gap-4">
      <AlertCircle size={48} className="text-gray-600" />
      <p className="text-gray-500 font-black uppercase tracking-widest">Report not found.</p>
      <Link to="/" className="btn-primary">Go Back</Link>
    </div>
  );

  const lat = parseFloat(complaint.latitude);
  const lng = parseFloat(complaint.longitude);
  const hasValidLocation = lat !== 0 && lng !== 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition-colors font-bold uppercase text-xs tracking-widest"
      >
        <ChevronLeft size={16} /> Back to Feed
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column */}
        <div className="lg:col-span-2 space-y-8">

          {/* Media */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card overflow-hidden border-white/10"
          >
            <div className="bg-black/40">
              {complaint.media?.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2">
                  {complaint.media.map((media, index) => (
                    <div key={media.id || index} className="relative min-h-64 bg-black overflow-hidden rounded-xl">
                      {media.type === 'video' ? (
                        <video
                          src={media.url}
                          controls
                          preload="metadata"
                          className="w-full h-full max-h-[520px] object-contain"
                        />
                      ) : (
                        <a href={media.url} target="_blank" rel="noreferrer" className="block h-full">
                          <img
                            src={media.url}
                            alt={`${complaint.title} — attachment ${index + 1}`}
                            className="w-full h-full max-h-[520px] object-contain"
                          />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="aspect-video flex items-center justify-center text-gray-600">
                  <span className="text-xs font-bold uppercase tracking-widest">No photo or video attached</span>
                </div>
              )}
              <div className="p-6 space-y-3 bg-gradient-to-t from-black/90 to-transparent">
                <div className="flex gap-2 flex-wrap">
                  <span className="bg-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                    {complaint.category}
                  </span>
                  <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                    {complaint.priority} Priority
                  </span>
                  <span className="bg-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                    {complaint.complaintId}
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tighter">{complaint.title}</h1>
              </div>
            </div>
          </motion.div>

          {complaint.audioReports?.length > 0 && (
            <div className="glass-card p-6 border-white/5 space-y-3">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Voice recording</h3>
              {complaint.audioReports.map((audio, index) => (
                <div key={audio.id || index} className="space-y-2">
                  <audio src={audio.url} controls className="w-full" />
                  {audio.transcript && (
                    <p className="text-sm text-gray-300 leading-relaxed">
                      <span className="text-gray-500 font-bold">Transcript: </span>{audio.transcript}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Description & Actions */}
          <div className="glass-card p-8 border-white/5 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full border-2 border-primary/30 overflow-hidden bg-primary/10 flex items-center justify-center">
                  {complaint.user?.profilePhoto ? (
                    <img src={complaint.user.profilePhoto} className="w-full h-full object-cover rounded-full" alt="" />
                  ) : (
                    <span className="font-black text-primary text-lg">
                      {complaint.user?.name?.charAt(0) || 'N'}
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-black text-lg">{complaint.user?.name || 'Anonymous'}</div>
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Citizen Reporter</div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <button
                  onClick={() => likeMutation.mutate()}
                  disabled={likeMutation.isPending}
                  className="flex flex-col items-center gap-1 group disabled:opacity-50"
                >
                  <Heart
                    className={`transition-all ${complaint.likes?.some(like => Number(like.userId) === Number(user?.id)) ? 'text-red-500 fill-red-500' : 'text-gray-500 group-hover:text-red-400'}`}
                    size={24}
                  />
                  <span className={`text-[10px] font-black ${complaint.likes?.some(like => Number(like.userId) === Number(user?.id)) ? 'text-red-400' : 'text-gray-500'}`}>
                    {complaint.likes?.length || 0} Boosts
                  </span>
                </button>

                <button
                  onClick={() => setShowComments(!showComments)}
                  className="flex flex-col items-center gap-1 group text-gray-500 hover:text-primary transition-colors"
                >
                  <MessageSquare size={24} />
                  <span className="text-[10px] font-black">
                    {complaint.comments?.length || 0} Comments
                  </span>
                </button>

                <button
                  onClick={handleShare}
                  className="flex flex-col items-center gap-1 group text-gray-500 hover:text-primary transition-colors"
                >
                  <Share2 size={24} />
                  <span className="text-[10px] font-black">Share</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Description</h3>
              <p className="text-gray-300 font-medium leading-relaxed text-lg">{complaint.description}</p>
            </div>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="glass-card p-8 border-white/5 space-y-6">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <MessageSquare size={16} /> Community Comments ({complaint.comments?.length || 0})
              </h3>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                  placeholder="Add your comment..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                />
                <button
                  onClick={handleComment}
                  disabled={commentMutation.isPending || !comment.trim()}
                  className="px-5 bg-primary rounded-2xl hover:bg-primary/80 transition-all disabled:opacity-50 flex items-center gap-2 font-black text-sm"
                >
                  <Send size={16} />
                </button>
              </div>

              <div className="space-y-4">
                {complaint.comments?.length === 0 && (
                  <p className="text-gray-600 text-sm font-bold text-center py-8 uppercase tracking-widest">
                    No comments yet — be the first!
                  </p>
                )}
                {complaint.comments?.map((c, i) => (
                  <motion.div
                    key={c.id || i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-4 p-4 bg-white/[0.03] rounded-2xl border border-white/5"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                      {c.user?.profilePhoto ? (
                        <img src={c.user.profilePhoto} className="w-full h-full object-cover rounded-full" alt="" />
                      ) : (
                        <span className="text-xs font-black text-primary">{c.user?.name?.charAt(0) || 'N'}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black text-white">{c.user?.name || 'Anonymous'}</span>
                        <span className="text-[10px] text-gray-600">{new Date(c.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-400 font-medium">{c.content}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">

          {/* Status Card */}
          <div className="glass-card p-8 border-white/5 space-y-6">
            <div className="space-y-2">
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Incident Status</div>
              <div className={`text-2xl font-black uppercase italic ${complaint.status === 'Resolved' ? 'text-green-500' :
                  complaint.status === 'Pending' ? 'text-orange-500' :
                    complaint.status === 'Rejected' ? 'text-red-500' : 'text-primary'
                }`}>
                {complaint.status}
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: complaint.status === 'Resolved' ? '100%' : complaint.status === 'In Review' ? '60%' : '25%' }}
                  transition={{ duration: 1 }}
                  className={`h-full ${complaint.status === 'Resolved' ? 'bg-green-500' : 'bg-primary'}`}
                />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-secondary/10 rounded-2xl text-secondary"><MapPin size={18} /></div>
                <div>
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Address</div>
                  <div className="text-sm font-bold text-gray-200">{complaint.address || 'Location not specified'}</div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-accent/10 rounded-2xl text-accent"><Calendar size={18} /></div>
                <div>
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Reported On</div>
                  <div className="text-sm font-bold text-gray-200">
                    {new Date(complaint.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl text-primary"><CheckCircle2 size={18} /></div>
                <div>
                  <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Verifications</div>
                  <div className="text-sm font-bold text-gray-200">
                    {complaint.verificationCount || 0} citizens verified this
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Map */}
          {hasValidLocation && (
            <div className="glass-card border-white/5 overflow-hidden" style={{ height: '250px' }}>
              <MapContainer center={[lat, lng]} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                <Marker position={[lat, lng]} />
              </MapContainer>
            </div>
          )}

          {/* Verify Button — smart logic */}
          {isOwnReport ? (
            <div className="w-full py-4 px-6 glass-card border-white/5 text-center text-gray-500 text-xs font-black uppercase tracking-widest rounded-2xl">
              This is your report — others can verify it
            </div>
          ) : verifiedSuccess ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full py-4 px-6 bg-green-500/10 border border-green-500/30 rounded-2xl flex items-center justify-center gap-3 text-green-400 font-black text-sm uppercase tracking-widest"
            >
              <CheckCircle2 size={20} /> Verified! Thank you
            </motion.div>
          ) : (
            <button
              onClick={() => verifyMutation.mutate()}
              disabled={verifyMutation.isPending}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {verifyMutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                <><Shield size={20} /> Verify This Report</>
              )}
            </button>
          )}

          {/* Department */}
          {complaint.department && (
            <div className="glass-card p-6 border-white/5">
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Assigned Department</div>
              <div className="font-black text-lg">{complaint.department.name}</div>
              <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">{complaint.department.code}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetails;