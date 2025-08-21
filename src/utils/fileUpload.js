// File upload utility for handling audio file operations
import { saveFileToLocalFolder, getLocalFilesList, deleteLocalFile, getLocalAudioFileUrl } from './localFileStorage';

// Validate audio file before upload
export const validateAudioFile = (file) => {
  const errors = [];
  
  // Check file type
  const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/aac', 'audio/ogg'];
  if (!allowedTypes.includes(file.type)) {
    errors.push('Only MP3, WAV, M4A, AAC, and OGG files are allowed');
  }
  
  // Check file size (50MB limit)
  const maxSize = 50 * 1024 * 1024; // 50MB in bytes
  if (file.size > maxSize) {
    errors.push('File size must be less than 50MB');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Generate unique filename to prevent conflicts
export const generateUniqueFilename = (originalName) => {
  const timestamp = Date.now();
  const extension = originalName.split('.').pop();
  const nameWithoutExt = originalName.replace(`.${extension}`, '');
  return `${nameWithoutExt}_${timestamp}.${extension}`;
};

// Upload audio file to local storage
export const uploadAudioFile = async (file) => {
  try {
    const result = await saveFileToLocalFolder(file);
    
    if (result.success) {
      return result;
    } else {
      return result;
    }
  } catch (error) {
    console.error('uploadAudioFile: Error during upload:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get list of all uploaded files
export const getStoredAudioFilesList = async () => {
  try {
    const files = getLocalFilesList();
    return files;
  } catch (error) {
    console.error('Error getting stored audio files list:', error);
    return [];
  }
};

// Delete stored audio file
export const deleteStoredAudioFile = async (filename) => {
  try {
    const result = deleteLocalFile(filename);
    return result;
  } catch (error) {
    console.error('Error deleting audio file:', error);
    return false;
  }
};

// Get audio file URL for playback
export const getAudioFileUrl = async (filename) => {
  try {
    const url = getLocalAudioFileUrl(filename);
    return url;
  } catch (error) {
    console.error('Error getting audio file URL:', error);
    return `/all-songs/${filename}`;
  }
};

// Format file size for display
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
