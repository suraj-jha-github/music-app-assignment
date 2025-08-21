import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  Paper,
  CircularProgress,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  PlaylistAdd as PlaylistAddIcon,
} from '@mui/icons-material';
import { setSongs, deleteSong, setFilters, applyFilters, setCurrentlyPlaying, clearAllSongs, addSong } from '../../store/slices/songsSlice';
import { getAudioFileUrl, getStoredAudioFilesList, deleteStoredAudioFile, formatFileSize } from '../../utils/fileUpload';

// Component for displaying uploaded files
const UploadedFilesSection = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadUploadedFiles = async () => {
    try {
      setLoading(true);
      const files = await getStoredAudioFilesList();
      setUploadedFiles(files);
    } catch (error) {
      console.error('Error loading uploaded files:', error);
      setUploadedFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUploadedFiles();
  }, []);

  const handleDeleteFile = async (filename) => {
    try {
      const success = await deleteStoredAudioFile(filename);
      if (success) {
        setUploadedFiles(prev => prev.filter(file => file.filename !== filename));
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  if (loading) {
    return (
      <Paper sx={{ p: 3, mb: 3, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Uploaded Audio Files
        </Typography>
        <CircularProgress />
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Uploaded Audio Files
      </Typography>
      
      <Alert severity="info" sx={{ mb: 2 }}>
        Files are stored in the <strong>data/uploaded-songs/</strong> folder. 
        After uploading, copy the downloaded file to this folder and refresh the page to see it here.
      </Alert>
      
      {uploadedFiles.length > 0 ? (
        <Grid container spacing={2}>
          {uploadedFiles.map((file) => (
            <Grid item xs={12} sm={6} md={4} key={file.filename}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" component="h3" gutterBottom>
                    {file.originalName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Size: {formatFileSize(file.size)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Type: {file.type}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Path: {file.localPath}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => handleDeleteFile(file.filename)}
                  >
                    Delete File
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Alert severity="info">
          No audio files uploaded yet. Upload files when adding new songs!
        </Alert>
      )}
    </Paper>
  );
};

// Mock songs data - in real app, this would come from an API
const mockSongs = [
  {
    id: 1,
    title: "Hello",
    singer: "Adele",
    year: 2015,
    genre: "Pop",
    duration: "4:55",
    album: "25",
    filename: "Adele - Hello (Official Music Video)(MP3_160K).mp3"
  },
  {
    id: 2,
    title: "Faded",
    singer: "Alan Walker",
    year: 2015,
    genre: "Electronic",
    duration: "3:32",
    album: "Different World",
    filename: "Alan Walker - Faded(MP3_160K).mp3"
  },
  {
    id: 3,
    title: "That's What I Like",
    singer: "Bruno Mars",
    year: 2016,
    genre: "R&B",
    duration: "3:26",
    album: "24K Magic",
    filename: "Bruno Mars - That_s What I Like [Official Music Video](MP3_160K).mp3"
  },
  {
    id: 4,
    title: "Summer",
    singer: "Calvin Harris",
    year: 2014,
    genre: "Electronic",
    duration: "3:42",
    album: "Motion",
    filename: "Calvin Harris - Summer (Official Video)(MP3_160K).mp3"
  },
  {
    id: 5,
    title: "This Is What You Came For",
    singer: "Calvin Harris_ Rihanna",
    year: 2016,
    genre: "Electronic",
    duration: "3:42",
    album: "This Is What You Came For",
    filename: "Calvin Harris_ Rihanna - This Is What You Came For (Official Video)(MP3_160K).mp3"
  }
];

const SongList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { filteredSongs, filters, currentlyPlaying, songs } = useSelector((state) => state.songs);
  

  
  // Apply filters when songs change
  useEffect(() => {
    if (songs.length > 0) {
      dispatch(applyFilters());
    }
  }, [songs.length, dispatch]);

  // Initialize filters if they're not set
  useEffect(() => {
    if (!filters.yearRange || !filters.sortBy) {
      dispatch(setFilters({
        yearRange: [1900, 2024],
        sortBy: 'title',
        search: '',
        genre: '',
        singer: ''
      }));
    }
  }, [dispatch, filters.yearRange, filters.sortBy]);
   
  const [showFilters, setShowFilters] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, songId: null });
  const [playlistDialog, setPlaylistDialog] = useState({ open: false, song: null });
  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    // Only initialize songs if there are no songs in Redux state
    if (songs.length === 0) {
      dispatch(setSongs(mockSongs));
    }
  }, [dispatch, songs.length, songs]);

  const handleSearchChange = (e) => {
    dispatch(setFilters({ search: e.target.value }));
    dispatch(applyFilters());
  };

  const handleSingerChange = (e) => {
    dispatch(setFilters({ singer: e.target.value }));
    dispatch(applyFilters());
  };

  const handleYearRangeChange = (event, newValue) => {
    dispatch(setFilters({ yearRange: newValue }));
    dispatch(applyFilters());
  };

  const handleSortChange = (e) => {
    dispatch(setFilters({ sortBy: e.target.value }));
    dispatch(applyFilters());
  };

  const [audio, setAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);

  const handlePlay = async (song) => {
    dispatch(setCurrentlyPlaying(song));
    
    // Stop any currently playing audio
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    
    // Get audio file URL from local storage or fallback to public folder
    const audioUrl = await getAudioFileUrl(song.filename);
    
    // Create new audio element for the selected song
    const newAudio = new Audio(audioUrl);
    
    newAudio.addEventListener('loadeddata', () => {
      setDuration(newAudio.duration);
      newAudio.play();
      setIsPlaying(true);
    });
    
    newAudio.addEventListener('timeupdate', () => {
      setCurrentTime(newAudio.currentTime);
    });
    
    newAudio.addEventListener('ended', () => {
      setIsPlaying(false);
      dispatch(setCurrentlyPlaying(null));
      setCurrentTime(0);
    });
    
    newAudio.addEventListener('error', (e) => {
      console.error('Error playing audio:', e);
      console.error('Audio URL that failed:', audioUrl);
      
      // Try fallback to public folder
      const fallbackAudio = new Audio(`/all-songs/${song.filename}`);
      fallbackAudio.addEventListener('error', () => {
        alert(`Could not play "${song.title}". Please check if the audio file exists.`);
        setIsPlaying(false);
      });
      fallbackAudio.addEventListener('loadeddata', () => {
        setDuration(fallbackAudio.duration);
        fallbackAudio.play();
        setIsPlaying(true);
        setAudio(fallbackAudio);
      });
    });
    
    // Set volume
    newAudio.volume = volume;
    
    setAudio(newAudio);
  };

  const handleStop = () => {
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
      dispatch(setCurrentlyPlaying(null));
      setCurrentTime(0);
    }
  };

  const handleVolumeChange = (event, newValue) => {
    setVolume(newValue);
    if (audio) {
      audio.volume = newValue;
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Cleanup audio on component unmount
  useEffect(() => {
    return () => {
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [audio]);

  // Reset time states when no song is playing
  useEffect(() => {
    if (!currentlyPlaying) {
      setCurrentTime(0);
      setDuration(0);
    }
  }, [currentlyPlaying]);

  // Load playlists from localStorage - only for display purposes
  useEffect(() => {
    const loadPlaylists = () => {
      const savedPlaylists = localStorage.getItem('music-app-playlists');
      if (savedPlaylists) {
        try {
          const parsed = JSON.parse(savedPlaylists);
          setPlaylists(parsed);
        } catch (error) {
          console.error('Error parsing playlists in SongList:', error);
        }
      }
    };

    // Load initially
    loadPlaylists();

    // Listen for storage changes from other components
    const handleStorageChange = (e) => {
      if (e.key === 'music-app-playlists') {
        loadPlaylists();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events (for same-tab communication)
    const handleCustomStorageChange = () => {
      loadPlaylists();
    };
    
    window.addEventListener('playlists-updated', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('playlists-updated', handleCustomStorageChange);
    };
  }, []);

  const handleEdit = (songId) => {
    navigate(`/edit-song/${songId}`);
  };

  const handleDelete = (songId) => {
    setDeleteDialog({ open: true, songId });
  };

  const confirmDelete = () => {
    dispatch(deleteSong(deleteDialog.songId));
    setDeleteDialog({ open: false, songId: null });
  };

  const handleAddSong = () => {
    navigate('/add-song');
  };
  
  const handleRefreshSongs = () => {
    dispatch(applyFilters());
  };

  const handleAddToPlaylist = (song) => {
    setPlaylistDialog({ open: true, song });
  };

  const handleAddSongToPlaylist = (playlistId) => {
    if (playlistDialog.song) {
      const updatedPlaylists = playlists.map(playlist => {
        if (playlist.id === playlistId) {
          // Check if song already exists in playlist
          if (!playlist.songs.some(s => s.id === playlistDialog.song.id)) {
            return {
              ...playlist,
              songs: [...playlist.songs, playlistDialog.song]
            };
          }
        }
        return playlist;
      });
      
             setPlaylists(updatedPlaylists);
       localStorage.setItem('music-app-playlists', JSON.stringify(updatedPlaylists));
       setPlaylistDialog({ open: false, song: null });
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            My Music Collection
          </Typography>
          <Button
            variant="contained"
            onClick={handleAddSong}
            startIcon={<EditIcon />}
          >
            Add New Song
          </Button>
        </Box>

        {/* Audio Player Controls */}
        {currentlyPlaying && (
          <Paper sx={{ p: 3, mb: 3, bgcolor: 'primary.light', color: 'white' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="h6">
                  Now Playing: {currentlyPlaying.title} - {currentlyPlaying.singer}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <IconButton
                    color="inherit"
                    onClick={() => {
                      if (isPlaying) {
                        audio?.pause();
                        setIsPlaying(false);
                      } else {
                        audio?.play();
                        setIsPlaying(true);
                      }
                    }}
                    size="small"
                  >
                    {isPlaying ? <PauseIcon /> : <PlayIcon />}
                  </IconButton>
                  <IconButton
                    color="inherit"
                    onClick={handleStop}
                    size="small"
                  >
                    <StopIcon />
                  </IconButton>
                </Box>
              </Box>
              
              {/* Progress Bar */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2" sx={{ minWidth: '45px' }}>
                  {formatTime(currentTime)}
                </Typography>
                <Slider
                  value={currentTime}
                  max={duration}
                  onChange={(event, newValue) => {
                    if (audio) {
                      audio.currentTime = newValue;
                      setCurrentTime(newValue);
                    }
                  }}
                  sx={{ 
                    flexGrow: 1,
                    '& .MuiSlider-thumb': { color: 'white' },
                    '& .MuiSlider-track': { color: 'white' },
                    '& .MuiSlider-rail': { color: 'rgba(255,255,255,0.3)' }
                  }}
                />
                <Typography variant="body2" sx={{ minWidth: '45px' }}>
                  {formatTime(duration)}
                </Typography>
              </Box>
              
              {/* Volume Control */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant="body2">Volume:</Typography>
                <Slider
                  value={volume}
                  min={0}
                  max={1}
                  step={0.1}
                  onChange={handleVolumeChange}
                  sx={{ 
                    width: 100,
                    '& .MuiSlider-thumb': { color: 'white' },
                    '& .MuiSlider-track': { color: 'white' },
                    '& .MuiSlider-rail': { color: 'rgba(255,255,255,0.3)' }
                  }}
                />
                <Typography variant="body2">{Math.round(volume * 100)}%</Typography>
              </Box>
            </Box>
          </Paper>
        )}

                 {/* Debug Section */}
         <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.100' }}>
           <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
             <Typography variant="body2" color="text.secondary">
               Debug: Songs in Redux: {songs.length} | Filtered: {filteredSongs.length}
             </Typography>
             <Button
               size="small"
               variant="outlined"
               color="primary"
               onClick={handleRefreshSongs}
             >
               Refresh
             </Button>

           </Box>
         </Paper>

         {/* Search and Filters */}
         <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
            <TextField
              placeholder="Search songs..."
              value={filters.search || ''}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant="outlined"
              onClick={() => setShowFilters(!showFilters)}
              startIcon={<FilterIcon />}
            >
              Filters
            </Button>
          </Box>

          {showFilters && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Singer</InputLabel>
                  <Select
                    value={filters.singer || ''}
                    label="Singer"
                    onChange={handleSingerChange}
                  >
                    <MenuItem value="">All Singers</MenuItem>
                    <MenuItem value="Alan Walker">Alan Walker</MenuItem>
                    <MenuItem value="Bruno Mars">Bruno Mars</MenuItem>
                    <MenuItem value="Calvin Harris">Calvin Harris</MenuItem>
                    <MenuItem value="Rihanna">Rihanna</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Sort By</InputLabel>
                  <Select
                    value={filters.sortBy || 'title'}
                    label="Sort By"
                    onChange={handleSortChange}
                  >
                    <MenuItem value="title">Title</MenuItem>
                    <MenuItem value="singer">Singer</MenuItem>
                    <MenuItem value="year">Year</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography gutterBottom>Year Range</Typography>
                <Slider
                  value={filters.yearRange || [1900, 2024]}
                  onChange={handleYearRangeChange}
                  valueLabelDisplay="auto"
                  min={1900}
                  max={2024}
                  sx={{ ml: 1, mr: 1 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption">{filters.yearRange ? filters.yearRange[0] : 1900}</Typography>
                  <Typography variant="caption">{filters.yearRange ? filters.yearRange[1] : 2024}</Typography>
                </Box>
              </Grid>
            </Grid>
          )}
        </Paper>

        {/* Uploaded Audio Files Section */}
        <UploadedFilesSection />

        {/* Songs Grid */}
        {filteredSongs.length === 0 ? (
          <Alert severity="info">
            No songs found matching your criteria. Try adjusting your filters or add some songs!
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {filteredSongs.map((song) => (
              <Grid item xs={12} sm={6} md={4} key={song.id}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    ...(currentlyPlaying?.id === song.id && {
                      border: '2px solid',
                      borderColor: 'primary.main',
                    })
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h3" gutterBottom>
                      {song.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {song.singer}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                      <Chip label={song.genre} size="small" variant="outlined" />
                      <Chip label={song.year} size="small" variant="outlined" />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Album: {song.album}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Duration: {song.duration}
                    </Typography>
                  </CardContent>
                  
                  <CardActions sx={{ justifyContent: 'space-between' }}>
                    <IconButton
                      color="primary"
                      onClick={() => {
                        if (currentlyPlaying?.id === song.id) {
                          if (isPlaying) {
                            audio?.pause();
                            setIsPlaying(false);
                          } else {
                            audio?.play();
                            setIsPlaying(true);
                          }
                        } else {
                          handlePlay(song);
                        }
                      }}
                      size="large"
                    >
                      {currentlyPlaying?.id === song.id ? 
                        (isPlaying ? <PauseIcon /> : <PlayIcon />) : 
                        <PlayIcon />
                      }
                    </IconButton>
                    
                                         <Box>
                       <IconButton
                         color="primary"
                         onClick={() => handleEdit(song.id)}
                         size="small"
                         title="Edit Song"
                       >
                         <EditIcon />
                       </IconButton>
                       <IconButton
                         color="secondary"
                         onClick={() => handleAddToPlaylist(song)}
                         size="small"
                         title="Add to Playlist"
                       >
                         <PlaylistAddIcon />
                       </IconButton>
                       <IconButton
                         color="error"
                         onClick={() => handleDelete(song.id)}
                         size="small"
                         title="Delete Song"
                       >
                         <DeleteIcon />
                       </IconButton>
                     </Box>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

             {/* Delete Confirmation Dialog */}
       <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, songId: null })}>
         <DialogTitle>Confirm Delete</DialogTitle>
         <DialogContent>
           Are you sure you want to delete this song? This action cannot be undone.
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setDeleteDialog({ open: false, songId: null })}>
             Cancel
           </Button>
           <Button onClick={confirmDelete} color="error" variant="contained">
             Delete
           </Button>
         </DialogActions>
       </Dialog>

       {/* Add to Playlist Dialog */}
       <Dialog open={playlistDialog.open} onClose={() => setPlaylistDialog({ open: false, song: null })}>
         <DialogTitle>
           Add "{playlistDialog.song?.title}" to Playlist
         </DialogTitle>
         <DialogContent>
           {playlists.length === 0 ? (
             <Alert severity="info">
               No playlists yet. Create a playlist first!
             </Alert>
           ) : (
             <Box>
               <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                 Select a playlist to add this song:
               </Typography>
               <Grid container spacing={2}>
                 {playlists.map((playlist) => (
                   <Grid item xs={12} sm={6} key={playlist.id}>
                     <Card 
                       sx={{ 
                         cursor: 'pointer',
                         '&:hover': { bgcolor: 'action.hover' }
                       }}
                       onClick={() => handleAddSongToPlaylist(playlist.id)}
                     >
                       <CardContent>
                         <Typography variant="h6" component="h3">
                           {playlist.name}
                         </Typography>
                         <Typography variant="body2" color="text.secondary">
                           {playlist.songs.length} songs
                         </Typography>
                       </CardContent>
                     </Card>
                   </Grid>
                 ))}
               </Grid>
             </Box>
           )}
         </DialogContent>
         <DialogActions>
           <Button onClick={() => setPlaylistDialog({ open: false, song: null })}>
             Cancel
           </Button>
         </DialogActions>
       </Dialog>
    </Container>
  );
};

export default SongList;
