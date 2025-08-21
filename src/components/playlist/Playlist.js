import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Grid,
  Card,
  CardContent,
  CardActions,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { setCurrentlyPlaying } from '../../store/slices/songsSlice';
import { getAudioFileUrl } from '../../utils/fileUpload';

const Playlist = () => {
  const dispatch = useDispatch();
  const { songs, currentlyPlaying } = useSelector((state) => state.songs);
  
  const [playlists, setPlaylists] = useState([]);
  const [selectedPlaylist, setSelectedPlaylist] = useState(null);
  const [createDialog, setCreateDialog] = useState(false);
  const [addSongDialog, setAddSongDialog] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [selectedSongs, setSelectedSongs] = useState([]);
  const [audio, setAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume] = useState(0.7);

  // Load playlists from localStorage on component mount
  useEffect(() => {
    console.log('Playlist component mounted, loading from localStorage...');
    const savedPlaylists = localStorage.getItem('music-app-playlists');
    console.log('Raw localStorage content:', savedPlaylists);
    
    if (savedPlaylists) {
      try {
        const parsedPlaylists = JSON.parse(savedPlaylists);
        console.log('Successfully parsed playlists:', parsedPlaylists);
        console.log('Setting playlists state with:', parsedPlaylists);
        setPlaylists(parsedPlaylists);
      } catch (error) {
        console.error('Error parsing playlists from localStorage:', error);
        console.error('Error details:', error.message);
        setPlaylists([]);
      }
    } else {
      console.log('No saved playlists found in localStorage, starting with empty array');
      setPlaylists([]);
    }
  }, []);

  // Listen for playlists-updated events from other components
  useEffect(() => {
    const handlePlaylistsUpdated = () => {
      console.log('Received playlists-updated event, reloading from localStorage...');
      const savedPlaylists = localStorage.getItem('music-app-playlists');
      if (savedPlaylists) {
        try {
          const parsedPlaylists = JSON.parse(savedPlaylists);
          setPlaylists(parsedPlaylists);
        } catch (error) {
          console.error('Error parsing playlists from event:', error);
        }
      }
    };

    window.addEventListener('playlists-updated', handlePlaylistsUpdated);
    return () => {
      window.removeEventListener('playlists-updated', handlePlaylistsUpdated);
    };
  }, []);

  // Save playlists to localStorage whenever they change
  useEffect(() => {
    console.log('Playlists state changed, current length:', playlists.length);
    console.log('Current playlists:', playlists);
    
    if (playlists.length > 0) {
      console.log('Playlists changed, saving to localStorage:', playlists);
      try {
        const playlistsJson = JSON.stringify(playlists);
        console.log('JSON string to save:', playlistsJson);
        localStorage.setItem('music-app-playlists', playlistsJson);
        console.log('Playlists saved successfully to localStorage');
        
        // Verify the save
        const verifySave = localStorage.getItem('music-app-playlists');
        console.log('Verification - retrieved from localStorage:', verifySave);
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('playlists-updated'));
        console.log('Custom event dispatched: playlists-updated');
      } catch (error) {
        console.error('Error saving playlists to localStorage:', error);
        console.error('Error details:', error.message);
      }
    } else {
      // Only clear localStorage if we're sure there are no playlists
      // This prevents clearing during state updates
      const storedPlaylists = localStorage.getItem('music-app-playlists');
      if (!storedPlaylists) {
        console.log('No playlists in localStorage, no need to clear');
        return;
      }
      
      console.log('No playlists in state, clearing localStorage');
      try {
        localStorage.removeItem('music-app-playlists');
        console.log('localStorage cleared successfully');
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new CustomEvent('playlists-updated'));
        console.log('Custom event dispatched: playlists-updated (cleared)');
      } catch (error) {
        console.error('Error clearing localStorage:', error);
      }
    }
  }, [playlists]);

  const handleCreatePlaylist = () => {
    if (playlistName.trim()) {
      const newPlaylist = {
        id: Date.now(),
        name: playlistName.trim(),
        songs: [],
        createdAt: new Date().toISOString(),
      };
      console.log('Creating new playlist:', newPlaylist);
      
      setPlaylists(prev => {
        const updated = [...prev, newPlaylist];
        console.log('Updated playlists state:', updated);
        return updated;
      });
      
      // Set the newly created playlist as selected
      setSelectedPlaylist(newPlaylist);
      
      setPlaylistName('');
      setCreateDialog(false);
      
      console.log('Playlist created successfully:', newPlaylist.name);
    }
  };

  const handleAddSongsToPlaylist = () => {
    if (selectedSongs.length > 0 && selectedPlaylist) {
      console.log('Adding songs to playlist:', selectedSongs.length, 'songs');
      console.log('Selected songs:', selectedSongs.map(s => s.title));
      console.log('Current playlists state before update:', playlists);
      
      const updatedPlaylists = playlists.map(playlist => {
        if (playlist.id === selectedPlaylist.id) {
          const existingSongIds = playlist.songs.map(song => song.id);
          const newSongs = selectedSongs.filter(song => !existingSongIds.includes(song.id));
          console.log('Existing song IDs in playlist:', existingSongIds);
          console.log('New songs to add:', newSongs.map(s => s.title));
          
          const updatedPlaylist = {
            ...playlist,
            songs: [...playlist.songs, ...newSongs]
          };
          console.log('Updated playlist:', updatedPlaylist);
          return updatedPlaylist;
        }
        return playlist;
      });
      
      console.log('Updated playlists array:', updatedPlaylists);
      setPlaylists(updatedPlaylists);
      
      // Update selectedPlaylist to reflect the changes
      const updatedSelectedPlaylist = updatedPlaylists.find(p => p.id === selectedPlaylist.id);
      if (updatedSelectedPlaylist) {
        setSelectedPlaylist(updatedSelectedPlaylist);
        console.log('Updated selected playlist:', updatedSelectedPlaylist);
      }
      
      // Show success message
      const addedCount = selectedSongs.filter(song => 
        !playlists.find(p => p.id === selectedPlaylist.id)?.songs.some(s => s.id === song.id)
      ).length;
      
      console.log(`Successfully added ${addedCount} songs to playlist`);
      
      // Clear selection and close dialog
      setSelectedSongs([]);
      setAddSongDialog(false);
    } else {
      console.log('No songs selected or no playlist selected');
    }
  };

  const handleRemoveSongFromPlaylist = (playlistId, songId) => {
    const updatedPlaylists = playlists.map(playlist => {
      if (playlist.id === playlistId) {
        return {
          ...playlist,
          songs: playlist.songs.filter(song => song.id !== songId)
        };
      }
      return playlist;
    });
    setPlaylists(updatedPlaylists);
  };

  const handleDeletePlaylist = (playlistId) => {
    setPlaylists(prev => prev.filter(playlist => playlist.id !== playlistId));
    if (selectedPlaylist?.id === playlistId) {
      setSelectedPlaylist(null);
    }
  };

  const handlePlay = async (song) => {
    dispatch(setCurrentlyPlaying(song));
    
    // Stop any currently playing audio
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    
    // Get audio file URL from IndexedDB or fallback to public folder
    const audioUrl = await getAudioFileUrl(song.filename);
    console.log('Playing audio from playlist:', audioUrl);
    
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
      if (audioUrl.startsWith('data:')) {
        console.log('Trying fallback to public folder...');
        const fallbackAudio = new Audio(`/all-songs/${song.filename}`);
        fallbackAudio.addEventListener('error', (fallbackError) => {
          console.error('Fallback also failed:', fallbackError);
          alert(`Could not play "${song.title}". Please check if the audio file exists.`);
          setIsPlaying(false);
        });
        fallbackAudio.addEventListener('loadeddata', () => {
          setDuration(fallbackAudio.duration);
          fallbackAudio.play();
          setIsPlaying(true);
          setAudio(fallbackAudio);
        });
        return;
      }
      
      alert(`Could not play "${song.title}". Please check if the audio file exists.`);
      setIsPlaying(false);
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

  return (
    <Container maxWidth="lg">
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            My Playlists
          </Typography>
          <Button
            variant="contained"
            onClick={() => setCreateDialog(true)}
            startIcon={<AddIcon />}
          >
            Create Playlist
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
                <Typography variant="body2" sx={{ minWidth: '45px' }}>
                  {formatTime(duration)}
                </Typography>
              </Box>
            </Box>
          </Paper>
        )}

        <Grid container spacing={3}>
          {/* Playlists List */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">Playlists</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateDialog(true)}
                >
                  Create Playlist
                </Button>
              </Box>
              
              {/* Debug Section */}
              <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Debug: {playlists.length} playlists loaded
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const stored = localStorage.getItem('music-app-playlists');
                      console.log('Current localStorage content:', stored);
                      if (stored) {
                        try {
                          const parsed = JSON.parse(stored);
                          alert(`localStorage has ${parsed.length} playlists:\n${parsed.map(p => p.name).join(', ')}`);
                        } catch (e) {
                          alert('Error parsing localStorage content');
                        }
                      } else {
                        alert('No playlists in localStorage');
                      }
                    }}
                  >
                    Check localStorage
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      console.log('Current playlists state:', playlists);
                      alert(`Current state has ${playlists.length} playlists:\n${playlists.map(p => p.name).join(', ')}`);
                    }}
                  >
                    Check State
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      if (playlists.length > 0) {
                        const testSave = JSON.stringify(playlists);
                        localStorage.setItem('music-app-playlists', testSave);
                        alert('Forced save to localStorage. Check console for details.');
                        console.log('Forced save:', testSave);
                      }
                    }}
                  >
                    Force Save
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      const stored = localStorage.getItem('music-app-playlists');
                      if (stored) {
                        try {
                          const parsed = JSON.parse(stored);
                          setPlaylists(parsed);
                          alert(`Reloaded ${parsed.length} playlists from localStorage`);
                        } catch (e) {
                          alert('Error parsing localStorage content');
                        }
                      } else {
                        alert('No playlists in localStorage');
                      }
                    }}
                  >
                    Reload from localStorage
                  </Button>
                </Box>
              </Box>
              
              {playlists.length === 0 ? (
                <Alert severity="info">
                  No playlists yet. Create your first playlist!
                </Alert>
              ) : (
                <List>
                  {playlists.map((playlist) => (
                    <ListItem
                      key={playlist.id}
                      button
                      selected={selectedPlaylist?.id === playlist.id}
                      onClick={() => setSelectedPlaylist(playlist)}
                      sx={{ mb: 1, borderRadius: 1 }}
                    >
                      <ListItemText
                        primary={playlist.name}
                        secondary={`${playlist.songs.length} songs`}
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeletePlaylist(playlist.id);
                          }}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>

          {/* Playlist Content */}
          <Grid item xs={12} md={8}>
            {selectedPlaylist ? (
              <Paper sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h6">
                    {selectedPlaylist.name}
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => setAddSongDialog(true)}
                    startIcon={<AddIcon />}
                  >
                    Add Songs
                  </Button>
                </Box>

                {selectedPlaylist.songs.length === 0 ? (
                  <Alert severity="info">
                    This playlist is empty. Add some songs to get started!
                  </Alert>
                ) : (
                  <Grid container spacing={2}>
                    {selectedPlaylist.songs.map((song) => (
                      <Grid item xs={12} key={song.id}>
                        <Card>
                          <CardContent>
                            <Typography variant="h6" component="h3">
                              {song.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {song.singer}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                              <Chip label={song.genre} size="small" variant="outlined" />
                              <Chip label={song.year} size="small" variant="outlined" />
                            </Box>
                          </CardContent>
                          <CardActions>
                            <IconButton
                              color="primary"
                              onClick={() => handlePlay(song)}
                              size="small"
                            >
                              <PlayIcon />
                            </IconButton>
                            <IconButton
                              color="error"
                              onClick={() => handleRemoveSongFromPlaylist(selectedPlaylist.id, song.id)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </CardActions>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Paper>
            ) : (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary">
                  Select a playlist to view its songs
                </Typography>
              </Paper>
            )}
          </Grid>
        </Grid>
      </Box>

      {/* Create Playlist Dialog */}
      <Dialog open={createDialog} onClose={() => setCreateDialog(false)}>
        <DialogTitle>Create New Playlist</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Playlist Name"
            fullWidth
            variant="outlined"
            value={playlistName}
            onChange={(e) => setPlaylistName(e.target.value)}
            placeholder="Enter playlist name..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialog(false)}>Cancel</Button>
          <Button onClick={handleCreatePlaylist} variant="contained">
            Create
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Songs to Playlist Dialog */}
      <Dialog 
        open={addSongDialog} 
        onClose={() => {
          setAddSongDialog(false);
          setSelectedSongs([]); // Clear selection when dialog closes
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add Songs to "{selectedPlaylist?.name}"</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Select songs to add to your playlist:
            </Typography>
            <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold' }}>
              Selected: {selectedSongs.length} song{selectedSongs.length !== 1 ? 's' : ''}
            </Typography>
            {selectedSongs.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {selectedSongs.map(song => (
                  <Chip 
                    key={song.id} 
                    label={`${song.title} - ${song.singer}`} 
                    size="small" 
                    color="primary"
                    onDelete={() => {
                      setSelectedSongs(prev => prev.filter(s => s.id !== song.id));
                    }}
                  />
                ))}
              </Box>
            )}
          </Box>
          <Grid container spacing={2}>
            {songs.map((song) => {
              const isSelected = selectedSongs.some(s => s.id === song.id);
              const isInPlaylist = selectedPlaylist?.songs.some(s => s.id === song.id);
              
              return (
                <Grid item xs={12} sm={6} key={song.id}>
                  <Card 
                    sx={{ 
                      cursor: isInPlaylist ? 'not-allowed' : 'pointer',
                      opacity: isInPlaylist ? 0.6 : 1,
                      ...(isSelected && {
                        border: '2px solid',
                        borderColor: 'primary.main',
                      }),
                      ...(isInPlaylist && {
                        border: '2px solid',
                        borderColor: 'grey.400',
                      })
                    }}
                    onClick={() => {
                      if (isInPlaylist) {
                        console.log('Song already in playlist:', song.title);
                        return;
                      }
                      
                      console.log('Song clicked:', song.title);
                      setSelectedSongs(prev => {
                        if (prev.some(s => s.id === song.id)) {
                          console.log('Removing song from selection:', song.title);
                          return prev.filter(s => s.id !== song.id);
                        } else {
                          console.log('Adding song to selection:', song.title);
                          return [...prev, song];
                        }
                      });
                    }}
                  >
                  <CardContent>
                    <Typography variant="h6" component="h3">
                      {song.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {song.singer}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                      <Chip label={song.genre} size="small" variant="outlined" />
                      <Chip label={song.year} size="small" variant="outlined" />
                    </Box>
                  </CardContent>
                  {isInPlaylist && (
                    <Box sx={{ p: 2, bgcolor: 'grey.100', textAlign: 'center' }}>
                      <Typography variant="caption" color="text.secondary">
                        Already in playlist
                      </Typography>
                    </Box>
                  )}
                </Card>
              </Grid>
            );
          })}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setAddSongDialog(false);
            setSelectedSongs([]); // Clear selection when dialog closes
          }}>
            Cancel
          </Button>
          <Button 
            onClick={handleAddSongsToPlaylist} 
            variant="contained"
            disabled={selectedSongs.length === 0}
          >
            Add {selectedSongs.length} Song{selectedSongs.length !== 1 ? 's' : ''}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Playlist;
