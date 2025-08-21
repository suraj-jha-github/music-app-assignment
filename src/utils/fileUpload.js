// File upload utility for development
// This creates a download link and provides instructions for manual file placement

export const uploadAudioFile = async (file) => {
  try {
    console.log('uploadAudioFile: Starting upload for file:', file.name);
    
    // Generate unique filename
    const filename = generateUniqueFilename(file.name);
    console.log('uploadAudioFile: Generated filename:', filename);
    
    // Create a download link for the user to manually save the file
    const downloadLink = document.createElement('a');
    downloadLink.href = URL.createObjectURL(file);
    downloadLink.download = filename;
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(downloadLink.href);
    
    // Show detailed instructions to user
    const instructions = `
File "${filename}" has been downloaded to your Downloads folder.

IMPORTANT: To make this song work in the app, you need to:

1. Go to your project folder: D:\\personal\\14.Assignment\\Music-App
2. Navigate to: public\\all-songs\\
3. Copy the downloaded file "${filename}" from your Downloads folder to public\\all-songs\\
4. Refresh the app

This is a development setup - in production, files would be uploaded to a server.
    `;
    
    alert(instructions);
    
    return {
      success: true,
      filename: filename,
      size: file.size,
      type: file.type,
      url: `/all-songs/${filename}`,
      note: 'File downloaded - please copy to public/all-songs folder'
    };
    
  } catch (error) {
    console.error('uploadAudioFile: Error during upload:', error);
    return {
      success: false,
      error: error.message
    };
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
