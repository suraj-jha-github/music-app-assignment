// IndexedDB utility for storing large audio files
// This provides much larger storage capacity than localStorage

const DB_NAME = 'MusicAppDB';
const DB_VERSION = 1;
const AUDIO_STORE = 'audioFiles';

// Initialize IndexedDB
export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => {
      console.error('Failed to open IndexedDB:', request.error);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      resolve(request.result);
    };
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create audio files store
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        const audioStore = db.createObjectStore(AUDIO_STORE, { keyPath: 'filename' });
        audioStore.createIndex('originalName', 'originalName', { unique: false });
        audioStore.createIndex('uploadedAt', 'uploadedAt', { unique: false });
        console.log('Created audio files store');
      }
    };
  });
};

// Store audio file in IndexedDB
export const storeAudioFile = async (fileData) => {
  try {
    const db = await initDB();
    const transaction = db.transaction([AUDIO_STORE], 'readwrite');
    const store = transaction.objectStore(AUDIO_STORE);
    
    const request = store.put(fileData);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log('Audio file stored successfully:', fileData.filename);
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Failed to store audio file:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Error storing audio file:', error);
    throw error;
  }
};

// Get audio file from IndexedDB
export const getAudioFile = async (filename) => {
  try {
    const db = await initDB();
    const transaction = db.transaction([AUDIO_STORE], 'readonly');
    const store = transaction.objectStore(AUDIO_STORE);
    
    const request = store.get(filename);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve(request.result);
      };
      
      request.onerror = () => {
        console.error('Failed to get audio file:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Error getting audio file:', error);
    return null;
  }
};

// Get all audio files from IndexedDB
export const getAllAudioFiles = async () => {
  try {
    const db = await initDB();
    const transaction = db.transaction([AUDIO_STORE], 'readonly');
    const store = transaction.objectStore(AUDIO_STORE);
    
    const request = store.getAll();
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        resolve(request.result || []);
      };
      
      request.onerror = () => {
        console.error('Failed to get all audio files:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Error getting all audio files:', error);
    return [];
  }
};

// Delete audio file from IndexedDB
export const deleteAudioFile = async (filename) => {
  try {
    const db = await initDB();
    const transaction = db.transaction([AUDIO_STORE], 'readwrite');
    const store = transaction.objectStore(AUDIO_STORE);
    
    const request = store.delete(filename);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log('Audio file deleted successfully:', filename);
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Failed to delete audio file:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Error deleting audio file:', error);
    return false;
  }
};

// Get audio file URL (blob URL for playback)
export const getAudioFileUrl = async (filename) => {
  try {
    const fileData = await getAudioFile(filename);
    
    if (fileData && fileData.blob) {
      // Create a blob URL from the stored blob data
      const blob = new Blob([fileData.blob], { type: fileData.type });
      const url = URL.createObjectURL(blob);
      return url;
    }
    
    // Fallback to public folder
    return `/all-songs/${filename}`;
  } catch (error) {
    console.error('Error getting audio file URL:', error);
    // Fallback to public folder
    return `/all-songs/${filename}`;
  }
};

// Convert file to blob for storage
export const fileToBlob = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      resolve(reader.result);
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file as blob'));
    };
    
    reader.readAsArrayBuffer(file);
  });
};

// Get storage usage info
export const getStorageInfo = async () => {
  try {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const estimate = await navigator.storage.estimate();
      return {
        quota: estimate.quota,
        usage: estimate.usage,
        usagePercentage: estimate.quota ? Math.round((estimate.usage / estimate.quota) * 100) : 0
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting storage info:', error);
    return null;
  }
};

// Clear all audio files (for cleanup)
export const clearAllAudioFiles = async () => {
  try {
    const db = await initDB();
    const transaction = db.transaction([AUDIO_STORE], 'readwrite');
    const store = transaction.objectStore(AUDIO_STORE);
    
    const request = store.clear();
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log('All audio files cleared');
        resolve(true);
      };
      
      request.onerror = () => {
        console.error('Failed to clear audio files:', request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error('Error clearing audio files:', error);
    return false;
  }
};
