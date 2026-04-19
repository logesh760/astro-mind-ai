import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { generatePrediction } from '../lib/openRouter';
import { supabase } from '../lib/supabase';

export default function PredictionForm({ session }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    time: '',
    place: '',
    rasi: '',
    question: '',
    image_description: '',
    image_base64: '',
    language: 'English'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File must be under 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ 
          ...formData, 
          image_base64: reader.result,
          image_description: '' // Clear text desc when using image
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBack = () => navigate('/');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Generate Prediction via OpenRouter
      const ai_output = await generatePrediction(formData);

      if (!ai_output) throw new Error("Failed to generate prediction.");

      // 2. Save to Supabase user_history
      if (supabase) {
        const { data, error } = await supabase
          .from('user_history')
          .insert([
            {
              user_id: session.user.id,
              name: formData.name,
              dob: formData.dob,
              time: formData.time,
              place: formData.place,
              rasi: formData.rasi,
              question: formData.question,
              prediction: ai_output,
              // created_at is automatically handled by Postgres if setup correctly
            }
          ])
          .select();
        
        if (error) {
          console.error("Supabase Save Error:", error);
        }
        
        const generatedId = data && data.length > 0 ? data[0].id : null;
        
        // 3. Navigate to result
        navigate(generatedId ? `/result/${generatedId}` : '/history');
      } else {
        // Fallback if no Supabase local state mapping
        alert("Prediction generated, but Supabase is missing.");
        setLoading(false);
      }

    } catch (err) {
      console.error(err);
      alert("Error generating prediction. Make sure OpenRouter key is set.");
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="container mt-8 mb-8"
      style={{ maxWidth: '600px' }}
    >
      <button onClick={handleBack} className="btn btn-secondary mb-4" style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)' }}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="glass-panel">
        <h2 className="title-gradient mb-2" style={{ fontSize: '1.8rem' }}>Ask AstroMind</h2>
        <p className="mb-8" style={{ color: 'var(--text-secondary)' }}>Fill out your details for a personalized reading.</p>
        
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group mb-4">
              <label className="form-label">Name</label>
              <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} required />
            </div>
            
            <div className="form-group mb-4">
              <label className="form-label">Rasi (Optional)</label>
              <input type="text" name="rasi" className="input-field" value={formData.rasi} onChange={handleChange} placeholder="e.g. Leo" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group mb-4">
              <label className="form-label">Date of Birth</label>
              <input type="date" name="dob" className="input-field" value={formData.dob} onChange={handleChange} required />
            </div>
            
            <div className="form-group mb-4">
              <label className="form-label">Time of Birth</label>
              <input type="time" name="time" className="input-field" value={formData.time} onChange={handleChange} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group mb-4">
              <label className="form-label">Place of Birth</label>
              <input type="text" name="place" className="input-field" value={formData.place} onChange={handleChange} required placeholder="City, Country" />
            </div>

            <div className="form-group mb-4">
              <label className="form-label">Cosmic Language</label>
              <select 
                name="language" 
                className="input-field" 
                value={formData.language} 
                onChange={handleChange}
                style={{ appearance: 'none', background: 'rgba(0,0,0,0.3)', cursor: 'pointer' }}
              >
                <option value="English" style={{ background: 'var(--bg-dark)' }}>English</option>
                <option value="Tamil" style={{ background: 'var(--bg-dark)' }}>தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>

          <div className="form-group mb-4">
            <label className="form-label">Your Question</label>
            <textarea 
              name="question" 
              className="input-field" 
              style={{ minHeight: '100px', resize: 'vertical' }}
              value={formData.question} 
              onChange={handleChange} 
              required 
              placeholder="What answers do you seek?"
            />
          </div>

          <div className="glass-panel mb-8" style={{ padding: '1rem', background: 'rgba(157, 78, 221, 0.05)', border: '1px dashed var(--primary)' }}>
            <label className="form-label flex-center" style={{ gap: '0.5rem', justifyContent: 'flex-start', color: 'var(--primary)' }}>
              <ImageIcon size={18} /> Palm Details (Upload Image or Describe)
            </label>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.8rem' }}>
              Upload a clear photo of your palm, or describe the lines.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {!formData.image_base64 ? (
                <>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    className="input-field" 
                    style={{ background: 'rgba(0,0,0,0.3)', padding: '0.5rem' }}
                  />
                  <div className="text-center" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>OR</div>
                  <textarea 
                    name="image_description" 
                    className="input-field" 
                    style={{ minHeight: '80px', background: 'rgba(0,0,0,0.3)' }}
                    value={formData.image_description} 
                    onChange={handleChange} 
                    placeholder="e.g., Deep heart line ending near the index finger..."
                  />
                </>
              ) : (
                <div style={{ position: 'relative', width: 'fit-content' }}>
                  <img src={formData.image_base64} alt="Palm Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                  <button 
                    type="button" 
                    onClick={() => setFormData({ ...formData, image_base64: '' })}
                    style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--accent)', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? <span className="loader" style={{ width: '20px', height: '20px', borderTopColor: 'white' }}></span> : <><Sparkles size={20} /> Generate Prediction</>}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
