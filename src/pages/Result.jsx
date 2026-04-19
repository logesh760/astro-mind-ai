import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Heart, Share2 } from 'lucide-react';

export default function Result({ session }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false); // For bonus feature visual toggle

  useEffect(() => {
    async function fetchResult() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('user_history')
        .select('*')
        .eq('id', id)
        .single();
        
      if (!error && data) {
        setData(data);
        setLiked(data.is_favorite || false);
      }
      setLoading(false);
    }
    fetchResult();
  }, [id]);

  const toggleFavorite = async () => {
    setLiked(!liked);
    if (supabase && data) {
      await supabase
        .from('user_history')
        .update({ is_favorite: !liked })
        .eq('id', id);
    }
  };

  const handleBack = () => navigate('/history');

  if (loading) {
    return <div className="flex-center" style={{ height: '80vh' }}><div className="loader"></div></div>;
  }

  // Formatting response properly
  const formatPredictionText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      if (line.startsWith('🔮') || line.startsWith('🧠') || line.startsWith('🧭') || line.startsWith('✨') || line.startsWith('🖐️')) {
        return <h3 key={i} className="mt-4 mb-2 title-gradient" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>{line}</h3>;
      }
      return <p key={i} style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{line}</p>;
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="container mt-8 mb-8"
      style={{ maxWidth: '800px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={handleBack} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)' }}>
          <ArrowLeft size={18} /> My Journey
        </button>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={toggleFavorite} className="btn-icon" style={{ background: 'var(--surface)', color: liked ? 'var(--accent)' : 'var(--text-secondary)' }}>
            <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
          </button>
          <button className="btn-icon" style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}>
            <Share2 size={20} />
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(157, 78, 221, 0.15) 0%, transparent 70%)', filter: 'blur(40px)', zIndex: 0 }} />
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex-center mb-6" style={{ justifyContent: 'flex-start', gap: '1rem' }}>
            <div className="btn-icon" style={{ background: 'linear-gradient(45deg, var(--primary), var(--accent))', color: 'white', width: '3.5rem', height: '3.5rem' }}>
              <Sparkles size={28} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.8rem', lineHeight: '1.2' }}>Your Cosmic Reading</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Based on the alignment of your stars</p>
            </div>
          </div>

          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)', marginBottom: '2rem' }}>
            <h4 style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>You Asked</h4>
            <p style={{ fontStyle: 'italic', fontSize: '1.1rem' }}>"{data?.question || 'A glimpse into the future'}"</p>
          </div>

          <div className="prediction-content" style={{ fontSize: '1.05rem', lineHeight: '1.7' }}>
            {formatPredictionText(data?.prediction) || <p>No prediction generated. (Demo Mode)</p>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
