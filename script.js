document.addEventListener('DOMContentLoaded', () => {
  // Smooth scroll to top for logo and back-to-top links
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // Collection category filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productGrid = document.getElementById('productGrid');
  let activeFilter = 'all';

  function applyFilter() {
    if (!productGrid) return;
    const cards = productGrid.querySelectorAll('.product-card');
    cards.forEach((card) => {
      const matches = activeFilter === 'all' || card.dataset.category === activeFilter;
      card.hidden = !matches;
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      applyFilter();
    });
  });

  // Render products fetched from Vercel Postgres/Supabase database
  function renderProducts(products) {
    if (!productGrid || !Array.isArray(products) || products.length === 0) return;

    productGrid.innerHTML = products
      .map((item) => {
        const formattedPrice = `NPR ${Number(item.price_npr).toLocaleString('en-US')}`;
        const swatchesHtml = (item.swatches || [])
          .map(
            (s) =>
              `<span class="swatch" style="background:${s.color};" title="${s.label}"></span>`
          )
          .join('');

        const imageUrl =
          item.image_url ||
          `https://placehold.co/600x750/ebe6de/24211e.png?text=${encodeURIComponent(item.name)}`;

        return `
          <article class="product-card" data-category="${item.category}">
            <div class="product-art" style="background-color: ${item.bg_color};">
              <img src="${imageUrl}" alt="${item.name}" loading="lazy" />
              <span class="badge">${item.badge}</span>
            </div>
            <div class="product-info">
              <div class="product-meta">
                <h3>${item.name}</h3>
                <span class="price-tag">${formattedPrice}</span>
              </div>
              <p class="product-desc">${item.description}</p>
              <div class="swatches" aria-label="Available colors">
                ${swatchesHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    applyFilter();
  }

  async function loadProductsFromDatabase() {
    try {
      const response = await fetch('/api/products');
      if (!response.ok) return;
      const data = await response.json();
      if (data && Array.isArray(data.products)) {
        renderProducts(data.products);
      }
    } catch (err) {
      // Keep initial static fallback cards if offline or local file preview
      console.warn('Using static fallback catalog:', err);
    }
  }

  loadProductsFromDatabase();

  // Static lookbook notification preview (no backend / no transactions)
  const notifyForm = document.getElementById('notifyForm');
  const emailInput = document.getElementById('emailInput');
  const formFeedback = document.getElementById('formFeedback');

  if (notifyForm && emailInput && formFeedback) {
    notifyForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = emailInput.value.trim();
      if (!email) return;

      formFeedback.textContent = `Thanks! "${email}" has been noted for our next seasonal lookbook preview.`;
      notifyForm.reset();
    });
  }
});
