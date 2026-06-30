import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Trash2, ShieldAlert, Star, MessageSquare, Video } from 'lucide-react';
import { useSupabaseAuth } from '../../hooks/useSupabaseAuth';
import { reviewService } from '../../services/reviewService';
import AdminVideosSection from './AdminVideosSection';
import toast from 'react-hot-toast';

export default function AdminReviewsPage() {
  const { user, isAdmin, loading: authLoading, signOut } = useSupabaseAuth();
  const [activeTab, setActiveTab] = useState('reviews'); // 'reviews' | 'videos'
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchData();
    }
  }, [authLoading, isAdmin]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [fetchedReviews, fetchedStats] = await Promise.all([
        reviewService.getAllReviews(),
        reviewService.getAdminStats()
      ]);
      setReviews(fetchedReviews);
      setStats(fetchedStats);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!isAdmin) return;
    
    if (window.confirm("Are you sure you want to delete this review permanently?")) {
      try {
        await reviewService.deleteReview(reviewId);
        toast.success("Review permanently deleted");
        fetchData(); // Refresh data
      } catch (err) {
        toast.error("Failed to delete review");
      }
    }
  };

  const filteredReviews = useMemo(() => {
    if (!searchTerm) return reviews;
    const lowerTerm = searchTerm.toLowerCase();
    return reviews.filter(r => 
      (r.name && r.name.toLowerCase().includes(lowerTerm)) ||
      (r.email && r.email.toLowerCase().includes(lowerTerm)) ||
      (r.product_id && r.product_id.toLowerCase().includes(lowerTerm))
    );
  }, [reviews, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      window.history.pushState({}, "", "/admin");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }, [authLoading, isAdmin]);

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center font-poppins bg-[#FAF9F6]">
        <div className="w-8 h-8 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return null; // The useEffect will handle redirect
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] font-poppins py-12 px-4 md:px-10 lg:px-20 mt-10">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 pb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-stone-900 tracking-wide uppercase mb-2">
              Administrative Dashboard
            </h1>
            <p className="text-sm text-stone-500 font-sans">
              Manage customer reviews, product feedback, and homepage video reels.
            </p>
          </div>
          {user && (
            <div className="flex flex-col items-start md:items-end gap-3">
              <span className="text-sm font-sans text-stone-600 font-medium">
                Logged in as: <a href={`mailto:${user.email}`} className="text-[#C5A880] hover:text-[#a88d66] transition-colors">{user.email}</a>
              </span>
              <button
                onClick={() => {
                  if (signOut) {
                    signOut().then(() => {
                      window.history.pushState({}, "", "/admin");
                      window.dispatchEvent(new PopStateEvent("popstate"));
                    });
                  }
                }}
                className="px-6 py-2 bg-stone-900 hover:bg-black text-white text-xs font-bold tracking-widest uppercase rounded-full transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex items-center gap-4 mb-10 border-b border-stone-200 pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-[#1C1B19] text-white shadow-md'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-[#C5A880] hover:text-[#1C1B19]'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-[#C5A880]" />
            Customer Reviews
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all cursor-pointer ${
              activeTab === 'videos'
                ? 'bg-[#1C1B19] text-white shadow-md'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-[#C5A880] hover:text-[#1C1B19]'
            }`}
          >
            <Video className="w-4 h-4 text-[#C5A880]" />
            Style In Motion Videos
          </button>
        </div>

        {activeTab === 'videos' ? (
          <AdminVideosSection />
        ) : (
          <>
            {/* Statistics Section */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-white border border-[#F0EAE1] rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase mb-2">Total Reviews</span>
              <span className="text-5xl font-medium text-[#1C1B19]">{stats.totalReviews}</span>
            </div>
            
            <div className="bg-white border border-[#F0EAE1] rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase mb-2">Average Rating</span>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-medium text-[#1C1B19]">{stats.averageRating}</span>
                <Star className="w-8 h-8 text-[#C5A880] fill-[#C5A880] mb-1" />
              </div>
            </div>

            <div className="bg-white border border-[#F0EAE1] rounded-3xl p-6 shadow-sm lg:col-span-2 flex flex-col justify-center">
              <span className="text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase mb-4">Rating Breakdown</span>
              <div className="grid grid-cols-5 gap-4 w-full">
                {[5, 4, 3, 2, 1].map(star => (
                  <div key={star} className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1 text-[#C5A880]">
                      <span className="text-sm font-bold text-stone-600">{star}</span>
                      <Star className="w-3 h-3 fill-current" />
                    </div>
                    <div className="w-full h-1.5 bg-[#F0EAE1] rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.totalReviews ? (stats.breakdown[star]/stats.totalReviews)*100 : 0}%` }}
                        transition={{ duration: 1 }}
                        className="h-full bg-[#C5A880]"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-stone-400">{stats.breakdown[star]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Search & Actions */}
        <div className="bg-white border border-[#F0EAE1] rounded-t-3xl p-6 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input 
              type="text" 
              placeholder="Search by customer name, email, or product ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-[#F0EAE1] rounded-full pl-12 pr-6 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
            />
          </div>
          <div className="text-xs font-bold text-stone-500 uppercase tracking-widest">
            {filteredReviews.length} Results
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white border-x border-[#F0EAE1] overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#F0EAE1]">
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.15em] text-stone-500 uppercase">Customer</th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.15em] text-stone-500 uppercase">Product ID</th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.15em] text-stone-500 uppercase text-center">Rating</th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.15em] text-stone-500 uppercase w-1/3">Review</th>
                <th className="py-4 px-6 text-[10px] font-bold tracking-[0.15em] text-stone-500 uppercase text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
                  </td>
                </tr>
              ) : paginatedReviews.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-sm font-sans text-stone-500 italic">
                    No reviews found matching your search criteria.
                  </td>
                </tr>
              ) : (
                paginatedReviews.map((review) => (
                  <tr key={review.id} className="border-b border-[#F0EAE1] hover:bg-[#FAF9F6] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-stone-900">{review.name}</span>
                        <span className="text-xs font-sans text-stone-500">{review.email}</span>
                        <span className="text-[10px] font-sans text-stone-400 mt-1">{review.date} {review.is_edited && "(Edited)"}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-xs font-mono bg-stone-100 text-stone-600 px-2 py-1 rounded">
                        {review.product_id}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-1 text-[#C5A880]">
                        <span className="text-sm font-bold text-stone-900">{review.rating}</span>
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-[13px] font-sans text-stone-600 line-clamp-3">
                        {review.text}
                      </p>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button 
                        onClick={() => handleDelete(review.id)}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors mx-auto flex items-center justify-center"
                        title="Delete Review Permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="bg-white border border-[#F0EAE1] rounded-b-3xl p-4 flex items-center justify-between shadow-sm">
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-6 py-2 text-xs font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 disabled:opacity-30 transition-colors cursor-pointer"
          >
            Previous
          </button>
          <span className="text-xs font-bold text-stone-400 tracking-wider">
            PAGE {currentPage} OF {totalPages || 1}
          </span>
          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="px-6 py-2 text-xs font-bold uppercase tracking-widest text-stone-500 hover:text-stone-900 disabled:opacity-30 transition-colors cursor-pointer"
          >
            Next
          </button>
        </div>
        </>
        )}

      </div>
    </div>
  );
}
