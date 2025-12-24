/* COSMIC VOYAGER - Hero Animations (GSAP) */

// Register GSAP Plugins
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCustomCursor();
  initHeroAnimations();
  initCounterAnimation();
  initMagneticButtons();
  initScrollIndicator();
});

/* =========================================
   PRELOADER
   ========================================= */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  
  // Simulate loading
  gsap.to('.loader-ring', {
    rotation: 360,
    duration: 1,
    repeat: 2,
    ease: 'linear',
    stagger: 0.2
  });

  // Hide preloader after animations load
  window.addEventListener('load', () => {
    gsap.to(preloader, {
      opacity: 0,
      duration: 0.8,
      delay: 0.5,
      onComplete: () => {
        preloader.style.display = 'none';
        startHeroSequence();
      }
    });
  });
}

/* =========================================
   CUSTOM CURSOR
   ========================================= */
function initCustomCursor() {
  const cursor = document.querySelector('.cursor');
  const follower = document.querySelector('.cursor-follower');
  
  if (!cursor || !follower) return;

  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Smooth cursor animation
  gsap.ticker.add(() => {
    cursorX += (mouseX - cursorX) * 0.2;
    cursorY += (mouseY - cursorY) * 0.2;
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;

    gsap.set(cursor, { x: cursorX, y: cursorY });
    gsap.set(follower, { x: followerX, y: followerY });
  });

  // Hover effects
  document.querySelectorAll('a, button, .magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('cursor-hover');
      follower.classList.add('follower-hover');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('cursor-hover');
      follower.classList.remove('follower-hover');
    });
  });
}

/* =========================================
   HERO ANIMATIONS SEQUENCE
   ========================================= */
function initHeroAnimations() {
  // Initial states
  gsap.set('.animate-fade-up', { opacity: 0, y: 50 });
  gsap.set('.animate-reveal', { opacity: 0, y: 100, scale: 0.95 });
  gsap.set('.orbit-ring', { scale: 0, opacity: 0 });
  gsap.set('.explore-btn', { scale: 0 });
}

function startHeroSequence() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' }});

  // Badge
  tl.to('.hero-badge', { opacity: 1, y: 0, duration: 0.8 })
  
  // Subtitle
  .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
  
  // Main title lines
  .to('.title-line', { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    duration: 1.2, 
    stagger: 0.2,
    ease: 'expo.out'
  }, '-=0.3')
  
  // Description
  .to('.hero-desc', { opacity: 1, y: 0, duration: 0.8 }, '-=0.6')
  
  // Stats
  .to('.hero-stats', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
  
  // CTA buttons
  .to('.hero-cta', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5')
  
  // Orbit rings
  .to('.orbit-ring', { 
    scale: 1, 
    opacity: 1, 
    duration: 1.5, 
    stagger: 0.2,
    ease: 'elastic.out(1, 0.5)'
  }, '-=0.8')
  
  // Explore button
  .to('.explore-btn', { 
    scale: 1, 
    duration: 1,
    ease: 'elastic.out(1, 0.3)'
  }, '-=1');
}

/* =========================================
   COUNTER ANIMATION
   ========================================= */
function initCounterAnimation() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.count);
    
    ScrollTrigger.create({
      trigger: counter,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          innerText: target,
          duration: 2,
          snap: { innerText: 1 },
          ease: 'power2.out'
        });
      }
    });
  });
}

/* =========================================
   MAGNETIC BUTTONS
   ========================================= */
function initMagneticButtons() {
  document.querySelectorAll('.magnetic').forEach(button => {
    button.addEventListener('mousemove', (e) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      gsap.to(button, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.3,
        ease: 'power2.out'
      });
    });
    
    button.addEventListener('mouseleave', () => {
      gsap.to(button, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)'
      });
    });
  });
}

/* =========================================
   SCROLL INDICATOR
   ========================================= */
function initScrollIndicator() {
  gsap.to('.scroll-line', {
    height: '40px',
    duration: 1,
    repeat: -1,
    yoyo: true,
    ease: 'power1.inOut'
  });

  // Hide on scroll
  ScrollTrigger.create({
    start: 100,
    onEnter: () => gsap.to('.scroll-indicator', { opacity: 0, duration: 0.3 }),
    onLeaveBack: () => gsap.to('.scroll-indicator', { opacity: 1, duration: 0.3 })
  });
}
