import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Plus, Upload, Trash2, Edit2, Check, X, ArrowUp, ArrowDown, Eye, ExternalLink, Film } from 'lucide-react';
import { videoService } from '../../services/videoService';
import toast from 'react-hot-toast';

export default function AdminVideosSection() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const data = await videoService.getAllVideos();
      setVideos(data);
    } catch (err) {
      toast.error('Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setTitle('');
    setVideoFile(null);
    setVideoUrlInput('');
    setInstagramUrl('');
    setThumbnailUrl('');
    setIsActive(true);
    setSortOrder(videos.length + 1);
  };

  const handleOpenEdit = (video) => {
    setEditingId(video.id);
    setTitle(video.title || '');
    setVideoUrlInput(video.video_url || '');
    setInstagramUrl(video.instagram_url || '');
    setThumbnailUrl(video.thumbnail_url || '');
    setIsActive(video.is_active);
    setSortOrder(video.sort_order || 1);
    setShowAddForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 3. Validate file size before upload starts
    // 4. Show error: "Video exceeds 50MB limit" before upload starts
    if (videoFile && videoFile.size > 50 * 1024 * 1024) {
      toast.error('Video exceeds 50MB limit');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      let finalVideoUrl = videoUrlInput;
      let finalThumbnailUrl = thumbnailUrl;

      if (videoFile) {
        toast.loading('Uploading video file to Supabase Storage...', { id: 'upload-toast' });
        finalVideoUrl = await videoService.uploadVideoFile(videoFile, (progress) => {
          setUploadProgress(progress);
        });
        toast.dismiss('upload-toast');

        // 5. Compress thumbnail automatically if no thumbnail URL was explicitly provided
        if (!finalThumbnailUrl) {
          try {
            toast.loading('Compressing thumbnail automatically...', { id: 'thumb-toast' });
            const autoThumb = await videoService.compressThumbnail(videoFile);
            if (autoThumb) finalThumbnailUrl = autoThumb;
            toast.dismiss('thumb-toast');
          } catch (tErr) {
            toast.dismiss('thumb-toast');
          }
        }
      }

      if (!finalVideoUrl) {
        toast.error('Please provide a video file or a direct MP4 URL');
        setIsUploading(false);
        return;
      }

      const payload = {
        title,
        video_url: finalVideoUrl,
        instagram_url: instagramUrl,
        thumbnail_url: finalThumbnailUrl,
        is_active: isActive,
        sort_order: Number(sortOrder) || 1,
      };

      if (editingId) {
        await videoService.updateVideo(editingId, payload);
        toast.success('Video updated successfully');
      } else {
        await videoService.createVideo(payload);
        toast.success('Video uploaded successfully');
      }

      resetForm();
      setUploadProgress(0);
      fetchVideos();
    } catch (err) {
      toast.dismiss('upload-toast');
      toast.dismiss('thumb-toast');
      console.error('Error saving video:', err);
      toast.error(err.message || 'Error saving video');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleToggleActive = async (video) => {
    try {
      await videoService.updateVideo(video.id, { is_active: !video.is_active });
      toast.success(`Video ${!video.is_active ? 'activated' : 'deactivated'}`);
      setVideos(videos.map(v => v.id === video.id ? { ...v, is_active: !v.is_active } : v));
    } catch (err) {
      toast.error('Failed to toggle active status');
    }
  };

  const handleDelete = async (video) => {
    if (!window.confirm(`Are you sure you want to delete "${video.title || 'this video'}"?`)) return;
    try {
      await videoService.deleteVideo(video);
      toast.success('Video deleted permanently');
      setVideos(videos.filter(v => v.id !== video.id));
    } catch (err) {
      toast.error('Failed to delete video');
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= videos.length) return;

    const newVideos = [...videos];
    const temp = newVideos[index];
    newVideos[index] = newVideos[targetIndex];
    newVideos[targetIndex] = temp;

    setVideos(newVideos);

    try {
      await videoService.reorderVideos(newVideos.map(v => v.id));
      toast.success('Sort order updated');
    } catch (err) {
      toast.error('Failed to update sort order');
      fetchVideos();
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Bar for Video Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-[#F0EAE1] rounded-3xl p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-serif font-medium text-stone-900">
            Homepage Style In Motion Showcase
          </h2>
          <p className="text-xs text-stone-500 mt-1">
            Upload vertical 9:16 reels, attach Instagram reel URLs, and manage order for the luxury homepage carousel.
          </p>
        </div>
        <button
          onClick={() => {
            if (showAddForm) resetForm();
            else {
              resetForm();
              setShowAddForm(true);
            }
          }}
          className="flex items-center gap-2 px-6 py-3 bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs font-bold tracking-widest uppercase rounded-full transition-all duration-300 shadow-md cursor-pointer"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showAddForm ? 'Cancel' : 'Upload New Video'}
        </button>
      </div>

      {/* Add / Edit Video Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="bg-white border border-[#C5A880]/40 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
              <h3 className="text-lg font-serif font-medium text-stone-900 border-b border-stone-100 pb-3">
                {editingId ? 'Edit Video Details' : 'Upload New Style Reel'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    Title / Headline
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Bespoke Sherwani Autumn 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    Video MP4 File (Or URL below)
                  </label>
                  <div className="border-2 border-dashed border-stone-300 hover:border-[#C5A880] rounded-2xl p-6 text-center bg-[#FAF9F6] transition-colors cursor-pointer relative">
                    <input
                      type="file"
                      accept="video/mp4,video/*"
                      onChange={(e) => setVideoFile(e.target.files[0])}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className="w-8 h-8 text-[#C5A880] mx-auto mb-2" />
                    <p className="text-sm font-medium text-stone-700">
                      {videoFile ? videoFile.name : 'Click or Drag & Drop MP4 Video File'}
                    </p>
                    <p className="text-xs text-stone-400 mt-1">Recommended: 9:16 Vertical MP4 Format</p>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    OR Direct MP4 Video URL (If not uploading file directly)
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/video.mp4"
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    Instagram Reel URL (For 'View Reel' overlay button)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.instagram.com/reel/..."
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-stone-600 mb-2">
                    Optional Poster / Thumbnail URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://example.com/poster.jpg"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C5A880] transition-colors"
                  />
                </div>

                <div className="flex items-center gap-3 md:col-span-2 pt-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-5 h-5 accent-[#C5A880] rounded cursor-pointer"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-stone-800 cursor-pointer">
                    Display immediately on Homepage Carousel (Active)
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2.5 rounded-full border border-stone-300 text-stone-600 hover:bg-stone-100 text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-8 py-2.5 rounded-full bg-[#1C1B19] hover:bg-[#C5A880] text-white hover:text-[#1C1B19] text-xs font-bold uppercase tracking-widest transition-all shadow-md disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      {uploadProgress > 0 ? `Uploading (${uploadProgress}%)` : 'Saving...'}
                    </>
                  ) : (
                    editingId ? 'Update Video' : 'Save & Publish Video'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Videos List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-2 border-[#C5A880]/30 border-t-[#C5A880] rounded-full animate-spin" />
        </div>
      ) : videos.length === 0 ? (
        <div className="bg-white border border-[#F0EAE1] rounded-3xl p-12 text-center shadow-sm">
          <Film className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-serif font-medium text-stone-800">No Videos Uploaded Yet</h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto mt-2 mb-6">
            Upload your first luxury 9:16 style reel to display the "Style In Motion" showcase on the homepage.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="px-6 py-3 bg-[#1C1B19] text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-[#C5A880] hover:text-[#1C1B19] transition-all"
          >
            Upload First Video
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#F0EAE1] rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9F6] border-b border-[#F0EAE1] text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                  <th className="py-4 px-6">Order</th>
                  <th className="py-4 px-6">Preview</th>
                  <th className="py-4 px-6">Title & Info</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm font-sans">
                {videos.map((video, index) => (
                  <tr key={video.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-4 px-6 font-mono font-medium text-stone-600">
                      <div className="flex items-center gap-2">
                        <span>#{video.sort_order || index + 1}</span>
                        <div className="flex flex-col gap-0.5">
                          <button
                            onClick={() => handleMoveOrder(index, 'up')}
                            disabled={index === 0}
                            className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-20 transition-colors"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMoveOrder(index, 'down')}
                            disabled={index === videos.length - 1}
                            className="p-1 text-stone-400 hover:text-stone-800 disabled:opacity-20 transition-colors"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="w-16 h-28 bg-stone-900 rounded-xl overflow-hidden relative shadow-inner border border-stone-200">
                        <video
                          src={video.video_url}
                          poster={video.thumbnail_url}
                          muted
                          loop
                          playsInline
                          onMouseOver={(e) => e.target.play().catch(() => {})}
                          onMouseOut={(e) => e.target.pause()}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-serif font-medium text-stone-900 text-base">{video.title || 'Untitled'}</div>
                      <div className="text-xs text-stone-400 mt-1 truncate max-w-xs">{video.video_url}</div>
                      {video.instagram_url && (
                        <a
                          href={video.instagram_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#C5A880] hover:underline mt-1.5"
                        >
                          Instagram Reel <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleActive(video)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                          video.is_active
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-stone-100 text-stone-500 border border-stone-300'
                        }`}
                      >
                        {video.is_active ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-4 px-6 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(video)}
                          className="p-2 text-stone-400 hover:text-[#C5A880] hover:bg-amber-50/50 rounded-full transition-colors"
                          title="Edit Video"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(video)}
                          className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="Delete Video"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
