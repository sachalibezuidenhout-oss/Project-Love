const noBtn = document.querySelector('.btn-no');

let offsetX = 0;
let offsetY = 0;

document.addEventListener('mousemove', (e) => {
  const rect = noBtn.getBoundingClientRect();

  // Find the center point of the "No" button
  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;

  // Distance between the mouse and the button center
  const dx = btnCenterX - e.clientX;
  const dy = btnCenterY - e.clientY;
  const distance = Math.hypot(dx, dy);

  const repelRadius = 150; // How close the mouse can get (in pixels)
  const pushStrength = 100; // How hard it repels away

  if (distance < repelRadius && distance > 0) {
    // Normalize direction and push the button away from the mouse
    const moveX = (dx / distance) * pushStrength;
    const moveY = (dy / distance) * pushStrength;

    offsetX += moveX;
    offsetY += moveY;

    // Keep the button from flying completely off the screen
    const padding = 20;
    const maxRight = window.innerWidth - rect.width - padding;
    const maxBottom = window.innerHeight - rect.height - padding;

    if (rect.left + moveX < padding) offsetX += padding - (rect.left + moveX);
    if (rect.left + moveX > maxRight) offsetX -= (rect.left + moveX) - maxRight;
    if (rect.top + moveY < padding) offsetY += padding - (rect.top + moveY);
    if (rect.top + moveY > maxBottom) offsetY -= (rect.top + moveY) - maxBottom;

    noBtn.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  }
});