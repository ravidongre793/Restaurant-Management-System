/* ==========================================================================
   SAVORIA FINE DINING - MAIN INTERACTIVITY & FUNCTIONALITY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 1. HEADER SCROLL EFFECT
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. MOBILE NAVIGATION HAMBURGER MENU
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
      // Prevent body scrolling when mobile nav is open
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
    });

    // Close mobile nav when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = 'auto';
      });
    });
  }

  // 3. SET ACTIVE NAV LINK BASED ON CURRENT PAGE
  const currentPath = window.location.pathname;
  navLinks.forEach(link => {
    // Get the href attribute (e.g. index.html or menu.html)
    const href = link.getAttribute('href');
    if (currentPath.endsWith(href) || (currentPath.endsWith('/') && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // 4. SCROLL REVEAL ANIMATIONS (Intersection Observer)
  const revealElements = document.querySelectorAll('.reveal');
  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Once revealed, no need to track it anymore
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(element => {
    revealOnScroll.observe(element);
  });

  // 5. TESTIMONIAL CAROUSEL (Home Page)
  const carouselTrack = document.querySelector('.carousel-track');
  const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
  const prevBtn = document.querySelector('.carousel-btn-prev');
  const nextBtn = document.querySelector('.carousel-btn-next');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (carouselTrack && slides.length > 0) {
    let currentIndex = 0;
    let autoPlayInterval;

    // Create dot indicators
    slides.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.classList.add('carousel-dot');
      if (index === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(document.querySelectorAll('.carousel-dot'));

    function updateCarousel() {
      // Shift the track
      carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
      
      // Update dots
      dots.forEach((dot, index) => {
        if (index === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    function goToSlide(index) {
      currentIndex = index;
      updateCarousel();
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % slides.length;
      updateCarousel();
    }

    function prevSlide() {
      currentIndex = (currentIndex - 1 + slides.length) % slides.length;
      updateCarousel();
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoPlay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoPlay(); });

    // Autoplay
    function startAutoPlay() {
      autoPlayInterval = setInterval(nextSlide, 5000);
    }

    function resetAutoPlay() {
      clearInterval(autoPlayInterval);
      startAutoPlay();
    }

    startAutoPlay();
  }

  // 6. MENU INTERACTIVE CATEGORY FILTER (menu.html)
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuItems = document.querySelectorAll('.menu-list-item');

  if (filterBtns.length > 0 && menuItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Toggle active button class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        menuItems.forEach(item => {
          const itemCategory = item.getAttribute('data-category');

          if (category === 'all' || itemCategory === category) {
            item.style.display = 'flex';
            // Trigger quick animation fade-in
            item.style.animation = 'fadeIn 0.5s ease forwards';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  // 7. FORM VALIDATION FOR CONTACT & RESERVATION (contact.html)
  const reservationForm = document.getElementById('reservationForm');
  const formMessage = document.getElementById('formMessage');

  if (reservationForm) {
    const inputs = reservationForm.querySelectorAll('.form-control');

    // Real-time validation listeners
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        validateField(input);
      });

      input.addEventListener('input', () => {
        if (input.classList.contains('invalid')) {
          validateField(input);
        }
      });
    });

    // Form submit listener
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isFormValid = true;
      inputs.forEach(input => {
        if (!validateField(input)) {
          isFormValid = false;
        }
      });

      if (isFormValid) {
        // Mock successful form submission
        showFormMessage('Reservation successful! We will confirm details via email shortly.', 'success');
        reservationForm.reset();
        inputs.forEach(input => {
          input.classList.remove('valid');
        });
      } else {
        showFormMessage('Please correct the highlighted errors before submitting.', 'error');
      }
    });

    function validateField(input) {
      const type = input.getAttribute('name');
      const value = input.value.trim();
      let isValid = true;

      // Reset styles
      input.classList.remove('invalid');

      if (input.hasAttribute('required') && value === '') {
        isValid = false;
      } else {
        // Detailed criteria check
        if (type === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            isValid = false;
          }
        } else if (type === 'phone') {
          // Simple phone validation (10+ digits / common patterns)
          const phoneRegex = /^[+]?[0-9\s-]{10,15}$/;
          if (!phoneRegex.test(value)) {
            isValid = false;
          }
        } else if (type === 'date') {
          // Ensure reservation date is not in the past
          const selectedDate = new Date(value);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          if (selectedDate < today) {
            isValid = false;
            const errorMsgSpan = input.nextElementSibling;
            if (errorMsgSpan && errorMsgSpan.classList.contains('error-message')) {
              errorMsgSpan.textContent = 'Date cannot be in the past.';
            }
          }
        } else if (type === 'time') {
          // Verify that standard operating hours apply (e.g. 11:30 AM to 10:00 PM)
          const timeParts = value.split(':');
          if (timeParts.length === 2) {
            const hour = parseInt(timeParts[0], 10);
            if (hour < 11 || hour >= 22) {
              isValid = false;
              const errorMsgSpan = input.nextElementSibling;
              if (errorMsgSpan && errorMsgSpan.classList.contains('error-message')) {
                errorMsgSpan.textContent = 'Reservations are open from 11:00 AM to 10:00 PM.';
              }
            }
          }
        } else if (type === 'guests') {
          const guests = parseInt(value, 10);
          if (isNaN(guests) || guests < 1 || guests > 20) {
            isValid = false;
          }
        }
      }

      if (!isValid) {
        input.classList.add('invalid');
        // Restore standard empty warning if it was modified
        if (value === '' && input.hasAttribute('required')) {
          const errorMsgSpan = input.nextElementSibling;
          if (errorMsgSpan && errorMsgSpan.classList.contains('error-message')) {
            errorMsgSpan.textContent = 'This field is required.';
          }
        }
      }

      return isValid;
    }

    function showFormMessage(text, statusClass) {
      formMessage.textContent = text;
      formMessage.className = 'form-message ' + statusClass;
      formMessage.style.display = 'block';

      // Auto scroll to message
      formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Auto fade message for success
      if (statusClass === 'success') {
        setTimeout(() => {
          formMessage.style.display = 'none';
        }, 8000);
      }
    }
  }

});
