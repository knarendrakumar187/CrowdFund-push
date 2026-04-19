import React, { useCallback, useState } from 'react';
import api from '../../api/axios';
import { UploadCloud, X } from 'lucide-react';
import toast from 'react-hot-toast';

const ImageUploader = ({ campaignId, onImagesUploaded, existingImages = [] }) => {
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState(existingImages);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (files.length + images.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));

    try {
      // If we don't have a campaign ID yet (creating new), we handle this in the form submit
      if (!campaignId) {
        // Just return the raw files to the parent component for later upload
        if (onImagesUploaded) {
          onImagesUploaded(files); // Note: parent needs to distinguish between files and URLs
        }
        return;
      }

      const { data } = await api.post(`/campaigns/${campaignId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setImages(data.data.images);
      if (onImagesUploaded) {
        onImagesUploaded(data.data.images);
      }
      toast.success('Images uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload images');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    // Handling deletion would ideally require an API call to remove from Cloudinary
    // For now, we just remove from UI array (full implementation would update campaign)
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
    if (onImagesUploaded) onImagesUploaded(newImages);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-center w-full mb-4">
        <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadCloud className="w-10 h-10 mb-3 text-gray-400" />
            <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-gray-500">SVG, PNG, JPG or GIF (MAX. 5 images)</p>
          </div>
          <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileChange} disabled={uploading} />
        </label>
      </div>
      
      {uploading && <p className="text-sm text-primary-600 text-center mb-4 animate-pulse">Uploading images...</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {images.map((img, idx) => (
            <div key={idx} className="relative group rounded-md overflow-hidden aspect-video border border-gray-200">
              <img src={img instanceof File ? URL.createObjectURL(img) : img} alt={`Upload ${idx}`} className="object-cover w-full h-full" />
              <button 
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
