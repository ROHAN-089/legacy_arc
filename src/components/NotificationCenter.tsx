import { useState, useEffect } from "react";
import { 
  Bell, 
  X, 
  MessageSquare, 
  Trophy, 
  TrendingUp,
  Circle
} from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc, 
  limit 
} from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "./FirebaseProvider";
import { db } from "../lib/firebase";

export const NotificationCenter = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNotifications(docs);
      setUnreadCount(docs.filter((n: any) => !n.read).length);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notifications", id), {
        read: true
      });
    } catch (error) {
      console.error("Error marking notification as read", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'reply': return <MessageSquare size={16} className="text-[#00D4B4]" />;
      case 'event': return <Trophy size={16} className="text-[#F5A623]" />;
      case 'news': return <TrendingUp size={16} className="text-[#7C5CFC]" />;
      default: return <Bell size={16} />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg bg-[#1A1A35] text-[#8888AA] hover:text-white transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-[#FF4757] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute right-0 mt-2 w-80 bg-[#0D0D1E] border border-[#1A1A35] rounded-xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="p-4 border-b border-[#1A1A35] flex items-center justify-between bg-[#1A1A35] bg-opacity-30">
                <h3 className="font-bold text-sm text-white uppercase tracking-wider font-['Rajdhani']">Notifications</h3>
                <button onClick={() => setIsOpen(false)} className="text-[#8888AA] hover:text-white">
                  <X size={16} />
                </button>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-[#8888AA] text-sm italic">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-4 border-b border-[#1A1A35] hover:bg-white hover:bg-opacity-[0.02] transition-colors cursor-pointer flex gap-3 ${!n.read ? 'bg-[#7C5CFC] bg-opacity-[0.03]' : ''}`}
                    >
                      <div className="mt-1">
                        {getIcon(n.type)}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{n.title}</span>
                          {!n.read && <Circle size={6} className="fill-[#FF4757] text-[#FF4757]" />}
                        </div>
                        <p className="text-[11px] text-[#8888AA] leading-relaxed">{n.message}</p>
                        <div className="text-[9px] text-[#4A31B8] font-bold uppercase tracking-tighter">
                          {n.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="p-2 bg-[#05050F] text-center border-t border-[#1A1A35]">
                  <button className="text-[10px] text-[#7C5CFC] font-bold uppercase tracking-widest hover:underline">
                    View All Activity
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
