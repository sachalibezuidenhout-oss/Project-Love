const videos = document.querySelectorAll('video');

videos.forEach((vid) => {
  vid.muted = true;

  vid.addEventListener('play', () => {
    vid.muted = true;
  });
});