const playBtn = document.getElementById('play-song-btn');

playBtn.addEventListener('click', async () => {
  if (window.parent && typeof window.parent.startBgMusic === 'function') {
    await window.parent.startBgMusic();
  }
  window.location.href = 'next.html';
});