const collage = document.getElementById('collage');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

const totalPhotos = 31;
const folder = 'memories';
const extension = 'jpg'; // change to 'png' or 'webp' if needed
const staggerMs = 65;

for (let i = 1; i <= totalPhotos; i++) {
  const tile = document.createElement('div');
  tile.className = 'memory-tile';
  tile.style.animationDelay = `${(i - 1) * staggerMs}ms`;

  const img = document.createElement('img');
  img.src = `${folder}/${i}.${extension}`;
  img.alt = `Memory ${i}`;
  img.loading = 'eager';

  // Hide broken tiles if a number is missing or has a different extension
  img.addEventListener('error', () => {
    tile.remove();
  });

  // Open the lightbox when clicked
  tile.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
  });

  tile.appendChild(img);
  collage.appendChild(tile);
}

function closeLightbox() {
  lightbox.classList.remove('open');
}

// Close when clicking the X or the dark background
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target === lightboxClose) {
    closeLightbox();
  }
});

// Close when pressing Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLightbox();
  }
});

