const audioPlayer = document.getElementById('audio-player');
const playBtnIcon = document.getElementById('main-play-icon');
const seekSlider = document.getElementById('seek-slider');
const currTime = document.getElementById('curr-time');
const durTime = document.getElementById('dur-time');

let isPlaying = false;
let currentPlaylist = [];
let currentTrackIndex = 0;
let currentTrackId = null; // ID текущего трека для лайка

// 1. Запуск плейлиста
function startPlaylist(cardElement) {
    // Если мы в поиске или избранном, карточки не в карусели, а в results-grid
    const container = cardElement.parentElement;
    const allCards = Array.from(container.getElementsByClassName('track-card'));
    
    currentPlaylist = allCards.map(card => ({
        id: card.dataset.id, // ID из базы
        title: card.dataset.title,
        artist: card.dataset.artist,
        cover: card.dataset.cover,
        audio: card.dataset.audio,
        lyrics: card.dataset.lyrics,
        faved: card.dataset.faved === 'true' // Статус лайка (true/false)
    }));

    const clickedAudio = cardElement.dataset.audio;
    currentTrackIndex = currentPlaylist.findIndex(track => track.audio === clickedAudio);

    loadTrack(currentTrackIndex);
}

// 2. Загрузка трека
function loadTrack(index) {
    if (index < 0 || index >= currentPlaylist.length) return;
    const track = currentPlaylist[index];
    currentTrackId = track.id; // Запоминаем ID

    // Интерфейс
    document.getElementById('p-title').innerText = track.title;
    document.getElementById('p-artist').innerText = track.artist;
    document.getElementById('p-cover').src = track.cover;
    document.getElementById('p-cover').style.display = "block";

    // Текст
    document.getElementById('l-title').innerText = track.title;
    document.getElementById('l-artist').innerText = track.artist;
    document.getElementById('l-cover').src = track.cover;
    document.getElementById('l-text').innerHTML = track.lyrics || "Текст отсутствует.";

    // Иконка ЛАЙКА
    updateLikeIcon(track.faved);

    // Аудио
    audioPlayer.src = track.audio;
    audioPlayer.play();
    isPlaying = true;
    updatePlayIcon();
}

// 3. Обработка нажатия на лайк
function toggleFavorite() {
    if (!currentTrackId) return;

    fetch(`/toggle-favorite/${currentTrackId}/`)
        .then(response => response.json())
        .then(data => {
            // Обновляем иконку
            updateLikeIcon(data.liked);
            
            // Обновляем статус в текущем плейлисте, чтобы при переключении не сбилось
            if (currentPlaylist[currentTrackIndex]) {
                currentPlaylist[currentTrackIndex].faved = data.liked;
            }

            // Если мы на странице Favs и убрали лайк — можно перезагрузить, чтобы трек пропал
            if (window.location.pathname.includes('favs') && !data.liked) {
                location.reload(); 
            }
        });
}

function updateLikeIcon(isLiked) {
    const icon = document.getElementById('fave-icon');
    if (isLiked) {
        icon.className = 'fa-solid fa-star'; // Закрашенная
    } else {
        icon.className = 'fa-regular fa-star'; // Контур
    }
}

// Стандартные функции плеера
function playPrev() {
    if (audioPlayer.currentTime > 3) { audioPlayer.currentTime = 0; return; }
    if (currentTrackIndex > 0) { currentTrackIndex--; loadTrack(currentTrackIndex); } 
    else { audioPlayer.currentTime = 0; }
}

function playNext() {
    if (currentTrackIndex < currentPlaylist.length - 1) { currentTrackIndex++; loadTrack(currentTrackIndex); } 
    else { currentTrackIndex = 0; loadTrack(currentTrackIndex); }
}

audioPlayer.addEventListener('ended', playNext);

function togglePlay() {
    if (!audioPlayer.src) return;
    if (isPlaying) { audioPlayer.pause(); isPlaying = false; } 
    else { audioPlayer.play(); isPlaying = true; }
    updatePlayIcon();
}

function updatePlayIcon() { playBtnIcon.className = isPlaying ? 'fa-solid fa-pause' : 'fa-solid fa-play'; }

audioPlayer.addEventListener('timeupdate', () => {
    if (!audioPlayer.duration) return;
    seekSlider.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    currTime.innerText = formatTime(audioPlayer.currentTime);
    durTime.innerText = formatTime(audioPlayer.duration);
});

seekSlider.addEventListener('input', () => { audioPlayer.currentTime = (seekSlider.value / 100) * audioPlayer.duration; });

function formatTime(s) { const m = Math.floor(s/60); const sc = Math.floor(s%60); return `${m}:${sc<10?'0':''}${sc}`; }

function scrollContainer(id, dir) { document.getElementById(`carousel-${id}`).scrollBy({left: 350*dir, behavior:'smooth'}); }

function toggleLyrics() {
    const m = document.getElementById('lyrics-modal');
    if (m.classList.contains('hidden')) { m.classList.remove('hidden'); document.body.style.overflow='hidden'; }
    else { m.classList.add('hidden'); document.body.style.overflow='auto'; }
}