import { useState } from 'react';
import { Upload, X, Loader, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';
import axios from 'axios';
import { optimizeImage, isImageSizeValid, formatFileSize } from '../../../utils/imageOptimizer';

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  required?: boolean;
}

export function ImageUploader({ value, onChange, label, required }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  // ImgBB API Key - Users need to add this to their .env.local
  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY || '';

  const uploadToImgBB = async (file: File) => {
    try {
      setError('');
      setUploading(true);

      if (!IMGBB_API_KEY) {
        setError('ImgBB API key not configured. Please add VITE_IMGBB_API_KEY to your .env.local file or use URL input.');
        setUploading(false);
        return;
      }

      // Create form data
      const formData = new FormData();
      formData.append('image', file);
      formData.append('key', IMGBB_API_KEY);

      // Upload to ImgBB
      const response = await axios.post('https://api.imgbb.com/1/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && response.data.data && response.data.data.url) {
        onChange(response.data.data.url);
      } else {
        throw new Error('Invalid response from ImgBB');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.response?.data?.error?.message || err.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 32MB for ImgBB)
    if (file.size > 32 * 1024 * 1024) {
      setError('Image size must be less than 32MB');
      return;
    }

    try {
      setUploading(true);
      setError('Optimizing image...');
      
      // Optimize image if it's larger than 2MB
      let fileToUpload: File | Blob = file;
      if (file.size > 2 * 1024 * 1024) {
        const optimizedBlob = await optimizeImage(file, {
          maxWidth: 1920,
          maxHeight: 1080,
          quality: 0.85,
          format: 'jpeg'
        });
        
        // Convert blob to file
        fileToUpload = new File([optimizedBlob], file.name, { type: 'image/jpeg' });
        
        console.log(`✅ Image optimized: ${formatFileSize(file.size)} → ${formatFileSize(fileToUpload.size)}`);
      }
      
      setError('');
      await uploadToImgBB(fileToUpload as File);
    } catch (err: any) {
      setError('Failed to optimize image: ' + err.message);
      setUploading(false);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput('');
      setShowUrlInput(false);
    }
  };

  const handleRemove = () => {
    onChange('');
    setError('');
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-900">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Current Image Preview */}
      {value && (
        <div className="relative inline-block">
          <img
            src={value}
            alt="Preview"
            className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300"
            onError={(e) => {
              e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Invalid+Image';
            }}
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Upload/Input Options */}
      {!value && (
        <div className="space-y-3">
          {/* File Upload */}
          <div className="flex items-center gap-2">
            <label className="flex-1 flex flex-col items-center justify-center px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden"
              />
              {uploading ? (
                <div className="text-center">
                  <Loader className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Uploading to ImgBB...</p>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">Upload Image to ImgBB</p>
                  <p className="text-xs text-gray-500 mt-1">Click to browse (Max 32MB)</p>
                </div>
              )}
            </label>
          </div>

          {/* URL Input Toggle */}
          {!showUrlInput ? (
            <button
              type="button"
              onClick={() => setShowUrlInput(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <LinkIcon className="w-4 h-4" />
              Or paste image URL
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={handleUrlSubmit}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUrlInput(false);
                  setUrlInput('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">{error}</p>
          {!IMGBB_API_KEY && (
            <div className="mt-2 text-xs text-yellow-700">
              <p className="font-medium mb-1">To enable ImgBB uploads:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Get free API key from <a href="https://api.imgbb.com/" target="_blank" rel="noopener noreferrer" className="underline">imgbb.com</a></li>
                <li>Add to .env.local: <code className="bg-yellow-100 px-1 rounded">VITE_IMGBB_API_KEY=your_key</code></li>
                <li>Restart dev server</li>
              </ol>
              <p className="mt-2">Or use the URL input option above.</p>
            </div>
          )}
        </div>
      )}

      {/* Hidden input for form validation */}
      {required && (
        <input
          type="hidden"
          value={value}
          required={required}
        />
      )}
    </div>
  );
}
