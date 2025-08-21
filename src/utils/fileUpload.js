// Enhanced file upload utility with IndexedDB support
// This stores audio files as blob data in IndexedDB for better storage capacity

import { saveFileToLocalFolder, getLocalFilesList, deleteLocalFile, getLocalAudioFileUrl } from './localFileStorage';

export const uploadAudioFile = async (file) => {
  try {
    console.log('uploadAudioFile: Starting upload for file:', file.name);
    
    // Use local file storage instead of IndexedDB
    const result = await saveFileToLocalFolder(file);
    
    if (result.success) {
      console.log('uploadAudioFile: File saved to local folder successfully:', result.filename);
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

export const convertFileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    reader.readAsDataURL(file);
  });
};



export const getStoredAudioFiles = async () => {
  try {
    const files = await getAllAudioFiles();
    const filesObj = {};
    files.forEach(file => {
      filesObj[file.filename] = file;
    });
    return filesObj;
  } catch (error) {
    console.error('Error reading stored audio files:', error);
    return {};
  }
};

export const getAudioFileUrl = async (filename) => {
  try {
    // Try to get from local file storage first
    const url = getLocalAudioFileUrl(filename);
    return url;
  } catch (error) {
    console.error('Error getting audio file URL:', error);
    // Fallback to public folder
    return `/all-songs/${filename}`;
  }
};

export const deleteStoredAudioFile = async (filename) => {
  try {
    const result = deleteLocalFile(filename);
    console.log('Audio file deleted from local storage:', filename);
    return result;
  } catch (error) {
    console.error('Error deleting audio file:', error);
    return false;
  }
};

export const getStoredAudioFilesList = async () => {
  try {
    // Use local file storage
    const files = getLocalFilesList();
    return files;
  } catch (error) {
    console.error('Error getting stored audio files list:', error);
    return [];
  }
};

export const validateAudioFile = (file) => {
  const errors = [];
  
  // Check file type
  if (!file.type.startsWith('audio/')) {
    errors.push('File must be an audio file');
  }
  
  // Check file size (max 50MB)
  const maxSize = 50 * 1024 * 1024; // 50MB in bytes
  if (file.size > maxSize) {
    errors.push('File size must be less than 50MB');
  }
  
  // Check file extension
  const allowedExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.ogg'];
  const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  if (!allowedExtensions.includes(fileExtension)) {
    errors.push('File must be MP3, WAV, M4A, AAC, or OGG format');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const generateUniqueFilename = (originalFilename) => {
  // Generate a unique filename based on original filename
  const baseName = originalFilename.substring(0, originalFilename.lastIndexOf('.'));
  const extension = originalFilename.substring(originalFilename.lastIndexOf('.'));
  const timestamp = Date.now();
  
  // Clean the base name (remove special characters that might cause issues)
  const cleanBaseName = baseName.replace(/[^a-zA-Z0-9\s\-_]/g, '').trim();
  
  return `${cleanBaseName}_${timestamp}${extension}`;
};

// Utility function to format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
