import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import socketService from '../services/socket';

const NotificationToast = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    const handleNewNotification = (notification) => {
      const id = Date.now();
      setNotifications(prev => [...prev, { ...notification, id }]);
      
      // Auto-remove after 5 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, 5000);
    };

    socket.on('notification', handleNewNotification);
    socket.on('complaint_status_updated', (data) => {
      handleNewNotification({
        title: 'Status Update',
        message: `Your report "${data.title}" is now ${data.status}`,
        type: 'success'
      });
    });

    return () => {
      socket.off('notification', handleNewNotification);
      socket.off('complaint_status_updated');
    };
  }, []);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] space-y-4 max-w-sm w-full">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className="glass-card p-4 border-white/20 shadow-2xl flex items-start gap-4 relative overflow-hidden group"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            
            <div className={`p-2 rounded-xl bg-primary/10 text-primary`}>
              <Bell size={20} />
            </div>
            
            <div className="flex-1 space-y-1">
              <div className="text-xs font-black uppercase tracking-widest text-primary-glow">{n.title}</div>
              <div className="text-sm font-bold text-white leading-tight">{n.message}</div>
            </div>

            <button 
              onClick={() => removeNotification(n.id)}
              className="text-gray-500 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default NotificationToast;
