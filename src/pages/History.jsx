import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, Search, Sparkles } from 'lucide-react';

export default function History({ session }) {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (!supabase) {
        // Set some dummy data if no supabase for mock feel
        setHistory([
          { id: 1, question: "Will I get the new job?", prediction: "The stars say yes.", created_at: new Date().toISOString() }
        ]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('user_history')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setHistory(data);
      }
      setLoading(false);
    }
    
    fetchHistory();
  }, [session.user.id]);

  const handleBack = () => navigate('/');

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container mt-8 mb-8"
      style={{ maxWidth: '800px' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={handleBack} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)' }}>
          <ArrowLeft size={18} /> Home
        </button>
      </div>

      <div className="mb-8">
        <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Your Journey</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Review past insights and cosmic guidance.</p>
      </div>

      <div style={{ position: 'relative', marginBottom: '2rem' }}>
        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search past questions..." 
          className="input-field" 
          style={{ paddingLeft: '2.5rem', borderRadius: 'var(--radius-pill)', background: 'var(--surface)' }}
        />
      </div>

      {loading ? (
        <div className="flex-center" style={{ height: '200px' }}><div className="loader"></div></div>
      ) : history.length === 0 ? (
        <div className="glass-panel text-center" style={{ padding: '4rem 2rem' }}>
          <div className="btn-icon flex-center mx-auto mb-4" style={{ background: 'var(--surface)', color: 'var(--text-muted)', width: '4rem', height: '4rem' }}>
            <Sparkles size={32} />
          </div>
          <h3 style={{ marginBottom: '0.5rem' }}>Your journey begins here</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>You haven't asked the stars any questions yet.</p>
          <button className="btn btn-primary" onClick={() => navigate('/form')}>Ask a Question</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {history.map((item, idx) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ scale: 1.01 }}
              className="glass-panel"
              style={{ padding: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              onClick={() => navigate(`/result/${item.id}`)}
            >
              <div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '500px' }}>
                  {item.question}
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={14} /> {formatDate(item.created_at)}
                </p>
              </div>
              <div style={{ color: 'var(--primary)' }}>
                View &rarr;
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
