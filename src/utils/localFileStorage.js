// Local file storage utility for saving uploaded songs to data/uploaded-songs folder
import { validateAudioFile, generateUniqueFilename, formatFileSize } from './fileUpload';

// Save file to local folder (downloads file and tracks metadata)
export const saveFileToLocalFolder = async (file) => {
  try {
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
    
    // Save file metadata to localStorage
    const fileData = {
      filename: filename,
      originalName: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      localPath: `data/uploaded-songs/${filename}`,
      url: `/data/uploaded-songs/${filename}`
    };
    
    const savedFiles = getLocalFileMetadata();
    savedFiles[filename] = fileData;
    localStorage.setItem('music-app-local-files', JSON.stringify(savedFiles));
    
    // Download file to user's Downloads folder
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
      return fileData.url;
    }
    
    // Fallback to public folder if file not found
    return `/all-songs/${filename}`;
  } catch (error) {
    console.error('Error getting local audio file URL:', error);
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
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting local file:', error);
    return false;
  }
};
