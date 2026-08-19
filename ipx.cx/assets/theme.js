/* =============================================================================
   ipx.cx Theme JS — Interactive behaviors
   ============================================================================= */

(function () {
  'use strict';

  // ─── Sticky Header Shadow ────────────────────────────────────────────────
  const header = document.getElementById('ipx-header');
  if (header) {
    const updateHeaderShadow = () => {
      if (window.scrollY > 4) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }
    };
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
    updateHeaderShadow();
  }

  // ─── Mobile Menu Toggle ──────────────────────────────────────────────────
  const menuToggle = document.getElementById('ipx-menu-toggle');
  const mobileMenu = document.getElementById('ipx-mobile-menu');
  const menuOverlay = document.getElementById('ipx-menu-overlay');

  if (menuToggle && mobileMenu) {
    const openMenu = () => {
      mobileMenu.classList.add('is-open');
      menuOverlay && menuOverlay.classList.add('is-visible');
      document.body.style.overflow = 'hidden';
      menuToggle.setAttribute('aria-expanded', 'true');
    };
    const closeMenu = () => {
      mobileMenu.classList.remove('is-open');
      menuOverlay && menuOverlay.classList.remove('is-visible');
      document.body.style.overflow = '';
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('is-open');
      isOpen ? closeMenu() : openMenu();
    });

    menuOverlay && menuOverlay.addEventListener('click', closeMenu);
  }

  // ─── Search Toggle (mobile) ──────────────────────────────────────────────
  const searchToggle = document.getElementById('ipx-search-toggle');
  const searchDrawer = document.getElementById('ipx-search-drawer');
  const searchInput = document.getElementById('ipx-search-input-mobile');

  if (searchToggle && searchDrawer) {
    searchToggle.addEventListener('click', () => {
      const isOpen = searchDrawer.classList.contains('is-open');
      if (isOpen) {
        searchDrawer.classList.remove('is-open');
      } else {
        searchDrawer.classList.add('is-open');
        searchInput && searchInput.focus();
      }
    });
  }

  // ─── Search Form — Desktop & Mobile ─────────────────────────────────────
  document.querySelectorAll('.ipx-search-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      const input = form.querySelector('input[type="search"], input[name="q"]');
      if (!input || !input.value.trim()) {
        e.preventDefault();
      }
    });
  });

  // ─── Horizontal scroll with mouse drag ──────────────────────────────────
  document.querySelectorAll('.drag-scroll').forEach((el) => {
    let isDown = false;
    let startX;
    let scrollLeft;

    el.addEventListener('mousedown', (e) => {
      isDown = true;
      el.classList.add('dragging');
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    });

    el.addEventListener('mouseleave', () => {
      isDown = false;
      el.classList.remove('dragging');
    });

    el.addEventListener('mouseup', () => {
      isDown = false;
      el.classList.remove('dragging');
    });

    el.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.5;
      el.scrollLeft = scrollLeft - walk;
    });
  });

  // ─── Product image zoom on hover (product page) ──────────────────────────
  const productMainImage = document.getElementById('ipx-product-main-image');
  const productThumbs = document.querySelectorAll('.product-thumb');

  if (productMainImage && productThumbs.length) {
    productThumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const src = thumb.dataset.src;
        const srcset = thumb.dataset.srcset;
        if (src) {
          productMainImage.src = src;
          if (srcset) productMainImage.srcset = srcset;
        }
        productThumbs.forEach((t) => t.classList.remove('is-active'));
        thumb.classList.add('is-active');
      });
    });
  }

  // ─── Cart notification (Add to Cart) ────────────────────────────────────
  const addToCartForms = document.querySelectorAll('.ipx-add-to-cart-form');
  addToCartForms.forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-add-to-cart');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Adding...';
      }
      try {
        const formData = new FormData(form);
        const response = await fetch('/cart/add.js', {
          method: 'POST',
          body: formData,
        });
        if (response.ok) {
          if (btn) {
            btn.textContent = '✓ Added!';
            btn.classList.add('btn--success');
            setTimeout(() => {
              btn.textContent = 'Add to Cart';
              btn.classList.remove('btn--success');
              btn.disabled = false;
            }, 2000);
          }
          // Update cart count badge
          const cartCount = document.querySelectorAll('.ipx-cart-count');
          const cartData = await fetch('/cart.js').then((r) => r.json());
          cartCount.forEach((el) => {
            el.textContent = cartData.item_count;
            el.style.display = cartData.item_count > 0 ? 'flex' : 'none';
          });
        }
      } catch (err) {
        if (btn) {
          btn.textContent = 'Add to Cart';
          btn.disabled = false;
        }
      }
    });
  });
})();
