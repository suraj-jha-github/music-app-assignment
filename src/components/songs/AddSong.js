import React, { useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Paper,
  IconButton,
  LinearProgress
} from '@mui/material';
import { 
  ArrowBack as ArrowBackIcon, 
  Add as AddIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon
} from '@mui/icons-material';
import { addSong } from '../../store/slices/songsSlice';
import { uploadAudioFile, validateAudioFile, formatFileSize } from '../../utils/fileUpload';

const AddSong = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    title: '',
    singer: '',
    year: '',
    genre: '',
    album: '',
    duration: '',
    filename: ''
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const genres = ['Pop', 'Rock', 'Hip Hop', 'R&B', 'Electronic', 'Country', 'Jazz', 'Classical', 'Folk', 'Other'];
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      handleFileValidation(file);
    }
  };

  const handleFileValidation = (file) => {
    const validation = validateAudioFile(file);
    if (validation.isValid) {
      setSelectedFile(file);
      setFormData(prev => ({
        ...prev,
        filename: file.name
      }));
      setErrors(prev => ({ ...prev, file: '' }));
      
      // Create audio preview
      const audio = new Audio(URL.createObjectURL(file));
      setAudioPreview(audio);
      
      // Try to get duration
      audio.addEventListener('loadedmetadata', () => {
        const duration = Math.floor(audio.duration);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        setFormData(prev => ({
          ...prev,
          duration: `${minutes}:${seconds.toString().padStart(2, '0')}`
        }));
      });
    } else {
      setErrors(prev => ({ ...prev, file: validation.errors.join(', ') }));
      setSelectedFile(null);
      setAudioPreview(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileValidation(file);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const result = await uploadAudioFile(selectedFile);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (result.success) {
        // Add the song to Redux store
        const songData = {
          ...formData,
          year: parseInt(formData.year),
          id: Date.now(),
          filename: result.filename
        };
        
        dispatch(addSong(songData));
        
        setFormData(prev => ({
          ...prev,
          filename: result.filename
        }));
        setSuccess(true);
        
        setTimeout(() => {
          navigate('/songs');
        }, 1500);
      } else {
        setErrors(prev => ({ ...prev, file: result.error }));
      }
    } catch (error) {
      setErrors(prev => ({ ...prev, file: error.message }));
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handlePlayPause = () => {
    if (!audioPreview) return;

    if (isPlaying) {
      audioPreview.pause();
      setIsPlaying(false);
    } else {
      audioPreview.play();
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    if (audioPreview) {
      audioPreview.pause();
      audioPreview.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setAudioPreview(null);
    setFormData(prev => ({ ...prev, filename: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.singer.trim()) {
      newErrors.singer = 'Singer is required';
    }
    
    if (!formData.year) {
      newErrors.year = 'Year is required';
    }
    
    if (!formData.genre) {
      newErrors.genre = 'Genre is required';
    }
    
    if (!formData.album.trim()) {
      newErrors.album = 'Album is required';
    }
    
    if (!formData.duration.trim()) {
      newErrors.duration = 'Duration is required';
    }
    
    if (!selectedFile) {
      newErrors.file = 'Audio file is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      await handleFileUpload();
    }
  };

  const handleBack = () => {
    navigate('/songs');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            sx={{ mr: 2 }}
          >
            Back to Songs
          </Button>
          <Typography variant="h4" component="h1">
            Add New Song
          </Typography>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Song Added Successfully!
            </Typography>
            <Typography variant="body2" paragraph>
              The audio file has been downloaded to your Downloads folder.
            </Typography>
            <Typography variant="body2" paragraph>
              <strong>Next Steps:</strong>
            </Typography>
            <Box component="ol" sx={{ pl: 2, mb: 2 }}>
              <li>Copy the downloaded file to <strong>data/uploaded-songs/</strong> folder in your project</li>
              <li>Refresh the songs list to see your new song</li>
              <li>The song will then be available for playback!</li>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Redirecting to songs list in a few seconds...
            </Typography>
          </Alert>
        )}

        <Card>
          <CardContent>
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Song Title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    error={!!errors.title}
                    helperText={errors.title}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Singer/Artist"
                    name="singer"
                    value={formData.singer}
                    onChange={handleInputChange}
                    error={!!errors.singer}
                    helperText={errors.singer}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={!!errors.year} required>
                    <InputLabel>Release Year</InputLabel>
                    <Select
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      label="Release Year"
                    >
                      {years.map(year => (
                        <MenuItem key={year} value={year}>
                          {year}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth error={!!errors.genre} required>
                    <InputLabel>Genre</InputLabel>
                    <Select
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      label="Genre"
                    >
                      {genres.map(genre => (
                        <MenuItem key={genre} value={genre}>
                          {genre}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Album"
                    name="album"
                    value={formData.album}
                    onChange={handleInputChange}
                    error={!!errors.album}
                    helperText={errors.album}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Duration (e.g., 3:45)"
                    name="duration"
                    value={formData.duration}
                    onChange={handleInputChange}
                    error={!!errors.duration}
                    helperText={errors.duration}
                    placeholder="3:45"
                    required
                  />
                </Grid>
                
                {/* Audio File Upload Section */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Audio File Upload
                  </Typography>
                  
                  {/* File Upload Area */}
                  <Box
                    sx={{
                      border: '2px dashed',
                      borderColor: selectedFile ? 'success.main' : 'grey.300',
                      borderRadius: 2,
                      p: 3,
                      textAlign: 'center',
                      bgcolor: selectedFile ? 'success.50' : 'grey.50',
                      cursor: 'pointer',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'primary.50'
                      }
                    }}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                    
                    {!selectedFile ? (
                      <>
                        <CloudUploadIcon sx={{ fontSize: 48, color: 'grey.500', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                          Drop audio file here or click to browse
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Supports MP3, WAV, M4A, AAC, OGG (Max 50MB)
                        </Typography>
                      </>
                    ) : (
                      <Box>
                        <Typography variant="h6" color="success.main" sx={{ mb: 1 }}>
                          File Selected: {selectedFile.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          Size: {formatFileSize(selectedFile.size)} | Type: {selectedFile.type}
                        </Typography>
                        
                        {/* Audio Preview Controls */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
                          <IconButton
                            color="primary"
                            onClick={handlePlayPause}
                            size="small"
                          >
                            {isPlaying ? <PauseIcon /> : <PlayIcon />}
                          </IconButton>
                          <IconButton
                            color="secondary"
                            onClick={handleStop}
                            size="small"
                          >
                            <StopIcon />
                          </IconButton>
                        </Box>
                        
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={handleRemoveFile}
                          size="small"
                        >
                          Remove File
                        </Button>
                      </Box>
                    )}
                  </Box>
                  
                  {errors.file && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                      {errors.file}
                    </Alert>
                  )}
                </Grid>
                
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                    <Button
                      variant="outlined"
                      onClick={handleBack}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<AddIcon />}
                      size="large"
                      disabled={uploading || !selectedFile}
                    >
                      {uploading ? 'Uploading...' : 'Add Song'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
        
        {/* Upload Progress */}
        {uploading && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Uploading audio file...
            </Typography>
            <LinearProgress variant="determinate" value={uploadProgress} />
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default AddSong;
