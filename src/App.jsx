import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { AnimatePresence } from 'framer-motion';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PredictionForm from './pages/PredictionForm';
import Result from './pages/Result';
import History from './pages/History';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '100vh' }}>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <AnimatePresence mode="wait">
        <Routes>
          <Route 
            path="/login" 
            element={!session ? <Login /> : <Navigate to="/" />} 
          />
          <Route 
            path="/" 
            element={session ? <Dashboard session={session} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/form" 
            element={session ? <PredictionForm session={session} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/result/:id" 
            element={session ? <Result session={session} /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/history" 
            element={session ? <History session={session} /> : <Navigate to="/login" />} 
          />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default App;
