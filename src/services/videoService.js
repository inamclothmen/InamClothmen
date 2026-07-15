import { supabase } from '../lib/supabaseClient';

export const videoService = {
  /**
   * Fetch all videos for Admin Panel management
   */
  async getAllVideos() {
    if (!supabase) return [];
    try {
      const { data, error } = await supabase
        .from('homepage_videos')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        return [];
      }
      return data || [];
    } catch (err) {
      return [];
    }
  },

  /**
   * Fetch active videos for Homepage Style In Motion section
   */
  async getActiveVideos() {
    if (!supabase) return [];
    try {
      const { data, error } = await supabase
        .from('homepage_videos')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(12);

      if (error) {
        return [];
      }
      return data || [];
    } catch (err) {
      return [];
    }
  },

  /**
   * Automatically compress thumbnail from video file or image blob
   */
  async compressThumbnail(fileOrBlob) {
    if (!fileOrBlob || typeof window === 'undefined') return null;
    return new Promise((resolve) => {
      try {
        const isVideo = fileOrBlob.type?.startsWith('video/');
        if (isVideo) {
          const video = document.createElement('video');
          video.preload = 'metadata';
          video.muted = true;
          video.playsInline = true;
          const url = URL.createObjectURL(fileOrBlob);
          video.src = url;

          video.onloadeddata = () => {
            video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
          };

          video.onseeked = async () => {
            try {
              const canvas = document.createElement('canvas');
              const width = 480;
              const height = Math.round((video.videoHeight / (video.videoWidth || 1)) * width) || 854;
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(video, 0, 0, width, height);
              URL.revokeObjectURL(url);

              canvas.toBlob(async (blob) => {
                if (!blob) { resolve(null); return; }
                const thumbFile = new File([blob], `thumb_${Date.now()}.jpg`, { type: 'image/jpeg' });
                try {
                  const thumbUrl = await videoService.uploadVideoFile(thumbFile, null, { skipValidation: true });
                  resolve(thumbUrl);
                } catch (e) {
                  resolve(null);
                }
              }, 'image/jpeg', 0.65);
            } catch (err) {
              URL.revokeObjectURL(url);
              resolve(null);
            }
          };

          video.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        } else {
          const img = new Image();
          const url = URL.createObjectURL(fileOrBlob);
          img.src = url;
          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              const width = Math.min(500, img.width || 500);
              const height = Math.round((img.height / (img.width || 1)) * width) || 750;
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, width, height);
              URL.revokeObjectURL(url);

              canvas.toBlob(async (blob) => {
                if (!blob) { resolve(null); return; }
                const thumbFile = new File([blob], `thumb_${Date.now()}.jpg`, { type: 'image/jpeg' });
                try {
                  const thumbUrl = await videoService.uploadVideoFile(thumbFile, null, { skipValidation: true });
                  resolve(thumbUrl);
                } catch (e) {
                  resolve(null);
                }
              }, 'image/jpeg', 0.65);
            } catch (err) {
              URL.revokeObjectURL(url);
              resolve(null);
            }
          };
          img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        }
      } catch (err) {
        resolve(null);
      }
    });
  },

  /**
   * Upload video file to Supabase Storage bucket 'homepage-videos' with up to 200MB support & progress
   */
  async uploadVideoFile(file, onProgress, options = {}) {
    if (!supabase) throw new Error('Supabase client is not configured.');
    if (!file) throw new Error('No file provided for upload.');

    // 1. Validate file size before upload starts
    // Requirement 4: Show error: "Video exceeds 50MB limit" before upload starts
    // Requirement 1: Support MP4 videos up to 200MB (unless skipValidation / allowLarge is enabled)
    if (!options.skipValidation && !options.allowLarge && file.size > 50 * 1024 * 1024) {
      if (file.size > 200 * 1024 * 1024) {
        throw new Error('Video exceeds 200MB limit');
      }
      throw new Error('Video exceeds 50MB limit');
    }

    // Log current Supabase auth session & exact role
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session || null;
    const role = session?.user?.role || session?.role || 'anon';

    const bucketName = 'homepage-videos';
    const cleanName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const fileName = `${Date.now()}_${cleanName}`;
    const filePath = `videos/${fileName}`;

    if (!session) {
      try {
        await supabase.auth.signInAnonymously();
      } catch (anonErr) {
      }
    }

    // Use XHR for accurate real-time upload progress percentage (0% -> 100%) and supporting files up to 200MB
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
    const accessToken = session?.access_token || anonKey;

    if (onProgress || file.size > 10 * 1024 * 1024) {
      try {
        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('POST', `${supabaseUrl}/storage/v1/object/${bucketName}/${filePath}`, true);
          xhr.setRequestHeader('apikey', anonKey);
          xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
          xhr.setRequestHeader('cache-control', '3600');
          xhr.setRequestHeader('x-upsert', 'true');

          if (xhr.upload && onProgress) {
            xhr.upload.onprogress = (e) => {
              if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                onProgress(percent);
              }
            };
          }

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              if (onProgress) onProgress(100);
              resolve();
            } else {
              let errMsg = xhr.responseText;
              try {
                const parsed = JSON.parse(xhr.responseText);
                if (parsed.message || parsed.error) errMsg = parsed.message || parsed.error;
              } catch (e) {}
              reject(new Error(errMsg || `Upload failed with status ${xhr.status}`));
            }
          };

          xhr.onerror = () => reject(new Error('Network connection error during file upload'));
          xhr.send(file);
        });

        const { data: publicData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
        return publicData?.publicUrl || '';
      } catch (xhrErr) {
      }
    }

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      if (error.message && error.message.includes('row-level security policy')) {
      }
      throw error;
    }

    if (onProgress) onProgress(100);

    const { data: publicData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    return publicData?.publicUrl || '';
  },

  /**
   * Create a new video record
   */
  async createVideo(videoData) {
    if (!supabase) throw new Error('Supabase client is not configured.');

    // Log current session before inserting record
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session || null;
    const role = session?.user?.role || session?.role || 'anon';

    // Calculate next sort_order
    const { data: existing } = await supabase
      .from('homepage_videos')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextSortOrder = (existing && existing.length > 0 && existing[0].sort_order !== null)
      ? Number(existing[0].sort_order) + 1
      : 1;

    const payload = {
      title: videoData.title || 'Untitled Video',
      video_url: videoData.video_url || '',
      instagram_url: videoData.instagram_url || '',
      thumbnail_url: videoData.thumbnail_url || '',
      is_active: videoData.is_active !== undefined ? videoData.is_active : true,
      sort_order: videoData.sort_order !== undefined ? Number(videoData.sort_order) : nextSortOrder,
    };

    const { data, error } = await supabase
      .from('homepage_videos')
      .insert([payload])
      .select()
      .single();

    if (error) {
      if (error.message && error.message.includes('row-level security policy')) {
      }
      throw error;
    }
    return data;
  },

  /**
   * Update an existing video record
   */
  async updateVideo(id, updates) {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const { data, error } = await supabase
      .from('homepage_videos')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }
    return data;
  },

  /**
   * Delete a video record (and storage file if hosted on Supabase storage)
   */
  async deleteVideo(video) {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const id = typeof video === 'object' ? video.id : video;
    const videoUrl = typeof video === 'object' ? video.video_url : null;

    // Attempt to delete storage object if it's stored in homepage-videos
    if (videoUrl && videoUrl.includes('/storage/v1/object/public/homepage-videos/')) {
      try {
        const pathParts = videoUrl.split('/storage/v1/object/public/homepage-videos/');
        if (pathParts.length > 1) {
          await supabase.storage.from('homepage-videos').remove([decodeURIComponent(pathParts[1])]);
        }
      } catch (storageErr) {
      }
    }

    const { error } = await supabase
      .from('homepage_videos')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }
    return true;
  },

  /**
   * Reorder multiple videos
   */
  async reorderVideos(orderedIds) {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const updates = orderedIds.map((id, index) =>
      supabase
        .from('homepage_videos')
        .update({ sort_order: index + 1 })
        .eq('id', id)
    );

    await Promise.all(updates);
    return true;
  }
};
