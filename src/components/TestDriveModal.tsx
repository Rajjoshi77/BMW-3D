'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TestDriveModal({ isOpen, onClose, carName }: { isOpen: boolean, onClose: () => void, carName: string }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      date: formData.get('date'),
      carName
    };

    try {
      const res = await fetch('/api/test-drive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      
      if (res.ok) {
        setSuccess(true);
      } else {
        setError(result.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl p-8 overflow-hidden shadow-2xl"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>

            {success ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <h3 className="text-2xl font-bold mb-2 tracking-tight text-white">Request Sent!</h3>
                <p className="text-zinc-400 mb-6">A BMW representative will contact you shortly to confirm your test drive for the {carName}.</p>
                
                <button 
                  onClick={onClose}
                  className="w-full px-6 py-4 bg-white text-black font-bold uppercase tracking-widest text-sm hover:bg-gray-200 transition-colors rounded"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold tracking-tight mb-1 text-white">Book a Test Drive</h2>
                <p className="text-sm text-zinc-400 mb-8 uppercase tracking-widest">{carName}</p>
                
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-500 p-3 rounded mb-6 text-sm">
                    {error}
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Full Name</label>
                    <input required type="text" id="name" name="name" className="w-full bg-black border border-zinc-800 rounded px-4 py-3 text-white focus:outline-none focus:border-white transition-colors" placeholder="Enter your name" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="email" className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email Address</label>
                      <input required type="email" id="email" name="email" className="w-full bg-black border border-zinc-800 rounded px-4 py-3 text-white focus:outline-none focus:border-white transition-colors" placeholder="your@email.com" />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Phone Number</label>
                      <input required type="tel" id="phone" name="phone" className="w-full bg-black border border-zinc-800 rounded px-4 py-3 text-white focus:outline-none focus:border-white transition-colors" placeholder="+91" />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="date" className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Preferred Date</label>
                    <input required type="date" id="date" name="date" className="w-full bg-black border border-zinc-800 rounded px-4 py-3 text-white focus:outline-none focus:border-white transition-colors [color-scheme:dark]" />
                  </div>
                  
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full px-6 py-4 bg-white text-black font-bold uppercase tracking-widest text-sm hover:bg-gray-200 transition-colors mt-6 rounded disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : 'Confirm Request'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
