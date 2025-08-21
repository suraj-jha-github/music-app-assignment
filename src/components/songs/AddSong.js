import React, { useState } from 'react';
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
  Paper
} from '@mui/material';
import { ArrowBack as ArrowBackIcon, Add as AddIcon } from '@mui/icons-material';
import { addSong } from '../../store/slices/songsSlice';

const AddSong = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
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
    
    if (!formData.filename.trim()) {
      newErrors.filename = 'Filename is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      const songData = {
        ...formData,
        year: parseInt(formData.year),
        id: Date.now()
      };
      
      dispatch(addSong(songData));
      setSuccess(true);
      
      // Reset form
      setFormData({
        title: '',
        singer: '',
        year: '',
        genre: '',
        album: '',
        duration: '',
        filename: ''
      });
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/songs');
      }, 1500);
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
            Song added successfully! Redirecting to songs list...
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
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Audio Filename"
                    name="filename"
                    value={formData.filename}
                    onChange={handleInputChange}
                    error={!!errors.filename}
                    helperText={errors.filename || "Enter the audio file name (e.g., song.mp3)"}
                    required
                  />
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
                    >
                      Add Song
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Paper>
    </Container>
  );
};

export default AddSong;
