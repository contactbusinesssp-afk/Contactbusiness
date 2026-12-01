/* =========================================================================
       2. APPLICATION STATE
       ========================================================================= */
    const state = {
      activeCategory: 'All',
      searchQuery: '',
      selectedSizes: {}, // { [productId]: '250g' }
      cart: [], // [{ productId, packSize, qty }]
      quickViewProductId: null,
      quickViewMode: 'pouch', // 'pouch' | 'jar'
      reviewPage: 0
    };

    PRODUCTS.forEach(p => {
      state.selectedSizes[p.id] = p.category === 'Wholesale & Bulk' ? 'Wholesale Bulk' : '250g';
    });

    // Restore persisted cart safely
    try {
      const saved = localStorage.getItem('aj_products_cart_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) state.cart = parsed;
      }
    } catch (e) {}

    function saveCart() {
      try {
        localStorage.setItem('aj_products_cart_v1', JSON.stringify(state.cart));
      } catch (e) {}
    }

    function getProduct(id) {
      return PRODUCTS.find(p => p.id === id);
    }

    function formatPrice(product, size) {
      const val = product.prices && product.prices[size];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        return `₹${val.toLocaleString('en-IN')}`;
      }
      return DEFAULT_PRICE_LABEL;
    }

    /* =========================================================================
       3. BESPOKE SVG ARTWORK GENERATOR FOR PRODUCT CARDS
       ========================================================================= */
    function buildProductSVG(product) {
      const c1 = product.accentHex;
      const c2 = product.secondaryHex;
      const shortTitle = product.name.length > 22 ? product.name.slice(0, 20) + '…' : product.name;
      return `
        <svg viewBox="0 0 240 190" class="w-full h-44 drop-shadow-md" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="g-${product.id}" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stop-color="${c1}" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="pouch-${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#271B14"/>
              <stop offset="55%" stop-color="#18100B"/>
              <stop offset="100%" stop-color="#2E1F16"/>
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="100" rx="92" ry="68" fill="url(#g-${product.id})"/>
          <!-- Spice mound shadow -->
          <ellipse cx="120" cy="166" rx="64" ry="10" fill="rgba(20,14,10,0.16)"/>
          <!-- Floating spice dots -->
          <circle cx="46" cy="52" r="4" fill="${c1}" opacity="0.75"/>
          <circle cx="196" cy="64" r="3.5" fill="${c2}" opacity="0.8"/>
          <circle cx="188" cy="134" r="4.5" fill="${c1}" opacity="0.65"/>
          <circle cx="52" cy="132" r="3" fill="${c2}" opacity="0.7"/>
          <!-- Artisanal Craft Pouch -->
          <path d="M74 28 H166 L176 154 C176 160 171 164 164 164 H76 C69 164 64 160 64 154 L74 28 Z" fill="url(#pouch-${product.id})" stroke="#D89B5B" stroke-width="1.8"/>
          <!-- Top zip seal -->
          <line x1="76" y1="40" x2="164" y2="40" stroke="#D89B5B" stroke-width="1.4" stroke-dasharray="3 3" opacity="0.7"/>
          <!-- Accent Band -->
          <rect x="69" y="54" width="102" height="10" fill="${c1}"/>
          <!-- Cream Editorial Label -->
          <rect x="75" y="64" width="90" height="72" rx="6" fill="#FBF7F0"/>
          <rect x="79" y="68" width="82" height="64" rx="4" stroke="#B87333" stroke-width="0.8" opacity="0.5"/>
          <text x="120" y="84" text-anchor="middle" fill="#B87333" font-family="sans-serif" font-size="7.5" font-weight="700" letter-spacing="1.4">A.J PRODUCTS</text>
          <line x1="94" y1="90" x2="146" y2="90" stroke="${c1}" stroke-width="1.4"/>
          <text x="120" y="106" text-anchor="middle" fill="#140E0A" font-family="Georgia, serif" font-size="8.5" font-weight="700">${shortTitle}</text>
          <text x="120" y="121" text-anchor="middle" fill="${c1}" font-family="sans-serif" font-size="7" font-weight="700">100% NATURAL</text>
          <!-- Mini Spice Bowl in front -->
          <path d="M148 150 C148 162 162 167 176 167 C190 167 204 162 204 150 Z" fill="#B87333"/>
          <path d="M153 150 Q176 132 199 150 Z" fill="${c1}"/>
          <circle cx="176" cy="144" r="2.2" fill="${c2}"/>
        </svg>
      `;
    }

    /* =========================================================================
       4. RENDER CATEGORY TABS & PRODUCT CATALOG
       ========================================================================= */
    function renderCategoryTabs() {
      const container = document.getElementById('categoryTabs');
      container.innerHTML = CATEGORIES.map(cat => {
        const count = cat === 'All' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === cat).length;
        const isActive = state.activeCategory === cat;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isActive}"
            data-category="${cat}"
            class="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all border ${
              isActive
                ? 'bg-espresso text-cream border-espresso shadow-warm'
                : 'bg-white text-ink border-copper/25 hover:border-espresso/40 hover:bg-cream'
            }">
            <span>${cat}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[11px] ${isActive ? 'bg-turmeric text-espresso' : 'bg-creamWarm text-muted'}">${count}</span>
          </button>
        `;
      }).join('');
    }

    function getFilteredProducts() {
      const q = state.searchQuery.trim().toLowerCase();
      return PRODUCTS.filter(p => {
        const matchCat = state.activeCategory === 'All' || p.category === state.activeCategory;
        if (!matchCat) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.badge.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      });
    }

    function renderProducts() {
      const grid = document.getElementById('productGrid');
      const empty = document.getElementById('emptyProductState');
      const filtered = getFilteredProducts();

      if (filtered.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }
      empty.classList.add('hidden');

      grid.innerHTML = filtered.map(product => {
        const selectedSize = state.selectedSizes[product.id] || '250g';
        const priceText = formatPrice(product, selectedSize);

        return `
          <div class="product-card-wrap h-full">
            <article
              class="product-card-3d relative h-full bg-white rounded-3xl border border-copper/20 shadow-warm flex flex-col overflow-hidden"
              data-tilt-card="${product.id}">
              <!-- Hover Floating Spice Color Glow -->
              <div class="card-glow pointer-events-none absolute -inset-px rounded-3xl" style="background: radial-gradient(circle at 50% 0%, ${product.accentHex}24 0%, transparent 65%);"></div>

              <!-- Visual Stage -->
              <div class="relative pt-5 px-4 pb-2 bg-gradient-to-b from-creamWarm/90 to-white">
                <div class="flex items-center justify-between gap-2 mb-1 relative z-10">
                  <span class="px-2.5 py-1 rounded-full text-[11px] font-bold text-white shadow-sm" style="background-color: ${product.accentHex};">
                    ${product.badge}
                  </span>
                  <button
                    type="button"
                    data-quick-view="${product.id}"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-espresso/90 hover:bg-espresso text-cream text-[11px] font-semibold transition-colors">
                    <span>3D View</span>
                  </button>
                </div>

                <div class="card-visual cursor-pointer flex items-center justify-center h-44" data-quick-view="${product.id}">
                  <img src="${product.image}" alt="${product.name}" loading="lazy" class="max-h-44 w-auto object-contain rounded-xl drop-shadow-md" />
                </div>
              </div>

              <!-- Card Body -->
              <div class="relative z-10 p-5 pt-2 flex-1 flex flex-col justify-between">
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-copper">${product.category}</p>
                  <h3 class="mt-1 font-serif text-lg font-bold text-espresso leading-snug">${product.name}</h3>
                  <p class="mt-2 text-xs sm:text-sm text-muted leading-relaxed">${product.description}</p>

                  <!-- Pack Size Selector Pills -->
                  <div class="mt-4">
                    <span class="block text-[11px] font-semibold text-ink/75 mb-1.5">Pack Size:</span>
                    <div class="flex flex-wrap gap-1.5">
                      ${PACK_SIZES.map(size => {
                        const active = selectedSize === size;
                        return `
                          <button
                            type="button"
                            data-select-size="${product.id}"
                            data-size="${size}"
                            class="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all border ${
                              active
                                ? 'bg-espresso text-turmeric border-espresso'
                                : 'bg-cream text-ink border-copper/25 hover:border-espresso/50'
                            }">
                            ${size === 'Wholesale Bulk' ? 'Bulk' : size}
                          </button>
                        `;
                      }).join('')}
                    </div>
                  </div>
                </div>

                <!-- Price + Actions -->
                <div class="mt-5 pt-4 border-t border-copper/15">
                  <p class="text-xs font-bold text-espresso mb-3">${priceText}</p>
                  <div class="flex items-center gap-2">
                    <button
                      type="button"
                      data-add-cart="${product.id}"
                      class="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-turmeric to-turmericDark hover:brightness-105 text-espresso font-bold text-xs sm:text-sm transition-all shadow-sm">
                      <span>+ Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      data-quick-view="${product.id}"
                      class="px-3 py-2.5 rounded-xl bg-creamWarm hover:bg-espresso hover:text-cream text-espresso text-xs font-semibold border border-copper/25 transition-colors"
                      title="Inspect in 3D Quick View">
                      3D
                    </button>
                  </div>
                </div>
              </div>
            </article>
          </div>
        `;
      }).join('');

      attachTiltListeners();
    }

    /* Subtle 3D Tilt-on-Hover for Desktop Pointers */
    function attachTiltListeners() {
      if (window.matchMedia('(hover: none)').matches) return;
      document.querySelectorAll('[data-tilt-card]').forEach(card => {
        card.addEventListener('mousemove', e => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          const rotateY = (x * 10).toFixed(2);
          const rotateX = (-y * 9).toFixed(2);
          card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
      });
    }

    /* =========================================================================
       5. CART & WHATSAPP ORDER FORMATTING
       ========================================================================= */
    function addToCart(productId, packSize) {
      const size = packSize || state.selectedSizes[productId] || '250g';
      const existing = state.cart.find(item => item.productId === productId && item.packSize === size);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({ productId, packSize: size, qty: 1 });
      }
      saveCart();
      renderCart();
      const prod = getProduct(productId);
      showToast(`Added ${prod ? prod.name : 'Item'} (${size})`);
    }

    function updateCartQty(index, delta) {
      if (!state.cart[index]) return;
      state.cart[index].qty += delta;
      if (state.cart[index].qty <= 0) {
        state.cart.splice(index, 1);
      }
      saveCart();
      renderCart();
    }

    function removeCartItem(index) {
      state.cart.splice(index, 1);
      saveCart();
      renderCart();
    }

    function buildWhatsAppOrderText() {
      const name = (document.getElementById('cartCustomerName').value || '').trim();
      const area = (document.getElementById('cartDeliveryArea').value || '').trim();
      const lines = [
        'Hello A.J PRODUCTS!',
        'I would like to order the following 100% natural homemade products:',
        ''
      ];
      state.cart.forEach((item, idx) => {
        const prod = getProduct(item.productId);
        if (!prod) return;
        const unitPrice = prod.prices && prod.prices[item.packSize];
        const priceNote = typeof unitPrice === 'number' ? ` (₹${unitPrice} x ${item.qty})` : '';
        lines.push(`${idx + 1}. ${prod.name} — ${item.packSize} × ${item.qty}${priceNote}`);
      });
      lines.push('');
      if (name) lines.push(`Customer Name: ${name}`);
      if (area) lines.push(`Delivery Area: ${area}`);
      lines.push('Please share the best direct price and bill discount confirmation. Thank you!');
      return lines.join('\n');
    }

    function renderCart() {
      const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
      document.getElementById('navCartCount').textContent = String(totalCount);

      const container = document.getElementById('cartItemsContainer');
      const summaryText = document.getElementById('cartItemSummaryText');
      const sendBtn = document.getElementById('sendCartWhatsAppBtn');

      summaryText.textContent = `${totalCount} ${totalCount === 1 ? 'pack' : 'packs'} selected`;
      sendBtn.disabled = state.cart.length === 0;

      if (state.cart.length === 0) {
        container.innerHTML = `
          <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4">
            <div class="w-16 h-16 rounded-2xl bg-creamWarm border border-copper/20 flex items-center justify-center text-copper mb-4">
              <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            </div>
            <p class="font-serif text-lg font-bold text-espresso">Your spice basket is empty</p>
            <p class="mt-1.5 text-xs sm:text-sm text-muted">Add your favorite homemade masalas and tea powder to send an instant WhatsApp order.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = state.cart.map((item, idx) => {
        const prod = getProduct(item.productId);
        if (!prod) return '';
        return `
          <div class="p-3.5 rounded-2xl bg-white border border-copper/20 shadow-sm flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${prod.accentHex};"></span>
                <p class="font-serif text-sm font-bold text-espresso truncate">${prod.name}</p>
              </div>
              <p class="text-xs text-muted mt-0.5">Pack: <strong class="text-espresso">${item.packSize}</strong></p>
              <p class="text-[11px] text-copper mt-0.5">${formatPrice(prod, item.packSize)}</p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <div class="inline-flex items-center rounded-lg border border-copper/25 bg-cream">
                <button type="button" data-cart-dec="${idx}" class="w-7 h-7 flex items-center justify-center text-espresso font-bold hover:bg-creamWarm rounded-l-lg" aria-label="Decrease quantity">−</button>
                <span class="w-7 text-center text-xs font-bold text-espresso">${item.qty}</span>
                <button type="button" data-cart-inc="${idx}" class="w-7 h-7 flex items-center justify-center text-espresso font-bold hover:bg-creamWarm rounded-r-lg" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" data-cart-remove="${idx}" class="p-1.5 text-muted hover:text-chilli" aria-label="Remove item">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function openCartDrawer() {
      document.getElementById('cartDrawerBackdrop').classList.remove('hidden');
      document.getElementById('cartDrawer').classList.remove('translate-x-full');
      document.body.style.overflow = 'hidden';
    }

    function closeCartDrawer() {
      document.getElementById('cartDrawerBackdrop').classList.add('hidden');
      document.getElementById('cartDrawer').classList.add('translate-x-full');
      document.body.style.overflow = '';
    }

    let toastTimer = null;
    function showToast(msg) {
      const toast = document.getElementById('toastNotification');
      document.getElementById('toastMessage').textContent = msg;
      toast.classList.remove('hidden');
      toast.classList.add('flex');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('flex');
      }, 3200);
    }

    /* =========================================================================
       6. WHOLESALE FORM & REVIEWS CAROUSEL & STORE HOURS
       ========================================================================= */
    function renderWholesaleChips() {
      const wrap = document.getElementById('wsProductChips');
      wrap.innerHTML = PRODUCTS.map((p, idx) => `
        <label class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-espresso border border-copper/30 text-xs text-cream/85 hover:border-turmeric transition-colors">
          <input type="checkbox" name="wsProducts" value="${p.name}" ${idx < 3 ? 'checked' : ''} class="accent-turmeric rounded" />
          <span>${p.name.replace(' (Haldi)', '').replace(' & Custom Bulk Packs', '')}</span>
        </label>
      `).join('');
    }

    function renderReviews() {
      const track = document.getElementById('reviewsTrack');
      const dots = document.getElementById('reviewsDots');
      const perPage = window.innerWidth < 768 ? 1 : 3;
      const totalPages = Math.ceil(VERIFIED_REVIEWS.length / perPage);
      if (state.reviewPage >= totalPages) state.reviewPage = 0;

      const start = state.reviewPage * perPage;
      const visible = VERIFIED_REVIEWS.slice(start, start + perPage);

      track.innerHTML = visible.map(r => `
        <article class="bg-white rounded-3xl p-6 sm:p-7 border border-copper/20 shadow-warm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <div class="flex items-center gap-0.5 text-turmeric" aria-label="5 stars">
                <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
              </div>
              <span class="px-2.5 py-0.5 rounded-full bg-creamWarm text-copper text-[11px] font-semibold">${r.tag}</span>
            </div>
            <h3 class="font-serif text-lg font-bold text-espresso">${r.highlight}</h3>
            <p class="mt-2.5 text-sm text-muted leading-relaxed">“${r.quote}”</p>
          </div>
          <div class="mt-5 pt-4 border-t border-copper/15 flex items-center justify-between text-xs">
            <span class="font-semibold text-espresso">${r.reviewer}</span>
            <span class="text-pudina font-semibold">Google 4.9★</span>
          </div>
        </article>
      `).join('');

      dots.innerHTML = Array.from({ length: totalPages }, (_, i) => `
        <button
          type="button"
          data-review-dot="${i}"
          class="h-2.5 rounded-full transition-all ${i === state.reviewPage ? 'w-8 bg-espresso' : 'w-2.5 bg-copper/35 hover:bg-copper'}"
          aria-label="Go to review page ${i + 1}">
        </button>
      `).join('');
    }

    function updateStoreHoursBadge() {
      const badge = document.getElementById('storeOpenBadge');
      try {
        // Compute current time in IST (UTC+5:30)
        const now = new Date();
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const ist = new Date(utc + 5.5 * 3600000);
        const day = ist.getDay(); // 0=Sun ... 6=Sat
        const mins = ist.getHours() * 60 + ist.getMinutes();
        const openMin = day === 6 ? 9 * 60 : 6 * 60;
        const closeMin = 20 * 60;
        const isOpen = mins >= openMin && mins < closeMin;

        if (isOpen) {
          badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pudina/15 text-pudina';
          badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-pudina animate-pulse"></span><span>Open Now · Closes 8:00 PM</span>';
        } else {
          const nextOpen = day === 5 && mins >= closeMin ? '9:00 AM Sat' : '6:00 AM';
          badge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-chilli/10 text-chilli';
          badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-chilli"></span><span>Closed · Opens ${nextOpen}</span>`;
        }
      } catch (e) {
        badge.textContent = 'Mon–Fri & Sun 6 AM–8 PM';
      }
    }

    /* =========================================================================
       7. PROCEDURAL CANVAS TEXTURE BUILDER FOR 3D PACKS & JARS
       ========================================================================= */
    function createLabelTexture(title, subtitle, accentHex, badgeText) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      // Warm cream label background
      ctx.fillStyle = '#FBF7F0';
      ctx.fillRect(0, 0, 512, 512);

      // Top & bottom rich spice accent bands
      ctx.fillStyle = accentHex || '#E6A817';
      ctx.fillRect(0, 0, 512, 86);
      ctx.fillRect(0, 444, 512, 68);

      // Copper border frame
      ctx.strokeStyle = '#B87333';
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 102, 472, 326);

      // Top badge
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((badgeText || '100% NATURAL').toUpperCase(), 256, 54);

      // Brand header
      ctx.fillStyle = '#B87333';
      ctx.font = 'bold 28px Georgia, serif';
      ctx.fillText('A.J PRODUCTS', 256, 162);

      ctx.fillStyle = '#6B584B';
      ctx.font = '600 17px sans-serif';
      ctx.fillText('CHIKKABALLAPUR · KARNATAKA', 256, 192);

      // Divider
      ctx.fillStyle = accentHex || '#C8321E';
      ctx.fillRect(140, 212, 232, 4);

      // Product Title (wrapped cleanly)
      ctx.fillStyle = '#140E0A';
      ctx.font = 'bold 36px Georgia, serif';
      const words = (title || 'Homemade Masala').split(' ');
      let line1 = '';
      let line2 = '';
      words.forEach(w => {
        if ((line1 + ' ' + w).trim().length <= 18) {
          line1 = (line1 + ' ' + w).trim();
        } else {
          line2 = (line2 + ' ' + w).trim();
        }
      });
      ctx.fillText(line1, 256, line2 ? 270 : 292);
      if (line2) ctx.fillText(line2, 256, 316);

      // Pack size / subtitle
      ctx.fillStyle = accentHex || '#2E7D32';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(subtitle || 'CHEMICAL-FREE · FRESH', 256, 378);

      // Footer text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 20px sans-serif';
      ctx.fillText('PURE HOMEMADE · NO ARTIFICIAL COLORS', 256, 486);

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    }

    /* =========================================================================
       8. HERO 3D THREE.JS SCENE (Glass Spice Jar + Craft Pouch + Spice Particles)
       ========================================================================= */
    const hero3D = {
      spinBoost: 0,
      isVisible: true,
      rafId: null
    };

    function initHero3D() {
      const canvas = document.getElementById('hero3dCanvas');
      const container = document.getElementById('hero3dContainer');
      const fallback = document.getElementById('heroFallbackVisual');

      if (typeof THREE === 'undefined') {
        fallback.classList.remove('hidden');
        return;
      }

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
      } catch (err) {
        fallback.classList.remove('hidden');
        return;
      }

      const isMobile = window.innerWidth < 768;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
      camera.position.set(0, 0.3, isMobile ? 9.5 : 8.2);

      // Warm Studio 3-Point Lighting
      const ambientLight = new THREE.AmbientLight(0xfff1dc, 0.72);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xffd28a, 1.35);
      keyLight.position.set(5, 7, 6);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0xe6a817, 1.4, 22);
      rimLight.position.set(-5, 3, -3);
      scene.add(rimLight);

      const chilliFill = new THREE.PointLight(0xc8321e, 0.9, 18);
      chilliFill.position.set(3, -4, 4);
      scene.add(chilliFill);

      // Main Hero Group (shifted right on desktop)
      const heroGroup = new THREE.Group();
      heroGroup.position.set(isMobile ? 0 : 2.35, isMobile ? -0.55 : -0.1, 0);
      scene.add(heroGroup);

      // --- Artisanal Glass Spice Jar ---
      const jarGroup = new THREE.Group();
      jarGroup.position.set(-0.78, 0.12, 0.35);
      jarGroup.rotation.z = -0.06;

      // Inner turmeric-gold spice fill
      const spiceFillGeo = new THREE.CylinderGeometry(0.92, 0.94, 2.05, 36);
      const spiceFillMat = new THREE.MeshStandardMaterial({
        color: 0xe6a817,
        roughness: 0.85,
        metalness: 0.05
      });
      const spiceFill = new THREE.Mesh(spiceFillGeo, spiceFillMat);
      spiceFill.position.y = -0.18;
      jarGroup.add(spiceFill);

      // Outer crystal glass body
      const glassGeo = new THREE.CylinderGeometry(1.04, 1.06, 2.45, 40);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xfff8ee,
        transparent: true,
        opacity: 0.28,
        roughness: 0.1,
        metalness: 0.05,
        reflectivity: 0.9,
        clearcoat: 1.0
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      jarGroup.add(glassMesh);

      // Wrap-around A.J PRODUCTS label (proportioned arc so typography stays crisp)
      const jarLabelTex = createLabelTexture('Pure Turmeric', '100% NATURAL · HALDI', '#E6A817', 'CHIKKABALLAPUR');
      const labelGeo = new THREE.CylinderGeometry(1.075, 1.08, 1.48, 40, 1, true, -Math.PI * 0.34, Math.PI * 0.68);
      const labelMat = new THREE.MeshStandardMaterial({
        map: jarLabelTex,
        roughness: 0.55,
        metalness: 0.08
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.y = -0.05;
      jarGroup.add(labelMesh);

      // Brushed Copper Lid + Collar
      const copperMat = new THREE.MeshStandardMaterial({
        color: 0xc98442,
        roughness: 0.28,
        metalness: 0.82
      });
      const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.92, 0.28, 32), copperMat);
      neckMesh.position.y = 1.32;
      jarGroup.add(neckMesh);

      const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.34, 36), copperMat);
      lidMesh.position.y = 1.54;
      jarGroup.add(lidMesh);

      heroGroup.add(jarGroup);

      // --- Artisanal Craft Stand-Up Spice Pouch ---
      const pouchGroup = new THREE.Group();
      pouchGroup.position.set(1.42, -0.2, -0.45);
      pouchGroup.rotation.y = -0.45;
      pouchGroup.rotation.z = 0.08;

      const pouchTex = createLabelTexture('Pudina Kabab Powder', 'BESTSELLER · 250g', '#2E7D32', '100% CHEMICAL-FREE');
      const pouchDarkMat = new THREE.MeshStandardMaterial({ color: 0x20150e, roughness: 0.65, metalness: 0.12 });
      const pouchFrontMat = new THREE.MeshStandardMaterial({ map: pouchTex, roughness: 0.5, metalness: 0.08 });
      const pouchBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 2.25, 0.52),
        [pouchDarkMat, pouchDarkMat, copperMat, pouchDarkMat, pouchFrontMat, pouchFrontMat]
      );
      pouchGroup.add(pouchBody);

      // Top heat-sealed fin
      const finMesh = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.24, 0.08), copperMat);
      finMesh.position.y = 1.22;
      pouchGroup.add(finMesh);

      heroGroup.add(pouchGroup);

      // --- Floating Mouse-Reactive 3D Spice Particles ---
      const particleCount = isMobile ? 130 : 280;
      const spiceColors = [
        new THREE.Color('#E6A817'), // Turmeric gold
        new THREE.Color('#C8321E'), // Kashmiri chilli crimson
        new THREE.Color('#2E7D32'), // Pudina mint green
        new THREE.Color('#D89B5B'), // Brushed copper / coriander
        new THREE.Color('#5D3A24')  // Tea leaf brown
      ];

      const particlesGroup = new THREE.Group();
      scene.add(particlesGroup);

      const particleGeos = [
        new THREE.DodecahedronGeometry(0.055, 0),
        new THREE.OctahedronGeometry(0.065, 0),
        new THREE.BoxGeometry(0.09, 0.025, 0.05) // Spice flakes / tea leaves
      ];

      const particleMeshes = [];
      for (let i = 0; i < particleCount; i++) {
        const geo = particleGeos[i % particleGeos.length];
        const col = spiceColors[i % spiceColors.length];
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.55,
          metalness: 0.15,
          emissive: col,
          emissiveIntensity: 0.14
        });
        const mesh = new THREE.Mesh(geo, mat);
        const radius = 2.1 + Math.random() * 5.2;
        const theta = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 6.4;
        mesh.position.set(
          (isMobile ? 0 : 1.6) + Math.cos(theta) * radius,
          y,
          (Math.random() - 0.5) * 5.0
        );
        const scale = 0.55 + Math.random() * 1.15;
        mesh.scale.setScalar(scale);
        mesh.userData = {
          baseY: y,
          speed: 0.35 + Math.random() * 0.75,
          phase: Math.random() * Math.PI * 2,
          rotSpeedX: (Math.random() - 0.5) * 0.02,
          rotSpeedY: (Math.random() - 0.5) * 0.02
        };
        particlesGroup.add(mesh);
        particleMeshes.push(mesh);
      }

      // Pointer & Scroll Interaction
      let targetMouseX = 0;
      let targetMouseY = 0;
      let currentMouseX = 0;
      let currentMouseY = 0;

      window.addEventListener('pointermove', e => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });

      // Pause rendering when hero is scrolled out of view
      if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver(entries => {
          hero3D.isVisible = entries[0].isIntersecting;
        }, { threshold: 0.02 });
        obs.observe(container);
      }

      // Responsive Resize
      window.addEventListener('resize', () => {
        if (!container.clientWidth || !container.clientHeight) return;
        const mobileNow = window.innerWidth < 768;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.position.z = mobileNow ? 9.5 : 8.2;
        camera.updateProjectionMatrix();
        heroGroup.position.x = mobileNow ? 0 : 2.35;
        heroGroup.position.y = mobileNow ? -0.55 : -0.1;
        renderer.setSize(container.clientWidth, container.clientHeight);
      });

      const clock = new THREE.Clock();
      function animate() {
        hero3D.rafId = requestAnimationFrame(animate);
        if (!hero3D.isVisible) return;

        const t = clock.getElapsedTime();
        const scrollRatio = Math.min(window.scrollY / 700, 1.5);

        currentMouseX += (targetMouseX - currentMouseX) * 0.05;
        currentMouseY += (targetMouseY - currentMouseY) * 0.05;

        if (hero3D.spinBoost > 0.001) {
          hero3D.spinBoost *= 0.94;
        }

        // Smooth rotation + scroll parallax
        jarGroup.rotation.y += 0.0065 + hero3D.spinBoost;
        jarGroup.position.y = 0.1 + Math.sin(t * 1.3) * 0.12 - scrollRatio * 0.45;

        pouchGroup.rotation.y = -0.45 + Math.sin(t * 0.9) * 0.25 + currentMouseX * 0.3;
        pouchGroup.position.y = -0.25 + Math.cos(t * 1.1) * 0.14 + scrollRatio * 0.35;

        heroGroup.rotation.y = currentMouseX * 0.28 + scrollRatio * 0.35;
        heroGroup.rotation.x = currentMouseY * 0.14;

        particlesGroup.rotation.y = t * 0.035 + currentMouseX * 0.16;
        particlesGroup.rotation.x = currentMouseY * 0.08 - scrollRatio * 0.12;

        for (let i = 0; i < particleMeshes.length; i++) {
          const p = particleMeshes[i];
          p.position.y = p.userData.baseY + Math.sin(t * p.userData.speed + p.userData.phase) * 0.22;
          p.rotation.x += p.userData.rotSpeedX;
          p.rotation.y += p.userData.rotSpeedY;
        }

        renderer.render(scene, camera);
      }
      animate();
    }

    /* =========================================================================
       9. 3D QUICK VIEW MODAL (Interactive Drag-to-Rotate Three.js Viewer)
       ========================================================================= */
    const qv3D = {
      initialized: false,
      renderer: null,
      scene: null,
      camera: null,
      productGroup: null,
      particles: null,
      rafId: null,
      isDragging: false,
      lastX: 0,
      lastY: 0,
      velX: 0.008,
      velY: 0
    };

    function initQuickView3D() {
      if (qv3D.initialized || typeof THREE === 'undefined') return;
      const canvas = document.getElementById('qv3dCanvas');
      const container = document.getElementById('qv3dContainer');
      if (!canvas || !container) return;

      try {
        qv3D.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch (e) {
        return;
      }

      qv3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      qv3D.scene = new THREE.Scene();
      qv3D.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      qv3D.camera.position.set(0, 0.2, 5.4);

      qv3D.scene.add(new THREE.AmbientLight(0xfff1dc, 0.85));
      const key = new THREE.DirectionalLight(0xffd79b, 1.3);
      key.position.set(4, 6, 5);
      qv3D.scene.add(key);
      const rim = new THREE.PointLight(0xe6a817, 1.0, 15);
      rim.position.set(-4, 2, -2);
      qv3D.scene.add(rim);

      qv3D.productGroup = new THREE.Group();
      qv3D.scene.add(qv3D.productGroup);

      // Drag-to-rotate pointer events
      container.addEventListener('pointerdown', e => {
        qv3D.isDragging = true;
        qv3D.lastX = e.clientX;
        qv3D.lastY = e.clientY;
      });
      window.addEventListener('pointermove', e => {
        if (!qv3D.isDragging || !qv3D.productGroup) return;
        const dx = e.clientX - qv3D.lastX;
        const dy = e.clientY - qv3D.lastY;
        qv3D.lastX = e.clientX;
        qv3D.lastY = e.clientY;
        qv3D.productGroup.rotation.y += dx * 0.012;
        qv3D.productGroup.rotation.x = Math.max(-0.6, Math.min(0.6, qv3D.productGroup.rotation.x + dy * 0.008));
        qv3D.velX = dx * 0.002;
      });
      window.addEventListener('pointerup', () => {
        qv3D.isDragging = false;
      });

      qv3D.initialized = true;
    }

    function buildQuickViewMesh(product, packSize, mode) {
      initQuickView3D();
      if (!qv3D.initialized) return;

      const container = document.getElementById('qv3dContainer');
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 340;
      qv3D.camera.aspect = w / h;
      qv3D.camera.updateProjectionMatrix();
      qv3D.renderer.setSize(w, h);

      // Clear previous meshes
      while (qv3D.productGroup.children.length > 0) {
        qv3D.productGroup.remove(qv3D.productGroup.children[0]);
      }

      const labelTex = createLabelTexture(product.name, `PACK: ${packSize}`, product.accentHex, product.badge);
      const copperMat = new THREE.MeshStandardMaterial({ color: 0xc98442, roughness: 0.28, metalness: 0.82 });

      if (mode === 'jar') {
        const fill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 0.96, 2.1, 36),
          new THREE.MeshStandardMaterial({ color: product.accentHex, roughness: 0.85 })
        );
        fill.position.y = -0.16;
        qv3D.productGroup.add(fill);

        const glass = new THREE.Mesh(
          new THREE.CylinderGeometry(1.06, 1.08, 2.45, 40),
          new THREE.MeshPhysicalMaterial({ color: 0xfff8ee, transparent: true, opacity: 0.28, roughness: 0.1, clearcoat: 1 })
        );
        qv3D.productGroup.add(glass);

        const label = new THREE.Mesh(
          new THREE.CylinderGeometry(1.09, 1.095, 1.52, 40, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
          new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.5 })
        );
        label.position.y = -0.04;
        qv3D.productGroup.add(label);

        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.94, 0.36, 36), copperMat);
        lid.position.y = 1.42;
        qv3D.productGroup.add(lid);
      } else {
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d130d, roughness: 0.65, metalness: 0.1 });
        const frontMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.45, metalness: 0.08 });
        const pouch = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 2.55, 0.58),
          [darkMat, darkMat, copperMat, darkMat, frontMat, frontMat]
        );
        qv3D.productGroup.add(pouch);

        const fin = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.25, 0.08), copperMat);
        fin.position.y = 1.38;
        qv3D.productGroup.add(fin);
      }

      // Ambient spice accent particles
      const ringGroup = new THREE.Group();
      const accentColor = new THREE.Color(product.accentHex);
      const secColor = new THREE.Color(product.secondaryHex);
      for (let i = 0; i < 28; i++) {
        const mesh = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.055, 0),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? accentColor : secColor, roughness: 0.5 })
        );
        const a = (i / 28) * Math.PI * 2;
        const r = 1.65 + (i % 3) * 0.3;
        mesh.position.set(Math.cos(a) * r, ((i % 7) - 3) * 0.35, Math.sin(a) * r);
        ringGroup.add(mesh);
      }
      qv3D.productGroup.add(ringGroup);
      qv3D.productGroup.rotation.set(0.08, -0.3, 0);

      if (qv3D.rafId) cancelAnimationFrame(qv3D.rafId);
      function loop() {
        qv3D.rafId = requestAnimationFrame(loop);
        if (!qv3D.isDragging) {
          qv3D.productGroup.rotation.y += Math.max(0.006, Math.abs(qv3D.velX)) * (qv3D.velX < 0 ? -1 : 1);
          qv3D.velX *= 0.96;
          if (Math.abs(qv3D.velX) < 0.006) qv3D.velX = 0.006;
        }
        qv3D.renderer.render(qv3D.scene, qv3D.camera);
      }
      loop();
    }

    function openQuickView(productId) {
      const product = getProduct(productId);
      if (!product) return;
      state.quickViewProductId = productId;
      const selectedSize = state.selectedSizes[productId] || '250g';

      const modal = document.getElementById('quickViewModal');
      const badgeEl = document.getElementById('qvBadge');
      badgeEl.textContent = product.badge;
      badgeEl.style.backgroundColor = product.accentHex;
      badgeEl.style.color = '#FFFFFF';

      document.getElementById('qvCategory').textContent = product.category;
      document.getElementById('qvTitle').textContent = product.name;
      document.getElementById('qvDesc').textContent = product.description;
      document.getElementById('qvPrice').textContent = formatPrice(product, selectedSize);
      document.getElementById('qvIngredients').textContent = product.ingredients;
      document.getElementById('qvUsage').textContent = product.usageNotes;

      const waMsg = encodeURIComponent(`Hello A.J PRODUCTS! Please share the best price for ${product.name} (${selectedSize}).`);
      document.getElementById('qvWhatsAppBtn').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`;

      document.getElementById('qvPackSizes').innerHTML = PACK_SIZES.map(size => {
        const active = size === selectedSize;
        return `
          <button
            type="button"
            data-qv-size="${size}"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              active
                ? 'bg-espresso text-turmeric border-espresso'
                : 'bg-white text-ink border-copper/25 hover:border-espresso'
            }">
            ${size}
          </button>
        `;
      }).join('');

      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(() => {
        buildQuickViewMesh(product, selectedSize, state.quickViewMode);
      });
    }

    function closeQuickView() {
      const modal = document.getElementById('quickViewModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.style.overflow = '';
      if (qv3D.rafId) {
        cancelAnimationFrame(qv3D.rafId);
        qv3D.rafId = null;
      }
    }

    /* =========================================================================
       10. EVENT BINDINGS & INITIALIZATION
       ========================================================================= */
    document.addEventListener('DOMContentLoaded', () => {
      document.getElementById('footerYear').textContent = String(new Date().getFullYear());

      renderCategoryTabs();
      renderProducts();
      renderCart();
      renderWholesaleChips();
      renderReviews();
      updateStoreHoursBadge();
      initHero3D();

      // Mobile menu toggle
      const mobileMenuBtn = document.getElementById('mobileMenuBtn');
      const mobileMenu = document.getElementById('mobileMenu');
      const menuOpen = document.getElementById('menuIconOpen');
      const menuClose = document.getElementById('menuIconClose');

      mobileMenuBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        menuOpen.classList.toggle('hidden', !isHidden);
        menuClose.classList.toggle('hidden', isHidden);
      });
      document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          menuOpen.classList.remove('hidden');
          menuClose.classList.add('hidden');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });

      // Hero Spin Button
      document.getElementById('heroBoostSpinBtn').addEventListener('click', () => {
        hero3D.spinBoost = 0.14;
      });

      // Category tabs delegation
      document.getElementById('categoryTabs').addEventListener('click', e => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        state.activeCategory = btn.getAttribute('data-category');
        renderCategoryTabs();
        renderProducts();
      });

      // Live search
      const searchInput = document.getElementById('productSearchInput');
      const clearSearchBtn = document.getElementById('clearSearchBtn');
      searchInput.addEventListener('input', e => {
        state.searchQuery = e.target.value;
        clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
        renderProducts();
      });
      clearSearchBtn.addEventListener('click', () => {
        state.searchQuery = '';
        searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        renderProducts();
      });
      document.getElementById('resetFiltersBtn').addEventListener('click', () => {
        state.activeCategory = 'All';
        state.searchQuery = '';
        searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        renderCategoryTabs();
        renderProducts();
      });

      // Product grid delegation (Pack size, Add to Cart, 3D Quick View)
      document.getElementById('productGrid').addEventListener('click', e => {
        const sizeBtn = e.target.closest('[data-select-size]');
        if (sizeBtn) {
          const pid = sizeBtn.getAttribute('data-select-size');
          const size = sizeBtn.getAttribute('data-size');
          state.selectedSizes[pid] = size;
          renderProducts();
          return;
        }
        const addBtn = e.target.closest('[data-add-cart]');
        if (addBtn) {
          const pid = addBtn.getAttribute('data-add-cart');
          addToCart(pid, state.selectedSizes[pid]);
          return;
        }
        const qvTrigger = e.target.closest('[data-quick-view]');
        if (qvTrigger) {
          openQuickView(qvTrigger.getAttribute('data-quick-view'));
        }
      });

      // Quick View Modal interactions
      document.getElementById('closeQuickViewBtn').addEventListener('click', closeQuickView);
      document.getElementById('quickViewModal').addEventListener('click', e => {
        if (e.target.id === 'quickViewModal') closeQuickView();
      });
      document.getElementById('qvPackSizes').addEventListener('click', e => {
        const btn = e.target.closest('[data-qv-size]');
        if (!btn || !state.quickViewProductId) return;
        const size = btn.getAttribute('data-qv-size');
        state.selectedSizes[state.quickViewProductId] = size;
        renderProducts();
        openQuickView(state.quickViewProductId);
      });
      document.getElementById('qvAddToCartBtn').addEventListener('click', () => {
        if (!state.quickViewProductId) return;
        addToCart(state.quickViewProductId, state.selectedSizes[state.quickViewProductId]);
      });

      const qvModePouchBtn = document.getElementById('qvModePouchBtn');
      const qvModeJarBtn = document.getElementById('qvModeJarBtn');
      function updateQvModeButtons() {
        const isPouch = state.quickViewMode === 'pouch';
        qvModePouchBtn.className = isPouch
          ? 'px-3 py-1 rounded-lg bg-turmeric text-espresso font-bold transition-colors'
          : 'px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-cream font-medium transition-colors';
        qvModeJarBtn.className = !isPouch
          ? 'px-3 py-1 rounded-lg bg-turmeric text-espresso font-bold transition-colors'
          : 'px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-cream font-medium transition-colors';
      }
      qvModePouchBtn.addEventListener('click', () => {
        state.quickViewMode = 'pouch';
        updateQvModeButtons();
        const prod = getProduct(state.quickViewProductId);
        if (prod) buildQuickViewMesh(prod, state.selectedSizes[prod.id], 'pouch');
      });
      qvModeJarBtn.addEventListener('click', () => {
        state.quickViewMode = 'jar';
        updateQvModeButtons();
        const prod = getProduct(state.quickViewProductId);
        if (prod) buildQuickViewMesh(prod, state.selectedSizes[prod.id], 'jar');
      });

      // Cart Drawer interactions
      document.getElementById('openCartBtn').addEventListener('click', openCartDrawer);
      document.getElementById('closeCartBtn').addEventListener('click', closeCartDrawer);
      document.getElementById('cartDrawerBackdrop').addEventListener('click', closeCartDrawer);
      document.getElementById('toastViewCartBtn').addEventListener('click', openCartDrawer);

      document.getElementById('cartItemsContainer').addEventListener('click', e => {
        const dec = e.target.closest('[data-cart-dec]');
        if (dec) return updateCartQty(Number(dec.getAttribute('data-cart-dec')), -1);
        const inc = e.target.closest('[data-cart-inc]');
        if (inc) return updateCartQty(Number(inc.getAttribute('data-cart-inc')), 1);
        const rem = e.target.closest('[data-cart-remove]');
        if (rem) return removeCartItem(Number(rem.getAttribute('data-cart-remove')));
      });

      document.getElementById('clearCartBtn').addEventListener('click', () => {
        state.cart = [];
        saveCart();
        renderCart();
      });

      document.getElementById('sendCartWhatsAppBtn').addEventListener('click', () => {
        if (state.cart.length === 0) return;
        const msg = buildWhatsAppOrderText();
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      });

      document.getElementById('copyCartOrderBtn').addEventListener('click', () => {
        if (state.cart.length === 0) return;
        const text = buildWhatsAppOrderText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast('Order list copied!')).catch(() => fallbackCopy(text));
        } else {
          fallbackCopy(text);
        }
      });

      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); showToast('Order list copied!'); } catch (e) {}
        document.body.removeChild(ta);
      }

      // Wholesale Form submission
      document.getElementById('wholesaleForm').addEventListener('submit', e => {
        e.preventDefault();
        const biz = document.getElementById('wsBusinessName').value.trim();
        const contact = document.getElementById('wsContactName').value.trim();
        const phone = document.getElementById('wsPhone').value.trim();
        const city = document.getElementById('wsCity').value.trim();
        const bizType = document.getElementById('wsBusinessType').value;
        const volume = document.getElementById('wsVolume').value;
        const notes = document.getElementById('wsNotes').value.trim();
        const selectedProducts = Array.from(document.querySelectorAll('input[name="wsProducts"]:checked')).map(el => el.value);

        const lines = [
          'Hello Athavulla / A.J PRODUCTS,',
          'I would like to request your *Wholesale / Bulk Rate Card*:',
          '',
          `• Business: ${biz}`,
          `• Contact Person: ${contact}`,
          `• Phone: ${phone}`,
          `• City / Area: ${city}`,
          `• Type: ${bizType}`,
          `• Est. Monthly Volume: ${volume}`,
          `• Products: ${selectedProducts.length ? selectedProducts.join(', ') : 'Full Masala & Tea Range'}`
        ];
        if (notes) lines.push(`• Notes: ${notes}`);
        lines.push('', 'Please share wholesale rates and GST supply details.');

        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
        const fb = document.getElementById('wholesaleFeedback');
        const link = document.getElementById('wholesaleFallbackLink');
        link.href = url;
        fb.classList.remove('hidden');
        window.open(url, '_blank', 'noopener,noreferrer');
      });

      // Reviews Carousel controls
      document.getElementById('reviewPrevBtn').addEventListener('click', () => {
        const perPage = window.innerWidth < 768 ? 1 : 3;
        const totalPages = Math.ceil(VERIFIED_REVIEWS.length / perPage);
        state.reviewPage = (state.reviewPage - 1 + totalPages) % totalPages;
        renderReviews();
      });
      document.getElementById('reviewNextBtn').addEventListener('click', () => {
        const perPage = window.innerWidth < 768 ? 1 : 3;
        const totalPages = Math.ceil(VERIFIED_REVIEWS.length / perPage);
        state.reviewPage = (state.reviewPage + 1) % totalPages;
        renderReviews();
      });
      document.getElementById('reviewsDots').addEventListener('click', e => {
        const dot = e.target.closest('[data-review-dot]');
        if (!dot) return;
        state.reviewPage = Number(dot.getAttribute('data-review-dot'));
        renderReviews();
      });
      window.addEventListener('resize', renderReviews);

      // Escape key closes modals/drawer
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
          closeQuickView();
          closeCartDrawer();
        }
      });
    });
