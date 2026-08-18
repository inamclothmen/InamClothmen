import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useSupabaseAuth } from '../../hooks/useSupabaseAuth';
import { Shield, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const { signIn, isAdmin, user } = useSupabaseAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect logic & rejection
  useEffect(() => {
    if (user) {
      if (isAdmin) {
        window.history.pushState({}, "", "/admin/reviews");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    }
  }, [user, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn(email, password);
      toast.success("Authenticating...");
      
      // We must manually verify if they are admin before deciding to reject,
      // because useSupabaseAuth async fetch might take a second.
      const { supabase } = await import('../../lib/supabaseClient');
      const { data } = await supabase.from('user_roles').select('role').eq('user_id', res.user.id).single();
      
      if (data?.role !== 'admin') {
        const { signOut } = await import('../../hooks/useSupabaseAuth');
        // Actually we can just call supabase.auth.signOut() directly here
        await supabase.auth.signOut();
        setError('Unauthorized: Administrative privileges required.');
      }
    } catch (err) {
      const errMsg = err?.message || String(err);
      if (errMsg.includes('Failed to fetch') || errMsg.includes('Fetch') || err?.name === 'TypeError') {
        setError('Network Error: Unable to connect to Supabase server. Please verify that your Supabase project is active (Restore from Supabase Dashboard) and VITE_SUPABASE_URL is correct.');
      } else {
        setError(errMsg || 'Authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF9F6] flex items-center justify-center font-poppins px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-[#F0EAE1] rounded-3xl p-8 md:p-12 shadow-sm w-full max-w-md relative overflow-hidden"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-[#1C1B19] rounded-2xl flex items-center justify-center mb-6">
            <Shield className="w-8 h-8 text-[#C5A880]" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 uppercase tracking-widest mb-2">
            Admin Portal
          </h2>
          <p className="text-xs text-stone-500 font-sans tracking-wide">
            Enter your credentials to access the administrative dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
            <p className="text-xs font-bold text-red-600 text-center tracking-wide uppercase">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.15em] ml-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#F0EAE1] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors font-sans"
              placeholder="admin@example.com"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-[0.15em] ml-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#F0EAE1] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors font-sans"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-[#1C1B19] hover:bg-[#C5A880] text-white py-3.5 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Authenticate
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
