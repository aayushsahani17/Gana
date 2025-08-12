document.addEventListener('DOMContentLoaded', function() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    const usernameDisplay = document.getElementById('usernameDisplay');
    const userProfile = document.getElementById('userProfile');
    const authButtons = document.getElementById('authButtons');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');

    if (user && user.username) {
        // User is logged in
        usernameDisplay.textContent = user.username;
        userProfile.classList.remove('hidden');
        if (authButtons) authButtons.classList.add('hidden');
        
        // Setup logout
        document.getElementById('logoutBtn').addEventListener('click', function() {
            sessionStorage.removeItem('user');
            window.location.reload();
        });
    } else {
        // User is not logged in
        if (userProfile) userProfile.classList.add('hidden');
        if (authButtons) authButtons.classList.remove('hidden');
    }

    // [Rest of your main page JavaScript...]
});

// [Rest of your music player functionality...]


 // DOM Elements
 const songsList = document.getElementById('songsList');
const audioPlayer = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const likeBtn = document.getElementById('likeBtn');
const volumeControl = document.getElementById('volumeControl');
const currentSongTitle = document.getElementById('currentSongTitle');
const currentArtist = document.getElementById('currentArtist');
const currentSongImg = document.getElementById('currentSongImg');
const searchInput = document.getElementById('searchInput');
const mobileSearchInput = document.getElementById('mobileSearchInput');
const loading = document.getElementById('loading');
const message = document.getElementById('message');
const sectionTitle = document.getElementById('sectionTitle');

// Player State
let currentSongIndex = 0;
let allSongs = [];
let isPlaying = false;
let likedSongs = [];
let showingFavorites = false;
let currentPlaylist = null;
let favoritePlaylist = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Check user session
    const user = JSON.parse(sessionStorage.getItem('user'));
    console.log('Current user:', user);

    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const userProfile = document.getElementById('userProfile');
    const usernameDisplay = document.getElementById('usernameDisplay');

    if (user && user.id) {
        console.log('User is logged in with ID:', user.id);
        loginBtn.style.display = 'none';
        signupBtn.style.display = 'none';
        userProfile.style.display = 'flex';
        usernameDisplay.textContent = user.username;

        fetchUserPlaylists(user.id);

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                sessionStorage.removeItem('user');
                window.location.href = 'login.html';
            });
        }
    } else {
        console.log('No user logged in or missing user ID');
        loginBtn.style.display = 'inline-block';
        signupBtn.style.display = 'inline-block';
        userProfile.style.display = 'none';
    }

    // Setup mobile menu
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');

    function openDrawer() {
        sidebar.classList.remove('-translate-x-full');
        overlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        sidebar.classList.add('-translate-x-full');
        overlay.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);

    // Initialize player
    audioPlayer.volume = volumeControl.value / 100;
    fetchSongs();

    // Event listeners
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', playPrevious);
    nextBtn.addEventListener('click', playNext);
    likeBtn.addEventListener('click', toggleLike);
    volumeControl.addEventListener('input', adjustVolume);
    if (searchInput) searchInput.addEventListener('input', handleSearch);
    if (mobileSearchInput) mobileSearchInput.addEventListener('input', handleSearch);

    // Audio player events
    audioPlayer.addEventListener('play', () => {
        isPlaying = true;
        playIcon.classList.replace('fa-play', 'fa-pause');
    });

    audioPlayer.addEventListener('pause', () => {
        isPlaying = false;
        playIcon.classList.replace('fa-pause', 'fa-play');
    });

    audioPlayer.addEventListener('ended', playNext);
});

// Fetch songs from API
async function fetchSongs() {
    try {
        loading.classList.remove('hidden');
        message.classList.add('hidden');
        
        const user = JSON.parse(sessionStorage.getItem('user'));
        if (user) {
            try {
                const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/user/${user.id}`, {
                    headers: { 'accept': '*/*' }
                });
                const data = await response.json();
                if (response.ok && data.length > 0) {
                    favoritePlaylist = data[0];
                }
            } catch (error) {
                console.error('Error fetching favorite playlist:', error);
            }
        }

        const response = await fetch('https://sonix-s830.onrender.com/api/songs');
        if (!response.ok) {
            throw new Error('Failed to fetch songs');
        }

        allSongs = await response.json();
        allSongs = shuffleArray(allSongs);
        displaySongs(allSongs);
    } catch (error) {
        console.error('Error fetching songs:', error);
        message.textContent = 'Failed to load songs. Please try again later.';
        message.classList.remove('hidden');
    } finally {
        loading.classList.add('hidden');
    }
}

// Shuffle array
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Display songs in the UI
function displaySongs(songs) {
    if (!songsList) return;
    
    songsList.innerHTML = '';

    if (songs.length === 0) {
        songsList.innerHTML = `
            <div class="col-span-full text-center text-gray-400 py-8">
                <p>${showingFavorites ? 'No favorite songs yet' : 'No songs found'}</p>
            </div>
        `;
        return;
    }

    songs.forEach((song, index) => {
        const isFavorite = favoritePlaylist?.playlistSongs?.includes(song.id);
        const songElement = document.createElement('div');
        songElement.className = 'song-card p-4 rounded-lg transition-all duration-300 bg-white bg-opacity-5 backdrop-blur-lg hover:bg-opacity-10';
        songElement.innerHTML = `
            <div onclick="playSongAtIndex(${index})">
                <div class="relative mb-3 group">
                    <img src="${song.previewImg || 'https://via.placeholder.com/300'}" 
                         alt="${song.title}" 
                         class="w-full h-40 object-cover rounded-lg">
                    <div class="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button class="bg-purple-500 text-white p-3 rounded-full hover:bg-purple-600 transform hover:scale-110 transition-all">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                    <div class="absolute bottom-2 right-2 bg-black bg-opacity-70 px-2 py-1 rounded text-xs">
                        ${song.duration || '0:00'}
                    </div>
                </div>
                <h3 class="font-bold truncate ${currentSongIndex === index ? 'text-purple-400' : ''}">${song.title}</h3>
                <p class="text-purple-300 text-sm truncate">${song.artistName}</p>
                <div class="flex items-center justify-between mt-2">
                    <span class="text-xs px-2 py-1 bg-purple-500 bg-opacity-20 text-purple-400 rounded-full">${song.genre}</span>
                    <div class="flex gap-3">
                        <button onclick="event.stopPropagation(); toggleFavorite('${song.id}')" 
                            class="text-${isFavorite ? 'purple-500' : 'gray-400'} hover:text-purple-500 transition">
                            <i class="fas fa-heart ${isFavorite ? 'liked' : ''}"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        songsList.appendChild(songElement);
    });
}

// Play song at specific index
window.playSongAtIndex = function(index) {
    if (index < 0 || index >= allSongs.length) return;
    
    currentSongIndex = index;
    const song = allSongs[currentSongIndex];
    
    // Update player UI
    currentSongTitle.textContent = song.title;
    currentArtist.textContent = song.artistName;
    currentSongImg.src = song.previewImg || 'https://via.placeholder.com/80';
    
    // Set audio source
    audioPlayer.src = song.songUrl;
    audioPlayer.load();
    
    // Play the song
    audioPlayer.play()
        .then(() => {
            isPlaying = true;
            playIcon.classList.replace('fa-play', 'fa-pause');
            displaySongs(allSongs); // Update now playing highlight
        })
        .catch(error => {
            console.error('Error playing song:', error);
            alert('Error playing song. Please check the console for details.');
        });
};

// Toggle play/pause
function togglePlay() {
    if (allSongs.length === 0) return;
    
    if (audioPlayer.paused) {
        if (!audioPlayer.src) {
            playSongAtIndex(0); // Play first song if none is selected
        } else {
            audioPlayer.play()
                .then(() => {
                    isPlaying = true;
                    playIcon.classList.replace('fa-play', 'fa-pause');
                })
                .catch(error => console.error('Play error:', error));
        }
    } else {
        audioPlayer.pause();
        isPlaying = false;
        playIcon.classList.replace('fa-pause', 'fa-play');
    }
}

// Play previous song
function playPrevious() {
    if (allSongs.length === 0) return;
    const newIndex = (currentSongIndex - 1 + allSongs.length) % allSongs.length;
    playSongAtIndex(newIndex);
}

// Play next song
function playNext() {
    if (allSongs.length === 0) return;
    const newIndex = (currentSongIndex + 1) % allSongs.length;
    playSongAtIndex(newIndex);
}

// Toggle like/favorite
async function toggleFavorite(songId) {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) {
        alert('Please log in to favorite songs');
        return;
    }

    try {
        if (!favoritePlaylist) {
            // Create favorite playlist if it doesn't exist
            const createResponse = await fetch('https://sonix-s830.onrender.com/api/playlists', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'accept': '*/*'
                },
                body: JSON.stringify({
                    playlistName: 'Favorites',
                    userId: user.id
                })
            });

            if (!createResponse.ok) {
                throw new Error('Failed to create favorites playlist');
            }

            favoritePlaylist = await createResponse.json();
        }

        // Check if song is already in favorites
        const isFavorite = favoritePlaylist.playlistSongs?.includes(songId);
        const method = isFavorite ? 'DELETE' : 'PUT';

        const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/${favoritePlaylist.id}/songs/${songId}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'accept': '*/*'
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to ${isFavorite ? 'remove from' : 'add to'} favorites`);
        }

        // Update local state
        if (isFavorite) {
            favoritePlaylist.playlistSongs = favoritePlaylist.playlistSongs.filter(id => id !== songId);
        } else {
            if (!favoritePlaylist.playlistSongs) {
                favoritePlaylist.playlistSongs = [];
            }
            favoritePlaylist.playlistSongs.push(songId);
        }

        // Update UI
        displaySongs(allSongs);
    } catch (error) {
        console.error('Error toggling favorite:', error);
        alert(`Error: ${error.message}`);
    }
}

// Adjust volume
function adjustVolume() {
    audioPlayer.volume = volumeControl.value / 100;
}

// Handle search
function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const filteredSongs = allSongs.filter(song => 
        song.title.toLowerCase().includes(searchTerm) ||
        song.artistName.toLowerCase().includes(searchTerm) ||
        song.genre.toLowerCase().includes(searchTerm)
    );
    displaySongs(filteredSongs);
}

// Fetch user playlists
async function fetchUserPlaylists(userId) {
    try {
        const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/user/${userId}`, {
            headers: { 'accept': '*/*' }
        });
        const playlists = await response.json();
        if (response.ok && playlists.length > 0) {
            favoritePlaylist = playlists[0];
        }
    } catch (error) {
        console.error('Error fetching user playlists:', error);
    }
}

// Replace your current handleSearch function with this improved version
function handleSearch(event) {
const searchTerm = event.target.value.trim().toLowerCase();

// If search is empty, show all songs
if (searchTerm === '') {
displaySongs(allSongs);
document.getElementById('sectionTitle').textContent = 'All Songs';
return;
}

// Filter songs based on search term
const filteredSongs = allSongs.filter(song => {
// Check if song properties exist before searching
const titleMatch = song.title?.toLowerCase().includes(searchTerm) || false;
const artistMatch = song.artistName?.toLowerCase().includes(searchTerm) || false;
const genreMatch = song.genre?.toLowerCase().includes(searchTerm) || false;

return titleMatch || artistMatch || genreMatch;
});

// Update the display with filtered songs
displaySongs(filteredSongs);

// Update the section title to show search results
document.getElementById('sectionTitle').textContent = 
filteredSongs.length > 0 
    ? `Search Results for "${searchTerm}"` 
    : `No results found for "${searchTerm}"`;
}

// Add debouncing to improve performance
let searchTimeout;
function setupSearch(inputElement) {
inputElement.addEventListener('input', (e) => {
clearTimeout(searchTimeout);
searchTimeout = setTimeout(() => {
    handleSearch(e);
}, 300); // 300ms delay
});
}

// Update your initialization code to set up search properly
document.addEventListener('DOMContentLoaded', function() {
// ... (your existing initialization code)

// Set up search event listeners with debouncing
if (searchInput) setupSearch(searchInput);
if (mobileSearchInput) setupSearch(mobileSearchInput);

// ... (rest of your initialization code)
});

// Add a clear search function
function clearSearch() {
if (searchInput) searchInput.value = '';
if (mobileSearchInput) mobileSearchInput.value = '';
displaySongs(allSongs);
document.getElementById('sectionTitle').textContent = 'All Songs';
}

// Add these to your existing player state variables
let userPlaylists = [];
let showingPlaylist = null;

// Add these event listeners in your initialization code
document.addEventListener('DOMContentLoaded', function() {
    // ... existing code ...
    
    // New event listeners
    document.getElementById('showAllSongs').addEventListener('click', showAllSongs);
    document.getElementById('showLikedSongs').addEventListener('click', showLikedSongs);
    document.getElementById('showCreatePlaylist').addEventListener('click', showCreatePlaylistModal);
    document.getElementById('cancelPlaylist').addEventListener('click', hideCreatePlaylistModal);
    document.getElementById('savePlaylist').addEventListener('click', saveNewPlaylist);
    
    if (document.getElementById('playlistsDropdownBtn')) {
        document.getElementById('playlistsDropdownBtn').addEventListener('click', togglePlaylistsDropdown);
    }
    
    // ... rest of your existing initialization code ...
});

// Add these new functions to your existing JavaScript:

// Toggle playlists dropdown
function togglePlaylistsDropdown() {
    const dropdown = document.getElementById('playlistsDropdown');
    dropdown.classList.toggle('hidden');
}

// Show all songs
function showAllSongs() {
    showingFavorites = false;
    showingPlaylist = null;
    sectionTitle.textContent = 'All Songs';
    displaySongs(allSongs);
}

// Show liked songs
async function showLikedSongs() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) {
        alert('Please log in to view liked songs');
        return;
    }

    try {
        loading.classList.remove('hidden');
        
        // Find or create favorite playlist
        if (!favoritePlaylist) {
            const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/user/${user.id}`, {
                headers: { 'accept': '*/*' }
            });
            const playlists = await response.json();
            if (response.ok && playlists.length > 0) {
                favoritePlaylist = playlists[0];
            } else {
                // Create favorite playlist if it doesn't exist
                const createResponse = await fetch('https://sonix-s830.onrender.com/api/playlists', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'accept': '*/*'
                    },
                    body: JSON.stringify({
                        playlistName: 'Favorites',
                        userId: user.id
                    })
                });
                favoritePlaylist = await createResponse.json();
            }
        }

        // Get liked songs
        const likedResponse = await fetch(`https://sonix-s830.onrender.com/api/playlists/${favoritePlaylist.id}/songs`);
        const likedSongs = await likedResponse.json();
        
        showingFavorites = true;
        showingPlaylist = null;
        sectionTitle.textContent = 'Liked Songs';
        displaySongs(likedSongs);
    } catch (error) {
        console.error('Error fetching liked songs:', error);
        message.textContent = 'Failed to load liked songs. Please try again later.';
        message.classList.remove('hidden');
    } finally {
        loading.classList.add('hidden');
    }
}

// Show create playlist modal
function showCreatePlaylistModal() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) {
        alert('Please log in to create playlists');
        return;
    }
    document.getElementById('playlistModal').classList.remove('hidden');
}

// Hide create playlist modal
function hideCreatePlaylistModal() {
    document.getElementById('playlistModal').classList.add('hidden');
    document.getElementById('playlistName').value = '';
}

// Save new playlist
async function saveNewPlaylist() {
    const playlistName = document.getElementById('playlistName').value.trim();
    if (!playlistName) {
        alert('Please enter a playlist name');
        return;
    }

    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) {
        alert('Please log in to create playlists');
        return;
    }

    try {
        const response = await fetch('https://sonix-s830.onrender.com/api/playlists', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'accept': '*/*'
            },
            body: JSON.stringify({
                playlistName: playlistName,
                userId: user.id
            })
        });

        if (!response.ok) {
            throw new Error('Failed to create playlist');
        }

        const newPlaylist = await response.json();
        userPlaylists.push(newPlaylist);
        updatePlaylistsDropdown();
        hideCreatePlaylistModal();
    } catch (error) {
        console.error('Error creating playlist:', error);
        alert('Failed to create playlist. Please try again.');
    }
}

// Update playlists dropdown
async function updatePlaylistsDropdown() {
    const user = JSON.parse(sessionStorage.getItem('user'));
    if (!user) return;

    try {
        const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/user/${user.id}`, {
            headers: { 'accept': '*/*' }
        });
        
        if (response.ok) {
            userPlaylists = await response.json();
            const dropdown = document.getElementById('playlistsDropdown');
            dropdown.innerHTML = '';
            
            userPlaylists.forEach(playlist => {
                if (playlist.playlistName !== 'Favorites') { // Skip favorites playlist
                    const item = document.createElement('div');
                    item.className = 'px-4 py-2 hover:bg-gray-700 cursor-pointer';
                    item.textContent = playlist.playlistName;
                    item.addEventListener('click', () => showPlaylistSongs(playlist));
                    dropdown.appendChild(item);
                }
            });
            
            document.getElementById('playlistsDropdownContainer').classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error fetching playlists:', error);
    }
}

// Show songs in a specific playlist
async function showPlaylistSongs(playlist) {
    try {
        loading.classList.remove('hidden');
        
        const response = await fetch(`https://sonix-s830.onrender.com/api/playlists/${playlist.id}/songs`);
        if (!response.ok) {
            throw new Error('Failed to fetch playlist songs');
        }
        
        const songs = await response.json();
        showingPlaylist = playlist;
        showingFavorites = false;
        sectionTitle.textContent = playlist.playlistName;
        displaySongs(songs);
    } catch (error) {
        console.error('Error fetching playlist songs:', error);
        message.textContent = 'Failed to load playlist. Please try again later.';
        message.classList.remove('hidden');
    } finally {
        loading.classList.add('hidden');
    }
}

// Modify your existing toggleFavorite function to update UI when favoriting:
async function toggleFavorite(songId) {
    // ... existing toggleFavorite code ...
    
    // After successfully toggling favorite, update the UI if we're viewing favorites
    if (showingFavorites) {
        await showLikedSongs();
    }
    
    // ... rest of existing code ...
}
