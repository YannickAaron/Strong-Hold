// The links also open the original images and movies without JavaScript.
const viewer = document.createElement('dialog');
viewer.setAttribute('aria-labelledby', 'media-title');
viewer.innerHTML = `
  <div class="viewer-bar">
    <span id="media-title"></span>
    <a target="_blank" rel="noopener">Open file ↗</a>
    <button type="button" aria-label="Close viewer" autofocus>×</button>
  </div>`;
document.body.append(viewer);

viewer.querySelector('button').onclick = () => viewer.close();
viewer.onclick = event => {
  if (event.target === viewer) viewer.close();
};
viewer.onclose = () => {
  const file = viewer.querySelector('video, img');
  if (file instanceof HTMLVideoElement) file.pause();
  file?.remove();
};

if (viewer.showModal) {
  for (const link of document.querySelectorAll('a.media')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      const title = link.dataset.title || link.querySelector('img')?.alt || link.textContent.trim();
      viewer.querySelector('#media-title').textContent = title;
      viewer.querySelector('a').href = link.href;
      const movie = link.pathname.endsWith('.mp4');
      const file = document.createElement(movie ? 'video' : 'img');
      if (movie) {
        file.controls = true;
        file.playsInline = true;
        file.poster = link.querySelector('img').src;
        file.setAttribute('aria-label', title);
      } else {
        file.alt = title;
      }
      file.src = link.href;
      viewer.append(file);
      viewer.showModal();
      if (movie) file.play().catch(() => { /* Keep native controls and the file link available. */ });
    });
  }
}
