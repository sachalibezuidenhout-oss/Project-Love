const fill = document.getElementById('progress-fill');
const statusText = document.getElementById('status-text');
const percentText = document.getElementById('percent-text');

const duration = 5000; // 5 seconds total
const startTime = performance.now();

const messages = [
  { at: 0, text: 'Generating memories...' },
  { at: 28, text: 'Finding the good ones...' },
  { at: 58, text: 'Adding a little nostalgia...' },
  { at: 82, text: 'Almost there...' },
  { at: 98, text: 'Done!' }
];

function updateLoader(now) {
  const elapsed = now - startTime;
  const progress = Math.min((elapsed / duration) * 100, 100);

  fill.style.width = `${progress}%`;
  percentText.textContent = `${Math.floor(progress)}%`;

  // Update the status text based on current percentage
  for (let i = messages.length - 1; i >= 0; i--) {
    if (progress >= messages[i].at) {
      statusText.textContent = messages[i].text;
      break;
    }
  }

  if (progress < 100) {
    requestAnimationFrame(updateLoader);
  } else {
    // Open memories.html once the 5 seconds finish
    window.location.href = 'memories.html';
  }
}

requestAnimationFrame(updateLoader);