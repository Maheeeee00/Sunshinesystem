/* ================================================================
   SUNSOLAR — Animated Cart System
   ================================================================ */

(function() {
  'use strict';

  /* ── State ── */
  let cart = JSON.parse(localStorage.getItem('sunsolar_cart') || '[]');

  /* ── DOM refs ── */
  const cartBtn     = document.querySelector('.cart-btn');
  const cartCount   = document.querySelector('.cart-count');
  const cartDrawer  = document.querySelector('.cart-drawer');
  const cartOverlay = document.querySelector('.cart-drawer-overlay');
  const cartItems   = document.querySelector('.cart-drawer-items');
  const cartSubAmt  = document.querySelector('.cart-subtotal-price');
  const drawerClose = document.querySelector('.cart-drawer-close');
  const cartWaBtn   = document.querySelector('.cart-wa-btn');

  /* ── Helpers ── */
  function saveCart() {
    localStorage.setItem('sunsolar_cart', JSON.stringify(cart));
  }

  function formatPrice(n) {
    return 'Rs ' + n.toLocaleString('en-PK');
  }

  function updateCount() {
    if (!cartCount) return;
    const total = cart.reduce((s, i) => s + i.qty, 0);
    cartCount.textContent = total;
    if (total > 0) {
      cartCount.classList.add('visible');
    } else {
      cartCount.classList.remove('visible');
    }
  }

  function bumpCount() {
    if (!cartCount) return;
    cartCount.classList.remove('bump');
    void cartCount.offsetWidth; // reflow
    cartCount.classList.add('bump');
  }

  /* ── Fly-to-cart animation ── */
  function flyToCart(originEl) {
    const target = cartBtn || document.querySelector('.cart-btn');
    if (!target) return;

    const originRect = originEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const fly = document.createElement('div');
    fly.className = 'cart-fly';
    fly.textContent = '🛒';
    fly.style.cssText = `
      left:${originRect.left + originRect.width / 2 - 18}px;
      top:${originRect.top + originRect.height / 2 - 18}px;
    `;
    document.body.appendChild(fly);

    // Start animation next frame
    requestAnimationFrame(() => {
      const dx = targetRect.left + targetRect.width / 2 - 18 - (originRect.left + originRect.width / 2 - 18);
      const dy = targetRect.top + targetRect.height / 2 - 18 - (originRect.top + originRect.height / 2 - 18);

      fly.style.transition = 'transform .65s cubic-bezier(.2,.8,.4,1), opacity .65s ease';
      fly.style.transform = `translate(${dx}px, ${dy}px) scale(0.3)`;
      fly.style.opacity = '0';

      setTimeout(() => {
        fly.remove();
        bumpCount();
      }, 660);
    });
  }

  /* ── Add to cart ── */
  function addToCart(btn) {
    const card = btn.closest('.prod-card');
    if (!card) return;

    const name  = card.querySelector('.prod-name')?.textContent?.trim() || 'Solar Product';
    const brand = card.querySelector('.prod-brand')?.textContent?.trim() || '';
    const price = card.querySelector('.prod-price')?.textContent?.trim() || '';
    const emoji = brand.toLowerCase().includes('jinko') ? '⚡' :
                  brand.toLowerCase().includes('ja')    ? '🌞' :
                  brand.toLowerCase().includes('longi') ? '💡' :
                  brand.toLowerCase().includes('huawei')? '🤖' :
                  brand.toLowerCase().includes('growatt')? '⚙️' :
                  brand.toLowerCase().includes('pylo')  ? '🔋' : '☀️';

    // Extract numeric price
    const priceNum = parseInt(price.replace(/[^0-9]/g, ''), 10) || 0;

    // Check if already in cart
    const existing = cart.find(i => i.name === name && i.brand === brand);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id: Date.now(), name, brand, price: priceNum, emoji, qty: 1 });
    }
    saveCart();
    updateCount();

    // Animate button
    btn.classList.add('adding');
    flyToCart(btn);

    setTimeout(() => {
      btn.classList.remove('adding');
    }, 1400);
  }

  /* ── Render cart items ── */
  function renderCart() {
    if (!cartItems) return;
    cartItems.innerHTML = '';

    if (cart.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <strong>Your cart is empty</strong>
          <p>Add solar products to get started</p>
        </div>`;
      if (cartSubAmt) cartSubAmt.textContent = 'Rs 0';
      return;
    }

    cart.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'cart-item';
      el.dataset.idx = idx;
      el.innerHTML = `
        <div class="cart-item-emoji">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
          <div class="cart-item-qty">
            <button class="qty-btn qty-dec" data-idx="${idx}">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn qty-inc" data-idx="${idx}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-idx="${idx}" title="Remove">✕</button>
      `;
      cartItems.appendChild(el);
    });

    // Subtotal
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (cartSubAmt) cartSubAmt.textContent = formatPrice(total);

    // WhatsApp message
    if (cartWaBtn) {
      const lines = cart.map(i => `• ${i.brand} ${i.name} × ${i.qty} = ${formatPrice(i.price * i.qty)}`).join('%0A');
      const totalLine = `%0A*Total: ${formatPrice(total)}*`;
      cartWaBtn.href = `https://wa.me/923111666677?text=Hi!%20I%20want%20to%20order:%0A${lines}${totalLine}`;
    }
  }

  /* ── Open / Close drawer ── */
  function openCart() {
    renderCart();
    cartDrawer?.classList.add('open');
    cartOverlay?.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer?.classList.remove('open');
    cartOverlay?.classList.remove('visible');
    document.body.style.overflow = '';
  }

  /* ── Event delegation on cart items ── */
  cartItems?.addEventListener('click', (e) => {
    const idx = parseInt(e.target.dataset.idx, 10);
    if (isNaN(idx)) return;

    if (e.target.classList.contains('qty-inc')) {
      cart[idx].qty++;
      saveCart(); updateCount(); renderCart();
    } else if (e.target.classList.contains('qty-dec')) {
      cart[idx].qty--;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      saveCart(); updateCount(); renderCart();
    } else if (e.target.classList.contains('cart-item-remove')) {
      cart.splice(idx, 1);
      saveCart(); updateCount(); renderCart();
    }
  });

  /* ── Bind events ── */
  cartBtn?.addEventListener('click', openCart);
  drawerClose?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);

  // Escape key closes drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCart();
  });

  // Checkout button → WhatsApp for now
  document.querySelector('.cart-checkout-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    const lines = cart.map(i => `• ${i.brand} ${i.name} × ${i.qty} = ${formatPrice(i.price * i.qty)}`).join('%0A');
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    window.open(`https://wa.me/923111666677?text=Hi!%20I%20want%20to%20place%20an%20order:%0A${lines}%0A%0A*Total: ${formatPrice(total)}*`, '_blank');
  });

  /* ── Delegate add-to-cart clicks on page ── */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.atc-btn');
    if (btn) addToCart(btn);
  });

  /* ── Init ── */
  updateCount();

})();
