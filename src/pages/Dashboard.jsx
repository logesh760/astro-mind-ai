import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Compass, Clock, History as HistoryIcon, LogOut, Sun } from 'lucide-react';

export default function Dashboard({ session }) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const menuItems = [
    {
      title: "New Reading",
      desc: "Ask the stars, scan your palm",
      icon: <Compass size={28} />,
      onClick: () => navigate('/form'),
      color: "var(--primary)"
    },
    {
      title: "Daily Horoscope",
      desc: "Quick cosmic weather check",
      icon: <Sun size={28} />,
      onClick: () => alert("Daily Horoscope prompt triggered (To be implemented)!"),
      color: "#e0aaff"
    },
    {
      title: "My Journey",
      desc: "Past readings and insights",
      icon: <HistoryIcon size={28} />,
      onClick: () => navigate('/history'),
      color: "var(--accent)"
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="container mt-8"
    >
      <header className="glass-panel text-center mb-8" style={{ position: 'relative' }}>
        <button 
          onClick={handleSignOut} 
          className="btn-icon" 
          style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}
          title="Sign Out"
        >
          <LogOut size={20} />
        </button>
        <h1 className="title-gradient mb-2">Welcome, Cosmic Traveler</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {session.user.email}
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {menuItems.map((item, idx) => (
          <motion.div 
            key={idx}
            whileHover={{ scale: 1.02, translateY: -5 }}
            whileTap={{ scale: 0.98 }}
            className="glass-panel"
            style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}
            onClick={item.onClick}
          >
            <div className="btn-icon mb-4" style={{ background: `${item.color}20`, color: item.color, padding: '1rem' }}>
              {item.icon}
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{item.title}</h3>
            <p style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
