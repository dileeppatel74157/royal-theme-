import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initialize Smooth Scroll Engine (Lenis)
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    orientation: 'vertical',
    gestureOrientation: 'vertical'
  });

  // Track scrolls in ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // 2. Ambient Particles System (2D Canvas) & Video Control
  const pCanvas = document.getElementById('ambient-particles');
  const video = document.querySelector('.hero-video-bg');
  
  if (video) {
    video.playbackRate = 0.75;
  }
  
  if (pCanvas) {
    const pCtx = pCanvas.getContext('2d');
    let width = (pCanvas.width = window.innerWidth);
    let height = (pCanvas.height = window.innerHeight);
    
    window.addEventListener('resize', () => {
      width = (pCanvas.width = window.innerWidth);
      height = (pCanvas.height = window.innerHeight);
    });
    
    const particles = [];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 1,
        vy: -(Math.random() * 0.4 + 0.1),
        vx: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.5 + 0.1,
        fadeSpeed: Math.random() * 0.005 + 0.002,
        fading: Math.random() > 0.5
      });
    }
    
    function drawParticles() {
      pCtx.clearRect(0, 0, width, height);
      pCtx.fillStyle = 'rgba(212, 175, 55, 0.4)';
      
      particles.forEach(p => {
        pCtx.globalAlpha = p.alpha;
        pCtx.beginPath();
        pCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        pCtx.fill();
        
        p.y += p.vy;
        p.x += p.vx;
        
        if (p.fading) {
          p.alpha -= p.fadeSpeed;
          if (p.alpha <= 0.1) p.fading = false;
        } else {
          p.alpha += p.fadeSpeed;
          if (p.alpha >= 0.65) p.fading = true;
        }
        
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10 || p.x > width + 10) {
          p.x = Math.random() * width;
        }
      });
      pCtx.globalAlpha = 1.0;
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  // Safety play trigger for the background video element
  const playVideoSafely = () => {
    if (video) {
      video.play().catch(() => {});
      window.removeEventListener('scroll', playVideoSafely);
      window.removeEventListener('click', playVideoSafely);
      window.removeEventListener('touchstart', playVideoSafely);
    }
  };
  window.addEventListener('scroll', playVideoSafely);
  window.addEventListener('click', playVideoSafely);
  window.addEventListener('touchstart', playVideoSafely);

  // 3. Preloader Simulation & Hero Stagger Entrance
  const preloader = document.getElementById('preloader');
  const progressBar = document.getElementById('progress-bar');
  const progressPercent = document.getElementById('progress-percent');
  
  let loadProgress = 0;
  const loadInterval = setInterval(() => {
    // Simulating gradual loading states
    loadProgress += Math.floor(Math.random() * 8) + 2;
    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadInterval);
      
      // Trigger reveal
      setTimeout(() => {
        if (preloader) {
          preloader.classList.add('loaded');
        }
        playHeroEntrance();
      }, 500);
    }
    
    if (progressBar) progressBar.style.width = `${loadProgress}%`;
    if (progressPercent) progressPercent.innerText = `${loadProgress}%`;
  }, 40);

  // Hero Entrance Sequence
  function playHeroEntrance() {
    const heroTl = gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.2 } });
    
    heroTl.to('.hero-tagline', { opacity: 1, y: 0 }, 0.2)
          .to('.hero-title', { opacity: 1, y: 0 }, 0.4)
          .to('.hero-subheading', { opacity: 1, y: 0 }, 0.6)
          .to('.hero-description', { opacity: 1, y: 0 }, 0.8)
          .to('.hero-cta-group', { opacity: 1, y: 0 }, 1.0)
          .to('.hero-scroll-prompt', { opacity: 1, y: 0 }, 1.2)
          .fromTo('.navbar', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 }, 0.6);
  }

  // 4. Custom Luxurious Cursor Engine
  const cursor = document.getElementById('custom-cursor');
  const cursorRing = document.querySelector('.cursor-ring');
  
  let curX = 0, curY = 0;
  let targetX = 0, targetY = 0;
  
  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
  });

  // Render loop to lerp outer cursor ring for inertia
  function updateCursor() {
    curX += (targetX - curX) * 0.15;
    curY += (targetY - curY) * 0.15;
    
    if (cursor) {
      cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${cursor.style.getPropertyValue('--cursor-scale') || 1})`;
    }
    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  // Hover triggers for active interactive items
  const hoverElements = document.querySelectorAll('a, button, [role="button"], .tilt-card, select, input');
  hoverElements.forEach(elem => {
    elem.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-hover');
      if (elem.classList.contains('gallery-item')) {
        document.body.classList.add('cursor-drag');
      }
    });
    
    elem.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-hover');
      document.body.classList.remove('cursor-drag');
    });
  });



  // 6. Navigation Indicator Tracker
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');
  const indicator = document.getElementById('nav-indicator');

  function updateIndicator(activeLink) {
    if (!activeLink || !indicator) return;
    const rect = activeLink.getBoundingClientRect();
    const navRect = activeLink.parentElement.getBoundingClientRect();
    indicator.style.left = `${rect.left - navRect.left}px`;
    indicator.style.width = `${rect.width}px`;
  }

  // Initial load alignment
  setTimeout(() => {
    const activeLink = document.querySelector('.nav-link.active');
    updateIndicator(activeLink);
  }, 1000);

  // Monitor scrolling to highlight links
  window.addEventListener('scroll', () => {
    let currentSectionId = 'hero-section';
    sections.forEach(sec => {
      const top = sec.offsetTop;
      if (window.scrollY >= top - 220) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
        updateIndicator(link);
      }
    });
    
    // Add border background to navbar when scrolled past hero
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Track hover to slide nav indicator under hover target
  navLinks.forEach(link => {
    link.addEventListener('mouseenter', () => updateIndicator(link));
    link.addEventListener('mouseleave', () => {
      const activeLink = document.querySelector('.nav-link.active');
      updateIndicator(activeLink);
    });
  });

  // Mobile Menu Drawer Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const navLinksList = document.querySelector('.nav-links');
  if (menuToggle && navLinksList) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('open');
      navLinksList.classList.toggle('open');
      const expanded = menuToggle.classList.contains('open');
      menuToggle.setAttribute('aria-expanded', expanded);
    });
    
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('open');
        navLinksList.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 7. Interactive Magnetic Hover Buttons
  const magneticBtns = document.querySelectorAll('.magnetic-btn');
  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      gsap.to(btn, {
        x: x * 0.45,
        y: y * 0.45,
        duration: 0.4,
        ease: 'power2.out'
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.3)'
      });
    });
  });

  // 8. 3D Card Hover Tilt Effects
  const tiltCards = document.querySelectorAll('.tilt-card');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      
      gsap.to(card, {
        rotationY: x * 12,
        rotationX: -y * 12,
        transformPerspective: 1000,
        ease: 'power3.out',
        duration: 0.4
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotationY: 0,
        rotationX: 0,
        ease: 'power3.out',
        duration: 0.8
      });
    });
  });

  // 9. Parallax Scroll triggers for dining and banquet elements
  gsap.to('.dining-img.side-img', {
    yPercent: -15,
    ease: 'none',
    scrollTrigger: {
      trigger: '.dining-visuals',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

  gsap.to('.banquet-img', {
    y: '10%',
    ease: 'none',
    scrollTrigger: {
      trigger: '#banquet-img-trigger',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });

  // 10. Interactive Gallery Lightbox
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gallery-img');
      const src = img ? img.getAttribute('src') : '';
      const captionText = item.querySelector('.gallery-caption').innerText;
      
      if (lightbox && lightboxImg && lightboxCaption) {
        lightboxImg.src = src;
        lightboxCaption.innerText = captionText;
        lightbox.classList.add('active');
        lenis.stop();
      }
    });
    
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        item.click();
      }
    });
  });

  const closeLightbox = () => {
    if (lightbox) {
      lightbox.classList.remove('active');
      lenis.start();
    }
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // 11. Testimonials Tab Category Switcher
  const reviewTabBtns = document.querySelectorAll('.review-tab-btn');
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  
  reviewTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      reviewTabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      
      const cat = btn.getAttribute('data-category');
      
      testimonialCards.forEach(card => {
        card.classList.remove('active');
        if (card.getAttribute('data-cat') === cat) {
          card.classList.add('active');
        }
      });
    });
  });

  // 12. Category Filterable Gallery Grid
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      
      galleryItems.forEach(item => {
        gsap.to(item, {
          opacity: 0,
          scale: 0.9,
          duration: 0.25,
          ease: 'power2.out',
          onComplete: () => {
            if (filter === 'all' || item.classList.contains(filter)) {
              item.classList.remove('filter-hidden');
              gsap.to(item, {
                opacity: 1,
                scale: 1,
                duration: 0.35,
                ease: 'power2.out'
              });
            } else {
              item.classList.add('filter-hidden');
            }
          }
        });
      });
    });
  });

  // 13. Bespoke Multi-Reservation Dashboard Tab Switcher
  const formTabBtns = document.querySelectorAll('.form-tab-btn');
  const dynamicFields = document.getElementById('dynamic-form-fields');
  const submitBtnText = document.getElementById('submit-btn-text');
  const form = document.getElementById('booking-form');
  
  const formFieldsTemplates = {
    dining: `
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="text" id="guest-name" name="name" required placeholder=" " autocomplete="name">
          <label for="guest-name">FULL NAME</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="email" id="guest-email" name="email" required placeholder=" " autocomplete="email">
          <label for="guest-email">EMAIL ADDRESS</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <select id="dining-area" name="area" required aria-label="Dining Area Selector">
            <option value="" disabled selected hidden></option>
            <option value="courtyard" selected>COURTYARD TERRACE</option>
            <option value="private-gazebo">PRIVATE GAZEBO</option>
            <option value="hall">MAIN STAINED GLASS HALL</option>
          </select>
          <label for="dining-area">DINING ZONE</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="number" id="guest-count" name="guests" min="1" max="25" required placeholder=" ">
          <label for="guest-count">GUESTS COUNT</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="date" id="reserve-date" name="date" required placeholder=" ">
          <label for="reserve-date" class="date-label">RESERVATION DATE</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="time" id="reserve-time" name="time" required placeholder=" ">
          <label for="reserve-time" class="date-label">RESERVATION TIME</label>
          <span class="form-line"></span>
        </div>
      </div>
    `,
    wedding: `
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="text" id="wedding-name" name="name" required placeholder=" ">
          <label for="wedding-name">FULL NAME</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="email" id="wedding-email" name="email" required placeholder=" ">
          <label for="wedding-email">EMAIL ADDRESS</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="tel" id="wedding-phone" name="phone" required placeholder=" ">
          <label for="wedding-phone">PHONE NUMBER</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <select id="wedding-pkg" name="package" required aria-label="Select Wedding Package">
            <option value="" disabled selected hidden></option>
            <option value="shahi">THE SHAHI UNION</option>
            <option value="sangeet">SANGEET &amp; MEHENDI</option>
            <option value="intimate">INTIMATE RITUALS</option>
          </select>
          <label for="wedding-pkg">DESIRED PACKAGE</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="number" id="wedding-guests" name="guests" min="20" max="600" required placeholder=" ">
          <label for="wedding-guests">ESTIMATED GUESTS</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="date" id="wedding-date" name="date" required placeholder=" ">
          <label for="wedding-date" class="date-label">EVENT DATE</label>
          <span class="form-line"></span>
        </div>
      </div>
    `,
    banquet: `
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="text" id="banquet-name" name="name" required placeholder=" ">
          <label for="banquet-name">ORGANIZATION / NAME</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="email" id="banquet-email" name="email" required placeholder=" ">
          <label for="banquet-email">EMAIL ADDRESS</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="number" id="banquet-guests" name="guests" min="10" max="500" required placeholder=" ">
          <label for="banquet-guests">ATTENDEES COUNT</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="date" id="banquet-date" name="date" required placeholder=" ">
          <label for="banquet-date" class="date-label">BANQUET DATE</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <select id="banquet-type" name="type" required aria-label="Select Event Type">
            <option value="" disabled selected hidden></option>
            <option value="corporate">CORPORATE ASSEMBLY</option>
            <option value="social">SOCIAL CELEBRATION</option>
            <option value="anniversary">ANNIVERSARY PARTY</option>
          </select>
          <label for="banquet-type">EVENT CATEGORY</label>
          <span class="form-line"></span>
        </div>
      </div>
    `,
    stay: `
      <div class="form-row">
        <div class="form-group floating-label-group">
          <input type="text" id="stay-name" name="name" required placeholder=" ">
          <label for="stay-name">FULL NAME</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="email" id="stay-email" name="email" required placeholder=" ">
          <label for="stay-email">EMAIL ADDRESS</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <select id="stay-room" name="room" required aria-label="Select Room Type">
            <option value="" disabled selected hidden></option>
            <option value="imperial">THE IMPERIAL CHAMBER</option>
            <option value="sanctum">THE ROYAL HERITAGE SANCTUM</option>
          </select>
          <label for="stay-room">DESIRED SANCTUM</label>
          <span class="form-line"></span>
        </div>
      </div>
      <div class="form-row split-row">
        <div class="form-group floating-label-group">
          <input type="date" id="check-in" name="check-in" required placeholder=" ">
          <label for="check-in" class="date-label">CHECK IN</label>
          <span class="form-line"></span>
        </div>
        <div class="form-group floating-label-group">
          <input type="date" id="check-out" name="check-out" required placeholder=" ">
          <label for="check-out" class="date-label">CHECK OUT</label>
          <span class="form-line"></span>
        </div>
      </div>
    `
  };
  
  function switchForm(formType) {
    formTabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    const activeBtn = document.querySelector(`.form-tab-btn[data-form="${formType}"]`);
    if (activeBtn) {
      activeBtn.classList.add('active');
      activeBtn.setAttribute('aria-selected', 'true');
    }
    
    if (dynamicFields) {
      dynamicFields.innerHTML = formFieldsTemplates[formType];
      
      const newInteractiveElements = dynamicFields.querySelectorAll('input, select');
      newInteractiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
    }
    
    if (submitBtnText) {
      submitBtnText.innerText = `SUBMIT ${formType.toUpperCase()} INQUIRY`;
    }
  }
  
  formTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-form');
      switchForm(type);
    });
  });
  
  // Bind form-trigger CTAs on page to select appropriate reservation tab
  const formTriggers = document.querySelectorAll('.form-trigger-btn');
  formTriggers.forEach(btn => {
    btn.addEventListener('click', () => {
      const selectType = btn.getAttribute('data-tab-select');
      switchForm(selectType);
    });
  });

  // 14. Interactive Booking Form Overlay State
  const successOverlay = document.getElementById('form-success-overlay');
  const successClose = document.getElementById('success-close-btn');

  if (form && successOverlay) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      successOverlay.classList.add('active');
    });
  }

  if (successClose && successOverlay) {
    successClose.addEventListener('click', () => {
      successOverlay.classList.remove('active');
      if (form) form.reset();
    });
  }

  // 14. Footer SVG Route Draw Trigger
  const routePath = document.getElementById('route-path');
  if (routePath) {
    ScrollTrigger.create({
      trigger: '.footer',
      start: 'top bottom-=100',
      onEnter: () => {
        // Animate path stroke offsets
        gsap.to(routePath, {
          strokeDashoffset: 0,
          duration: 2.0,
          ease: 'power2.inOut'
        });
      }
    });
  }

  // 15. Audio System Controller setup
  const audioToggle = document.getElementById('audio-toggle');
  let audioContext = null;
  let oscillator = null;
  let gainNode = null;
  let isPlaying = false;

  // Synthesis setup for soft ambient wind/chimes representing the palace garden
  function initSynthesizedAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Create soft ambient carrier noise
    gainNode = audioContext.createGain();
    gainNode.gain.setValueAtTime(0.015, audioContext.currentTime); // very low ambient volume
    
    oscillator = audioContext.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(110, audioContext.currentTime); // rich low frequency hum
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start();
  }

  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      if (!audioContext) {
        initSynthesizedAudio();
        isPlaying = true;
        audioToggle.classList.add('playing');
        audioToggle.querySelector('.audio-status-text').innerText = 'SOUND ON';
        audioToggle.setAttribute('aria-pressed', 'true');
      } else {
        if (isPlaying) {
          gainNode.gain.setTargetAtTime(0, audioContext.currentTime, 0.1);
          isPlaying = false;
          audioToggle.classList.remove('playing');
          audioToggle.querySelector('.audio-status-text').innerText = 'SOUND OFF';
          audioToggle.setAttribute('aria-pressed', 'false');
        } else {
          // Resume playing
          if (audioContext.state === 'suspended') {
            audioContext.resume();
          }
          gainNode.gain.setTargetAtTime(0.015, audioContext.currentTime, 0.1);
          isPlaying = true;
          audioToggle.classList.add('playing');
          audioToggle.querySelector('.audio-status-text').innerText = 'SOUND ON';
          audioToggle.setAttribute('aria-pressed', 'true');
        }
      }
    });
  }

});
