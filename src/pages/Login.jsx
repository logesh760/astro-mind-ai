import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Sparkles, Mail, Lock } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // We will handle both Login and Signup simultaneously
  const handleAuth = async (e, type) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setIsError(false);
    
    if (!supabase) {
      setMessage("Supabase is not configured yet! Please check .env");
      setIsError(true);
      setLoading(false);
      return;
    }

    let error = null;

    if (type === 'signup') {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      error = signUpError;
      if (!error) {
        setMessage('Successfully created your cosmic account! You are logging in...');
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      error = signInError;
    }

    if (error) {
      setMessage(error.message);
      setIsError(true);
    }
    setLoading(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container flex-center"
      style={{ minHeight: '100vh' }}
    >
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="text-center mb-8">
          <div className="flex-center mb-4">
            <div className="btn-icon" style={{ background: 'rgba(157, 78, 221, 0.2)', color: 'var(--primary)', width: '3rem', height: '3rem' }}>
              <Sparkles size={24} />
            </div>
          </div>
          <h1 className="title-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>AstroMind AI</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Enter your mystical portal</p>
        </div>

        <form>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Cosmic Identifier (Email)</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="email"
                type="email" 
                placeholder="you@universe.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Secret Key (Password)</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="password"
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '2.5rem' }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button 
              type="submit" 
              onClick={(e) => handleAuth(e, 'login')}
              className="btn btn-primary" 
              style={{ flex: 1, justifyContent: 'center' }} 
              disabled={loading}
            >
              {loading ? <span className="loader" style={{ width: '20px', height: '20px', borderTopColor: 'white' }}></span> : 'Login'}
            </button>
            <button 
              type="submit" 
              onClick={(e) => handleAuth(e, 'signup')}
              className="btn btn-secondary" 
              style={{ flex: 1, justifyContent: 'center' }} 
              disabled={loading}
            >
              Sign Up
            </button>
          </div>
        </form>
        
        {message && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mt-4 text-center p-3`}
            style={{ 
              borderRadius: 'var(--radius-sm)', 
              background: isError ? 'rgba(255, 50, 50, 0.1)' : 'rgba(50, 255, 100, 0.1)',
              color: isError ? '#ff6b6b' : '#51cf66',
              fontSize: '0.9rem'
            }}
          >
            {message}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
