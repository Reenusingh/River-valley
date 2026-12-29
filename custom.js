// Menu Toggle
        const menuToggle = document.getElementById('menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        const menuIcon = document.getElementById('menu-icon');

        menuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            menuIcon.classList.toggle('fa-bars');
            menuIcon.classList.toggle('fa-times');
        });


// tab navigation
  const filterButtons = document.querySelectorAll('.filter-btn');
  const stayCards = document.querySelectorAll('.stay-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // 1. Update active button styling
      filterButtons.forEach((b) => {
        b.classList.remove('active', 'bg-[#23331C]', 'text-[#f4efe6]');
        b.classList.add('bg-[#f4efe6]', 'text-[#23331C]');
      });
      btn.classList.add('active', 'bg-[#23331C]', 'text-[#f4efe6]');
      btn.classList.remove('bg-[#f4efe6]', 'text-[#23331C]');

      // 2. Show/hide matching cards
      stayCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });




// Copy Phone

  (() => {
    const copyBtn = document.getElementById("copy-phone-btn");
    const copyLabel = document.getElementById("copy-phone-label");
    const phoneLink = document.getElementById("host-phone-link");

    if (!copyBtn || !copyLabel) return;

    let resetTimer;

    async function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }

      // Fallback for non-HTTPS or older browsers
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    }

    copyBtn.addEventListener("click", async () => {
      const numberToCopy =
        copyBtn.dataset.copyPhone ||
        (phoneLink ? phoneLink.textContent.trim() : "");

      if (!numberToCopy) return;

      try {
        const ok = await copyText(numberToCopy);
        copyLabel.textContent = ok ? "Copied!" : "Copy failed";
      } catch {
        copyLabel.textContent = "Copy failed";
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyLabel.textContent = "Copy Number";
      }, 2000);
    });
  })();




(() => {
    const modal = document.getElementById('gallery-lightbox');
    const imgEl = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const captionEl = document.getElementById('lightbox-caption');
    const counterEl = document.getElementById('lightbox-counter');
    const thumbsEl = document.getElementById('lightbox-thumbs');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const closeBtn = document.getElementById('lightbox-close');

    let slides = [];
    let index = 0;
    let touchStartX = 0;
    let lastFocused = null;

    function parseArray(attrValue, fallback = []) {
      if (!attrValue) return fallback;
      try {
        const parsed = JSON.parse(attrValue);
        return Array.isArray(parsed) ? parsed : fallback;
      } catch {
        return fallback;
      }
    }

    function renderSlide() {
      const current = slides[index];
      if (!current) return;

      imgEl.src = current.src;
      imgEl.alt = current.caption || '';
      captionEl.textContent = current.caption || '';
      counterEl.textContent = `${index + 1} / ${slides.length}`;

      const hideNav = slides.length <= 1;
      prevBtn.classList.toggle('hidden', hideNav);
      nextBtn.classList.toggle('hidden', hideNav);

      [...thumbsEl.children].forEach((btn, i) => {
        btn.classList.toggle('ring-2', i === index);
        btn.classList.toggle('ring-[#b6a00e]', i === index);
        btn.classList.toggle('opacity-50', i !== index);
      });
    }

    function openGallery(button) {
      const images = parseArray(
        button.dataset.images,
        button.dataset.src ? [button.dataset.src] : []
      );
      const captions = parseArray(button.dataset.captions, []);
      const baseCaption = button.dataset.caption || '';

      slides = images.map((src, i) => ({
        src,
        caption: captions[i] || (i === 0 ? baseCaption : `${baseCaption} (${i + 1})`)
      }));

      if (!slides.length) return;

      lastFocused = button;
      index = 0;
      titleEl.textContent = button.dataset.title || '';

      thumbsEl.innerHTML = '';
      slides.forEach((slide, i) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.className =
          'w-16 h-12 rounded-lg overflow-hidden shrink-0 transition opacity-50 focus:outline-none';
        thumb.innerHTML = `<img src="${slide.src}" alt="" class="w-full h-full object-cover" />`;
        thumb.addEventListener('click', () => {
          index = i;
          renderSlide();
        });
        thumbsEl.appendChild(thumb);
      });

      renderSlide();
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeGallery() {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
      imgEl.src = '';
      if (lastFocused) lastFocused.focus();
    }

    function step(delta) {
      if (!slides.length) return;
      index = (index + delta + slides.length) % slides.length;
      renderSlide();
    }

    document.querySelectorAll('.gallery-item').forEach((btn) => {
      btn.addEventListener('click', () => openGallery(btn));
    });

    prevBtn.addEventListener('click', () => step(-1));
    nextBtn.addEventListener('click', () => step(1));
    closeBtn.addEventListener('click', closeGallery);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeGallery();
    });

    document.addEventListener('keydown', (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeGallery();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    imgEl.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    imgEl.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 40) step(diff < 0 ? 1 : -1);
    }, { passive: true });
  })();