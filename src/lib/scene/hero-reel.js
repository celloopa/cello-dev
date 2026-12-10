// One media element, one current clip. No successor fetch until the current clip ends.
const reelClips = [
  { id: 'ghosted', name: 'Ghosted', href: '/projects/ghosted/', screen: 'Ghosted, live tour' },
  { id: 'asheville', name: 'Asheville Dispensary', href: '/projects/asheville-dispensary/' },
  { id: 'vegavengers', name: 'VegAvengers', href: '/projects/vegavengers/' },
];

export function startHeroReel({ video, button, link, label: screenLabel, reduce, doc = document, observe = callback => new IntersectionObserver(callback) }) {
  let index = 0, visible = false, ready = false, loaded = false;
  let wanted = !reduce.matches && navigator.connection?.saveData !== true;
  let format = video.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
  const label = () => {
    button.textContent = wanted ? 'Pause' : 'Play';
    button.setAttribute('aria-label', wanted ? 'Pause reel' : 'Play reel');
  };
  const poster = () => {
    const clip = reelClips[index];
    video.poster = `/images/reel/${clip.id}.webp`;
    // The still also sits behind the video: WebKit paints the bare box, not the poster, between
    // one clip's source and the next one's first frame.
    video.style.backgroundImage = `url(${video.poster})`;
    link.textContent = `${clip.name} · Case study →`;
    link.href = clip.href;
    if (screenLabel) screenLabel.textContent = clip.screen ?? clip.name;
  };
  const sync = () => {
    if (!wanted || !ready || !visible || doc.hidden) { video.pause(); return; }
    if (!loaded) {
      loaded = true;
      video.src = `/images/reel/${reelClips[index].id}.${format}`;
      video.load();
    }
    const attempt = video.play();
    attempt?.then(() => {
      // A pending play request may resolve after a tab/visibility/user-pause change.
      if (!wanted || !visible || doc.hidden) video.pause();
    }).catch(error => {
      // pause()/load() can interrupt an outstanding play without an autoplay failure.
      if (error.name !== 'AbortError' && wanted && visible && !doc.hidden) {
        wanted = false; label();
      }
    });
  };
  // The ended clip holds its last frame until the next still has decoded, so the switch never
  // shows an empty frame (CDEV-145 walk). A pause or reduced motion meanwhile keeps that order.
  let switching = 0;
  const ended = () => {
    const next = (index + 1) % reelClips.length, turn = ++switching;
    const still = new Image(); still.src = `/images/reel/${reelClips[next].id}.webp`;
    still.decode().catch(() => {}).then(() => {
      if (turn !== switching) return;
      index = next; loaded = false; poster(); sync();
    });
  };
  const toggle = () => { wanted = !wanted; label(); sync(); };
  const reduced = () => {
    switching++; wanted = false; video.pause(); index = 0; loaded = false;
    video.removeAttribute('src'); video.load(); poster(); label();
  };
  const failed = () => {
    loaded = false;
    if (format === 'webm') { format = 'mp4'; sync(); }
    else {
      wanted = false; video.pause(); video.removeAttribute('src'); video.load(); label();
    }
  };
  poster(); label(); button.hidden = false;
  button.addEventListener('click', toggle);
  video.addEventListener('ended', ended);
  video.addEventListener('error', failed);
  doc.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', reduced);
  const observer = observe(entries => { visible = entries[0].isIntersecting; sync(); });
  observer.observe(video);
  // The first poster gets the connection before the first video request.
  const still = new Image(); still.src = video.poster;
  still.decode().catch(() => {}).then(() => { ready = true; sync(); });
  return () => {
    wanted = false; video.pause(); observer.disconnect();
    button.removeEventListener('click', toggle);
    video.removeEventListener('ended', ended);
    video.removeEventListener('error', failed);
    doc.removeEventListener('visibilitychange', sync);
    reduce.removeEventListener('change', reduced);
  };
}

export function queueHeroReel() {
  const reel = document.querySelector('[data-hero-reel]');
  if (!reel) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const guide = document.querySelector('[data-guide-src]');
  const guideSource = () => { if (guide && !guide.src) guide.src = guide.dataset.guideSrc; };
  const boot = () => {
    // Defer all art/media until after the painted hero and its fonts have painted.
    if (document.hidden) { document.addEventListener('visibilitychange', boot, { once: true }); return; }
    guideSource();
    startHeroReel({ video: reel.querySelector('video'), button: reel.querySelector('button'), link: reel.querySelector('a'), label: reel.querySelector('[data-reel-label]'), reduce });
  };
  const hero = document.querySelector('[data-eager] .painted-poster img');
  Promise.all([hero?.decode().catch(() => {}), document.fonts.ready]).then(() =>
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const idle = window.requestIdleCallback ?? (fn => setTimeout(fn, 120));
      idle(boot, { timeout: 600 });
    })));
}
