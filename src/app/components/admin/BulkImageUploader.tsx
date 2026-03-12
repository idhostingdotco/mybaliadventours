import { useState } from 'react';
import { Upload, X, Loader, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

interface BulkImageUploaderProps {
  onImagesUploaded: (urls: string[]) => void;
  label?: string;
}

export function BulkImageUploader({ onImagesUploaded, label = 'Upload Images' }: BulkImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ total: number; completed: number; failed: number }>({ 
    total: 0, 
    completed: 0, 
    failed: 0 
  });

  const uploadToImgBB = async (file: File): Promise<string | null> => {
    const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
    
    if (!apiKey || apiKey === 'your_imgbb_api_key_here') {
      throw new Error('ImgBB API key not configured');
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (data.success) {
        return data.data.url;
      } else {
        console.error('ImgBB upload failed:', data);
        return null;
      }
    } catch (error) {
      console.error('Error uploading to ImgBB:', error);
      return null;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      toast.error('Please select valid image files');
      return;
    }

    if (imageFiles.length > 20) {
      toast.error('Maximum 20 images at once');
      return;
    }

    setUploading(true);
    setUploadProgress({ total: imageFiles.length, completed: 0, failed: 0 });
    
    const uploadedUrls: string[] = [];
    let completed = 0;
    let failed = 0;

    try {
      // Upload images one by one to avoid rate limiting
      for (const file of imageFiles) {
        const url = await uploadToImgBB(file);
        
        if (url) {
          uploadedUrls.push(url);
          completed++;
        } else {
          failed++;
        }
        
        setUploadProgress({ total: imageFiles.length, completed, failed });
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      if (uploadedUrls.length > 0) {
        onImagesUploaded(uploadedUrls);
        toast.success(`Successfully uploaded ${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''}`);
      }
      
      if (failed > 0) {
        toast.error(`${failed} image${failed > 1 ? 's' : ''} failed to upload`);
      }
    } catch (error) {
      console.error('Bulk upload error:', error);
      toast.error('Error during bulk upload. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress({ total: 0, completed: 0, failed: 0 });
      // Reset file input
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-gray-900">
        {label}
      </label>
      
      <div className="relative">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
          id="bulk-image-upload"
        />
        
        <label
          htmlFor="bulk-image-upload"
          className={`
            flex flex-col items-center justify-center
            w-full px-6 py-8 border-2 border-dashed rounded-xl
            cursor-pointer transition-all
            ${uploading 
              ? 'border-orange-400 bg-orange-50 cursor-not-allowed' 
              : 'border-gray-300 bg-gray-50 hover:border-orange-500 hover:bg-orange-50'
            }
          `}
        >
          {uploading ? (
            <div className="text-center space-y-3">
              <Loader className="w-10 h-10 text-orange-600 animate-spin mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-gray-900">
                  Uploading {uploadProgress.completed + 1} of {uploadProgress.total}...
                </p>
                <div className="flex items-center justify-center gap-4 text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <Check className="w-3 h-3 text-green-600" />
                    {uploadProgress.completed} completed
                  </span>
                  {uploadProgress.failed > 0 && (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 text-red-600" />
                      {uploadProgress.failed} failed
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-3">
                <ImageIcon className="w-8 h-8 text-orange-600" />
              </div>
              <p className="text-sm font-semibold text-gray-900 mb-1">
                Click to upload multiple images
              </p>
              <p className="text-xs text-gray-500 text-center">
                Select up to 20 images at once<br/>
                PNG, JPG, GIF up to 10MB each
              </p>
            </>
          )}
        </label>
      </div>

      <p className="text-xs text-gray-500">
        💡 Tip: You can select multiple images at once (Ctrl/Cmd + Click or Shift + Click)
      </p>
    </div>
  );
}
