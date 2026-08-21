document.addEventListener('DOMContentLoaded', () => {
  document.addEventListener('click', function(e) {
    const btn = e.target.closest('.js-wishlist-toggle');
    if (!btn) return;
    
    e.preventDefault();
    e.stopPropagation();

    const variantId = btn.dataset.variantId;
    if (!variantId) return;

    const inWishlist = btn.classList.contains('is-active');
    btn.style.pointerEvents = 'none';
    
    // Optional loading state
    btn.style.opacity = '0.5';

    if (inWishlist) {
      // Remove from cart (wishlist)
      fetch(window.Shopify.routes.root + 'cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: variantId, quantity: 0 })
      })
      .then(response => response.json())
      .then(cart => {
        btn.classList.remove('is-active');
        updateHeaderBadge(cart.item_count);
      })
      .finally(() => {
        btn.style.pointerEvents = 'auto';
        btn.style.opacity = '1';
      });
    } else {
      // Add to cart (wishlist)
      fetch(window.Shopify.routes.root + 'cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ id: variantId, quantity: 1 }] })
      })
      .then(() => fetch(window.Shopify.routes.root + 'cart.js'))
      .then(response => response.json())
      .then(cart => {
        btn.classList.add('is-active');
        updateHeaderBadge(cart.item_count);
      })
      .finally(() => {
        btn.style.pointerEvents = 'auto';
        btn.style.opacity = '1';
      });
    }
  });

  // Handle remove from wishlist page
  document.addEventListener('click', function(e) {
    const removeBtn = e.target.closest('.js-wishlist-remove');
    if (!removeBtn) return;
    
    e.preventDefault();
    const variantId = removeBtn.dataset.variantId;
    if (!variantId) return;

    removeBtn.style.pointerEvents = 'none';
    removeBtn.style.opacity = '0.5';

    fetch(window.Shopify.routes.root + 'cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: variantId, quantity: 0 })
    })
    .then(() => {
      window.location.reload();
    })
    .catch(() => {
      removeBtn.style.pointerEvents = 'auto';
      removeBtn.style.opacity = '1';
    });
  });

  function updateHeaderBadge(count) {
    const badgeSelectors = document.querySelectorAll('.ipx-wishlist-count');
    badgeSelectors.forEach(badge => {
      badge.textContent = count;
      // Depending on your CSS, it might be flex, block, or inline-flex
      if (count > 0) {
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
        // If we are on the wishlist (cart) page, we might want to refresh the page to show empty state
        if (window.location.pathname === window.Shopify.routes.root + 'cart') {
          window.location.reload();
        }
      }
    });
  }
});
