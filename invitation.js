const track = document.querySelector('#music');
const musicButton = document.querySelector('#music-toggle');
const musicLabel = document.querySelector('#music-label');
const musicMessage = document.querySelector('#music-message');
let playbackAttempt = 0;
let playbackTimeout;

function showMusicState(playing) {
  clearTimeout(playbackTimeout);
  musicButton.disabled = false;
  musicButton.setAttribute('aria-pressed', String(playing));
  musicLabel.textContent = playing ? '暂停音乐' : '播放音乐';
}

function handlePlaybackError() {
  playbackAttempt += 1;
  track.pause();
  showMusicState(false);
  musicMessage.textContent = '音乐暂时无法播放，请重试。';
}

musicButton.hidden = false;
musicButton.addEventListener('click', () => {
  musicMessage.textContent = '';
  if (!track.paused) {
    track.pause();
    return;
  }

  const attempt = ++playbackAttempt;
  musicButton.disabled = true;
  musicLabel.textContent = '音乐加载中…';
  playbackTimeout = setTimeout(() => {
    if (playbackAttempt === attempt) handlePlaybackError();
  }, 10000);

  if (track.error) track.load();
  Promise.resolve(track.play()).catch(() => {
    if (playbackAttempt === attempt) handlePlaybackError();
  });
});
track.addEventListener('playing', () => showMusicState(true));
track.addEventListener('pause', () => showMusicState(false));
track.addEventListener('error', handlePlaybackError);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  playbackAttempt += 1;
  track.pause();
  showMusicState(false);
});

const venue = document.querySelector('#venue');
const sharePanel = document.querySelector('#share-panel');
const copyVenue = document.querySelector('#copy-venue');
const copyLink = document.querySelector('#copy-link');
const copyFallback = document.querySelector('#copy-fallback');
const copyValue = document.querySelector('#copy-value');
const copyMessage = document.querySelector('#copy-message');

async function copyText(text, button, successMessage) {
  copyValue.value = text;
  copyFallback.hidden = true;
  copyMessage.textContent = '';

  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // Some in-app browsers expose the API but reject writes.
    }
  }

  if (!copied) {
    copyFallback.hidden = false;
    copyValue.focus();
    copyValue.select();
    copyValue.setSelectionRange(0, text.length);
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
  }

  if (copied) {
    copyFallback.hidden = true;
    copyMessage.textContent = successMessage;
    if (document.activeElement === copyValue) button.focus();
  }
}

sharePanel.hidden = false;
copyVenue.hidden = false;
copyLink.hidden = !['http:', 'https:'].includes(location.protocol);
copyVenue.addEventListener('click', () => copyText(venue.textContent.trim(), copyVenue, '已复制地点。'));
copyLink.addEventListener('click', () => {
  const link = new URL(location.pathname, location.origin);
  copyText(link.href, copyLink, '已复制请柬链接，可以粘贴给亲友。');
});

const dialog = document.querySelector('#photo-dialog');
const fullPhoto = document.querySelector('#full-photo');

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('a[data-photo]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      fullPhoto.src = link.href;
      fullPhoto.alt = '黄莹和曹佐华的完整婚礼喜帖';
      dialog.showModal();
      dialog.addEventListener('close', () => link.focus(), { once: true });
    });
  });
  document.querySelector('#close-photo').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
