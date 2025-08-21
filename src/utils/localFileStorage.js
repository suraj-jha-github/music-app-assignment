// Local file storage utility for saving uploaded songs to data/uploaded-songs folder
// This provides a simple and reliable way to store and play uploaded audio files

import { validateAudioFile, generateUniqueFilename, formatFileSize } from './fileUpload';

// Function to save file to local folder (simulated for browser environment)
export const saveFileToLocalFolder = async (file) => {
  try {
    console.log('saveFileToLocalFolder: Starting file save for:', file.name);
    
    // Validate the file first
    const validation = validateAudioFile(file);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(', ')
      };
    }
    
    // Generate unique filename
    const filename = generateUniqueFilename(file.name);
    console.log('saveFileToLocalFolder: Generated filename:', filename);
    
    // In a browser environment, we'll use localStorage to track file metadata
    // and provide instructions for manual file placement
    const fileData = {
      filename: filename,
      originalName: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      localPath: `data/uploaded-songs/${filename}`,
      url: `/data/uploaded-songs/${filename}` // URL for playback
    };
    
    // Save file metadata to localStorage
    const savedFiles = getLocalFileMetadata();
    savedFiles[filename] = fileData;
    localStorage.setItem('music-app-local-files', JSON.stringify(savedFiles));
    
    // Create download link for user to save file manually
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(file);
    downloadLink.download = filename;
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);
    
    // Show instructions to user
    const instructions = `
File "${filename}" has been downloaded to your Downloads folder.

IMPORTANT: To make this song work in the app, you need to:

1. Create a folder: data/uploaded-songs/ in your project root
2. Copy the downloaded file "${filename}" from Downloads to data/uploaded-songs/
3. Refresh the app

The song will then be available for playback!
    `;
    
    alert(instructions);
    
    console.log('saveFileToLocalFolder: File saved successfully:', filename);
    
    return {
      success: true,
      filename: filename,
      size: file.size,
      type: file.type,
      url: `/data/uploaded-songs/${filename}`,
      note: 'File downloaded - please copy to data/uploaded-songs folder',
      localPath: `data/uploaded-songs/${filename}`
    };
    
  } catch (error) {
    console.error('saveFileToLocalFolder: Error during save:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Get all local file metadata from localStorage
export const getLocalFileMetadata = () => {
  try {
    const saved = localStorage.getItem('music-app-local-files');
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error('Error reading local file metadata:', error);
    return {};
  }
};

// Get list of all uploaded files
export const getLocalFilesList = () => {
  try {
    const savedFiles = getLocalFileMetadata();
    return Object.keys(savedFiles).map(filename => ({
      filename: filename,
      originalName: savedFiles[filename].originalName,
      size: savedFiles[filename].size,
      type: savedFiles[filename].type,
      uploadedAt: savedFiles[filename].uploadedAt,
      localPath: savedFiles[filename].localPath
    }));
  } catch (error) {
    console.error('Error getting local files list:', error);
    return [];
  }
};

// Get audio file URL for playback
export const getLocalAudioFileUrl = (filename) => {
  try {
    const savedFiles = getLocalFileMetadata();
    const fileData = savedFiles[filename];
    
    if (fileData) {
      // Return the local path URL
      return fileData.url;
    }
    
    // Fallback to public folder if file not found
    return `/all-songs/${filename}`;
  } catch (error) {
    console.error('Error getting local audio file URL:', error);
    // Fallback to public folder
    return `/all-songs/${filename}`;
  }
};

// Delete local file metadata
export const deleteLocalFile = (filename) => {
  try {
    const savedFiles = getLocalFileMetadata();
    if (savedFiles[filename]) {
      delete savedFiles[filename];
      localStorage.setItem('music-app-local-files', JSON.stringify(savedFiles));
      console.log('Local file metadata deleted:', filename);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting local file:', error);
    return false;
  }
};

// Check if a file exists in the local folder
export const checkLocalFileExists = async (filename) => {
  try {
    // Try to fetch the file to see if it exists
    const response = await fetch(`/data/uploaded-songs/${filename}`, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.error('Error checking if local file exists:', error);
    return false;
  }
};

// Get storage info for local files
export const getLocalStorageInfo = () => {
  try {
    const savedFiles = getLocalFileMetadata();
    const totalSize = Object.values(savedFiles).reduce((sum, file) => sum + file.size, 0);
    const fileCount = Object.keys(savedFiles).length;
    
    return {
      fileCount,
      totalSize,
      totalSizeFormatted: formatFileSize(totalSize),
      files: Object.values(savedFiles)
    };
  } catch (error) {
    console.error('Error getting local storage info:', error);
    return {
      fileCount: 0,
      totalSize: 0,
      totalSizeFormatted: '0 Bytes',
      files: []
    };
  }
};

// Clear all local file metadata
export const clearAllLocalFiles = () => {
  try {
    localStorage.removeItem('music-app-local-files');
    console.log('All local file metadata cleared');
    return true;
  } catch (error) {
    console.error('Error clearing local file metadata:', error);
    return false;
  }
};
