# Music App - Personal Music Management Website

A complete music management website built with ReactJS, Redux, and Material-UI that allows users to manage their personal music collection.

## Features

### 🔐 Authentication
- **Sign Up Page**: User registration with form validation
- **Login Page**: Secure user authentication
- **Protected Routes**: Only authenticated users can access the app

### 🎵 Song Management
- **Song List Page**: Display all user's songs with search and filters
- **Add New Song**: Comprehensive form to add new songs with audio file upload
- **Edit Song**: Modify existing song details
- **Delete Song**: Remove songs with confirmation dialog
- **Audio Playback**: Full-featured audio player with play, pause, stop, and volume controls
- **File Upload**: Support for MP3, WAV, M4A, AAC, and OGG files (max 50MB)

### 🎧 Playlist Management
- **Create Playlists**: Build custom playlists with custom names
- **Add Songs to Playlists**: Add songs from your collection to any playlist
- **Manage Playlists**: View, edit, and delete playlists
- **Playlist Playback**: Play songs directly from playlists
- **Local Storage**: Playlists are saved locally in your browser

### 🔍 Search & Filters
- **Search Bar**: Search by song title or artist
- **Singer Filter**: Filter by specific artist
- **Year Range Filter**: Filter songs by release year
- **Sort Options**: Sort by title, singer, or year
- **Alphabetical Sorting**: Automatic alphabetical organization

### 🎨 User Interface
- **Material-UI Design**: Modern, responsive design
- **Responsive Layout**: Works on desktop and mobile devices
- **Card-based Design**: Clean, organized song display
- **Loading States**: Smooth user experience with loading indicators

## Technology Stack

- **Frontend**: React 18
- **State Management**: Redux Toolkit
- **UI Framework**: Material-UI (MUI)
- **Routing**: React Router DOM
- **Styling**: Emotion (CSS-in-JS)

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── Login.js          # Login component
│   │   ├── Register.js       # Registration component
│   │   └── ProtectedRoute.js # Route protection
│   ├── layout/
│   │   └── Layout.js         # Main layout with navigation
│   ├── songs/
│   │   ├── SongList.js       # Main songs page
│   │   ├── AddSong.js        # Add new song form
│   │   └── EditSong.js       # Edit song form
│   └── playlist/
│       └── Playlist.js       # Playlist management
├── store/
│   ├── store.js              # Redux store configuration
│   └── slices/
│       ├── authSlice.js      # Authentication state
│       └── songsSlice.js     # Songs state management
├── utils/
│   └── fileUpload.js         # File upload utilities
├── App.js                    # Main app component
└── index.js                  # Entry point
```

## Installation & Setup

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Steps to Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Open Browser**
   - Navigate to `http://localhost:3000`
   - The app will automatically open in your default browser

### Build for Production
```bash
npm run build
```

## Usage Guide

### Getting Started
1. **Register/Login**: Create an account or sign in with existing credentials
2. **View Songs**: Browse your music collection on the main page
3. **Add Songs**: Click "Add New Song" to add music to your collection
4. **Manage Songs**: Use the edit and delete buttons to manage your songs
5. **Search & Filter**: Use the search bar and filters to find specific songs

### Demo Credentials
For testing purposes, you can use any email and password (minimum 6 characters) as this is a demo application.

## Features in Detail

### Song Information Fields
- **Title**: Song name
- **Singer/Artist**: Performer name
- **Year**: Release year (1900-current)
- **Genre**: Music category (Pop, Rock, Hip Hop, etc.)
- **Duration**: Song length in MM:SS format
- **Album**: Album name
- **Lyrics**: Optional song lyrics

### Filtering Options
- **Search**: Real-time search across titles and artists
- **Singer Filter**: Dropdown selection for specific artists
- **Year Range**: Slider for selecting year range
- **Sorting**: Multiple sorting options (Title, Singer, Year)

### Responsive Design
- **Mobile First**: Optimized for mobile devices
- **Grid Layout**: Responsive grid system
- **Touch Friendly**: Optimized for touch interactions

## Screenshots

The application includes the following key pages:
1. **Sign Up/Login Pages** - User authentication
2. **Song List Page** - Main dashboard with filters
3. **Add/Edit Song Pages** - Song management forms

## Future Enhancements

- **Audio Playback**: Actual MP3 file playback
- **User Profiles**: Extended user information
- **Playlists**: Create and manage song playlists
- **Sharing**: Share songs with other users
- **Cloud Storage**: Upload and store MP3 files
- **Social Features**: Follow other users and discover music

## Contributing

This is a demo project for educational purposes. Feel free to use it as a starting point for your own music management application.

## License

This project is open source and available under the MIT License.

## Support

For any questions or issues, please refer to the project documentation or create an issue in the repository.
