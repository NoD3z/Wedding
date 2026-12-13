const audio = document.querySelector('#soundtrack');
const button = document.querySelector('#music');
const icon = document.querySelector('#icon');
const action = document.querySelector('#action');
const status = document.querySelector('#status');

audio.volume = 0.45;

function updateButton() {
  icon.textContent = audio.paused ? '♪' : 'Ⅱ';
  action.textContent = audio.paused ? 'Play music' : 'Pause music';
}

audio.addEventListener('play', updateButton);
audio.addEventListener('pause', updateButton);
audio.addEventListener('error', () => {
  updateButton();
  status.textContent = 'Music couldn’t load. Tap to retry.';
});

button.addEventListener('click', async () => {
  status.textContent = '';
  if (!audio.paused) {
    audio.pause();
    return;
  }

  if (audio.error) audio.load();
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      status.textContent = 'Music couldn’t start. Tap to retry.';
    }
  }
});
