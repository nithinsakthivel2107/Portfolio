// NITHIN Portfolio — Flawless 120 FPS Behind-The-Subject Canvas Depth Engine
const TOTAL_FRAMES = 75;
const FRAME_PATH = (index) => {
  const paddedIndex = String(index).padStart(2, '0');
  return `ezgif-split/frame_${paddedIndex}_delay-0.067s.png`;
};

const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
const loader = document.getElementById('loader');
const loaderProgress = document.getElementById('loader-progress');
const navbar = document.getElementById('navbar');

const rawImages = [];
let loadedCount = 0;
let currentFrame = 0;
let targetFrame = 0;
let isReady = false;
let lastTime = performance.now();

// Preload all 75 frames into memory
async function preloadImages() {
  const loadPromises = [];

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = FRAME_PATH(i);

    const promise = new Promise((resolve) => {
      img.onload = async () => {
        if ('decode' in img) {
          try { await img.decode(); } catch (e) {}
        }
        loadedCount++;
        const percent = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        if (loaderProgress) {
          loaderProgress.textContent = `${percent}%`;
        }
        if (i === 0 && !isReady) {
          resizeCanvas();
          render();
        }
        resolve();
      };
      img.onerror = () => {
        loadedCount++;
        resolve();
      };
    });

    rawImages.push(img);
    loadPromises.push(promise);
  }

  await Promise.all(loadPromises);
  isReady = true;

  if (loader) {
    loader.classList.add('hidden');
    setTimeout(() => {
      if (loader.parentNode) loader.remove();
    }, 600);
  }

  resizeCanvas();
  render();
}

// Retina & High-DPI Canvas Sizing
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  render();
}

// Draw cover image helper
function drawCover(source, alpha = 1.0) {
  if (!source) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = source.width || source.naturalWidth || 800;
  const imgHeight = source.height || source.naturalHeight || 450;

  const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
  const renderWidth = imgWidth * scale;
  const renderHeight = imgHeight * scale;
  const offsetX = (canvasWidth - renderWidth) / 2;
  const offsetY = (canvasHeight - renderHeight) / 2;

  ctx.globalAlpha = alpha;
  ctx.drawImage(source, 0, 0, imgWidth, imgHeight, offsetX, offsetY, renderWidth, renderHeight);
}

// Render loop: Behind-the-subject depth layer
function render() {
  const clampedFrame = Math.max(0, Math.min(TOTAL_FRAMES - 1, currentFrame));
  const baseIndex = Math.floor(clampedFrame);
  const nextIndex = Math.min(TOTAL_FRAMES - 1, baseIndex + 1);
  const blendFactor = clampedFrame - baseIndex;

  const w = canvas.width;
  const h = canvas.height;

  // Compute exact image cover metrics
  const imgWidth = 800;
  const imgHeight = 450;
  const scale = Math.max(w / imgWidth, h / imgHeight);
  const renderWidth = imgWidth * scale;
  const renderHeight = imgHeight * scale;
  const offsetX = (w - renderWidth) / 2;
  const offsetY = (h - renderHeight) / 2;

  // Background deep dark
  ctx.fillStyle = '#050b14';
  ctx.fillRect(0, 0, w, h);

  // Transition progress towards poster section (frame 25 to 60)
  const posterProgress = Math.max(0, Math.min(1, (clampedFrame - 25) / 35));

  // 1. Draw raw background
  drawCover(rawImages[baseIndex], 1.0);
  if (blendFactor > 0.002 && nextIndex !== baseIndex && rawImages[nextIndex]) {
    drawCover(rawImages[nextIndex], blendFactor);
  }

  // 2. In poster section: Draw giant bold red PORTFOLIO text behind the subject
  if (posterProgress > 0) {
    ctx.save();
    ctx.globalAlpha = posterProgress;
    
    // Exact typography alignment
    const fontSize = Math.round(w * 0.186);
    ctx.font = `900 ${fontSize}px 'Bebas Neue', sans-serif`;
    ctx.fillStyle = '#ff2b1a'; // Bold crimson red
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(255, 43, 26, 0.45)';
    ctx.shadowBlur = 35;

    // Position text cleanly across the top header
    const textY = Math.round(offsetY + 6 * scale);
    ctx.fillText('PORTFOLIO', w / 2, textY);
    ctx.restore();

    // 3. Draw the subject (head, hair, glasses, face, t-shirt) strictly ON TOP of the text
    ctx.save();
    ctx.beginPath();

    // Exact scanned boundary of Nithin in 800x450 coordinate space
    ctx.moveTo(offsetX + 402 * scale, offsetY + 20 * scale); // Top apex of hair
    ctx.bezierCurveTo(
      offsetX + 430 * scale, offsetY + 20 * scale,
      offsetX + 455 * scale, offsetY + 30 * scale,
      offsetX + 468 * scale, offsetY + 55 * scale
    ); // Top-right hair curve
    ctx.lineTo(offsetX + 472 * scale, offsetY + 110 * scale); // Right glasses/ear
    ctx.lineTo(offsetX + 458 * scale, offsetY + 180 * scale); // Right jaw
    ctx.lineTo(offsetX + 468 * scale, offsetY + 205 * scale); // Right neck
    ctx.lineTo(offsetX + 515 * scale, offsetY + 225 * scale); // Right trapezius
    ctx.lineTo(offsetX + 715 * scale, offsetY + 285 * scale); // Right shoulder
    ctx.lineTo(offsetX + 715 * scale, offsetY + 450 * scale); // Right torso bottom
    ctx.lineTo(offsetX + 175 * scale, offsetY + 450 * scale); // Left torso bottom
    ctx.lineTo(offsetX + 175 * scale, offsetY + 285 * scale); // Left shoulder
    ctx.lineTo(offsetX + 355 * scale, offsetY + 225 * scale); // Left trapezius
    ctx.lineTo(offsetX + 372 * scale, offsetY + 205 * scale); // Left neck
    ctx.lineTo(offsetX + 368 * scale, offsetY + 180 * scale); // Left jaw
    ctx.lineTo(offsetX + 342 * scale, offsetY + 110 * scale); // Left glasses frame
    ctx.lineTo(offsetX + 342 * scale, offsetY + 55 * scale); // Left hair
    ctx.bezierCurveTo(
      offsetX + 350 * scale, offsetY + 30 * scale,
      offsetX + 375 * scale, offsetY + 20 * scale,
      offsetX + 402 * scale, offsetY + 20 * scale
    ); // Top-left hair curve
    ctx.closePath();

    ctx.clip();

    // Draw the solid photographic subject over the red text
    drawCover(rawImages[baseIndex], 1.0);
    if (blendFactor > 0.002 && nextIndex !== baseIndex && rawImages[nextIndex]) {
      drawCover(rawImages[nextIndex], blendFactor);
    }
    ctx.restore();
  }

  ctx.globalAlpha = 1.0;
}

// Update scroll target frame & navbar state
function updateScroll() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;

  const progress = Math.max(0, Math.min(1, scrollTop / (maxScroll || 1)));
  targetFrame = progress * (TOTAL_FRAMES - 1);

  const posterEl = document.getElementById('profile-poster');
  const isNearPoster = posterEl ? (posterEl.getBoundingClientRect().top < 150) : false;

  if (navbar) {
    if (isNearPoster) {
      navbar.classList.add('navbar-hidden');
    } else if (scrollTop > 40) {
      navbar.classList.remove('navbar-hidden');
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('navbar-hidden');
      navbar.classList.remove('scrolled');
    }
  }
}

// Frame-rate independent LERP animation loop
function animationLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  const diff = targetFrame - currentFrame;
  if (Math.abs(diff) > 0.0001) {
    const factor = 1 - Math.exp(-14 * dt);
    currentFrame += diff * factor;
    render();
  } else if (currentFrame !== targetFrame) {
    currentFrame = targetFrame;
    render();
  }

  requestAnimationFrame(animationLoop);
}

// Lenis smooth scroll momentum
let lenisInstance = null;
function initLenis() {
  if (typeof Lenis !== 'undefined') {
    lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      smoothTouch: true,
      touchMultiplier: 1.8,
      infinite: false,
    });

    lenisInstance.on('scroll', () => {
      updateScroll();
    });

    function raf(time) {
      lenisInstance.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }
}

// Dynamic Feature Switcher
function switchFeatureTab(targetTab) {
  const validTabs = ['overview', 'skills', 'projects'];
  if (!validTabs.includes(targetTab)) return;

  document.querySelectorAll('.switch-tab-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === targetTab);
  });

  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === targetTab);
  });

  document.querySelectorAll('.feature-panel').forEach(panel => {
    panel.classList.remove('active');
  });

  const targetPanel = document.getElementById(`panel-${targetTab}`);
  if (targetPanel) {
    targetPanel.classList.add('active');
  }

  const hero = document.getElementById('hero');
  if (hero && window.scrollY > hero.offsetHeight * 0.5) {
    if (lenisInstance) {
      lenisInstance.scrollTo(hero, { duration: 1.0 });
    } else {
      hero.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

// Event Delegation
document.addEventListener('click', (e) => {
  const navBtn = e.target.closest('.nav-tab-btn');
  if (navBtn) {
    e.preventDefault();
    switchFeatureTab(navBtn.dataset.tab);
    return;
  }

  const switchBtn = e.target.closest('.switch-tab-pill');
  if (switchBtn) {
    e.preventDefault();
    switchFeatureTab(switchBtn.dataset.tab);
    return;
  }

  const actionCard = e.target.closest('[data-action]');
  if (actionCard) {
    const action = actionCard.dataset.action;
    if (action === 'go-skills') switchFeatureTab('skills');
    if (action === 'go-projects') switchFeatureTab('projects');
    return;
  }

  const anchor = e.target.closest('a[href^="#"]');
  if (anchor) {
    const targetId = anchor.getAttribute('href').slice(1);
    const targetElem = document.getElementById(targetId);
    if (targetElem) {
      e.preventDefault();
      if (anchor.dataset.tab) {
        switchFeatureTab(anchor.dataset.tab);
      }
      if (lenisInstance) {
        lenisInstance.scrollTo(targetElem, { duration: 1.2 });
      } else {
        targetElem.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }
});

// Event Listeners
window.addEventListener('scroll', updateScroll, { passive: true });
window.addEventListener('resize', resizeCanvas, { passive: true });

// Initialize
window.addEventListener('DOMContentLoaded', () => {
  initLenis();
  preloadImages();
  requestAnimationFrame((now) => {
    lastTime = now;
    animationLoop(now);
  });
});
