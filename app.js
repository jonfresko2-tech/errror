const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const loadJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; }
};

const saveJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const getCart = () => loadJson('fresko-cart', []);
const getFavorites = () => loadJson('fresko-favorites', []);
const getCompare = () => loadJson('fresko-compare', []);
const getAdminSession = () => localStorage.getItem('fresko-admin-logged') === 'true';

const updateBadges = () => {
  qs('#cart-count').textContent = getCart().length;
  qs('#favorites-count').textContent = getFavorites().length;
};

const getProductById = (id) => FRESKO_PRODUCTS.find((item) => item.id === Number(id));
const getQuery = () => new URLSearchParams(window.location.search);

const createProductCard = (product) => {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.innerHTML = `
    <a class="product-card-link" href="product.html?id=${product.id}">
      <img src="${product.images[0]}" alt="${product.title}" loading="lazy" />
    </a>
    <div class="product-card-body">
      <div class="product-card-meta"><span>${product.gender}</span><span>${product.categoryTitle}</span></div>
      <h3><a href="product.html?id=${product.id}">${product.title}</a></h3>
      <div class="price">${product.price.toLocaleString('ru-RU')} ₽</div>
      <div class="swatches">${product.colors.map((color) => `<span class="swatch" style="background:${color==='white'?'#f4f4f4':color}"></span>`).join('')}</div>
    </div>
  `;
  return card;
};

const renderHeaderSearch = () => {
  const searchInput = qs('#site-search');
  const dropdown = qs('#search-results');
  if (!searchInput || !dropdown) return;
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    while (dropdown.firstChild) dropdown.removeChild(dropdown.firstChild);
    if (!query) { dropdown.classList.remove('open'); return; }
    const matches = FRESKO_PRODUCTS.filter((item) => item.title.toLowerCase().includes(query)).slice(0, 6);
    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'search-item';
      empty.textContent = 'Ничего не найдено';
      dropdown.appendChild(empty);
      dropdown.classList.add('open');
      return;
    }
    matches.forEach((item) => {
      const link = document.createElement('a');
      link.className = 'search-item';
      link.href = `product.html?id=${item.id}`;
      link.textContent = item.title;
      dropdown.appendChild(link);
    });
    dropdown.classList.add('open');
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.search-wrap')) dropdown.classList.remove('open');
  });
};

const formatPrice = (value) => `${value.toLocaleString('ru-RU')} ₽`;

const renderCatalog = () => {
  const categorySelect = qs('#filter-category');
  const genderInputs = qsa('input[name="gender"]');
  const sizeInputs = qsa('input[name="size"]');
  const colorInputs = qsa('input[name="color"]');
  const seasonInputs = qsa('input[name="season"]');
  const priceMin = qs('#price-min');
  const priceMax = qs('#price-max');
  const sortSelect = qs('#sort-by');
  const productGrid = qs('#catalog-grid');
  const pageLinks = qs('#pagination');
  const compareButton = qs('#compare-action');

  const params = getQuery();
  categorySelect.value = params.get('category') || '';
  genderInputs.forEach((input) => { input.checked = params.getAll('gender').includes(input.value); });
  sizeInputs.forEach((input) => { input.checked = params.getAll('size').includes(input.value); });
  colorInputs.forEach((input) => { input.checked = params.getAll('color').includes(input.value); });
  seasonInputs.forEach((input) => { input.checked = params.getAll('season').includes(input.value); });
  priceMin.value = params.get('priceMin') || '1500';
  priceMax.value = params.get('priceMax') || '8000';
  sortSelect.value = params.get('sort') || 'new';

  const applyFilter = () => {
    const selectedCategory = categorySelect.value;
    const selectedGenders = genderInputs.filter((input) => input.checked).map((input) => input.value);
    const selectedSizes = sizeInputs.filter((input) => input.checked).map((input) => input.value);
    const selectedColors = colorInputs.filter((input) => input.checked).map((input) => input.value);
    const selectedSeasons = seasonInputs.filter((input) => input.checked).map((input) => input.value);
    const min = Number(priceMin.value) || 1500;
    const max = Number(priceMax.value) || 8000;
    const sort = sortSelect.value;
    const filtered = FRESKO_PRODUCTS.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory) return false;
      if (selectedGenders.length && !selectedGenders.includes(item.gender)) return false;
      if (selectedSizes.length && !item.sizes.some((size) => selectedSizes.includes(size))) return false;
      if (selectedColors.length && !selectedColors.includes(item.colorLabel)) return false;
      if (selectedSeasons.length && !selectedSeasons.includes(item.season)) return false;
      if (item.price < min || item.price > max) return false;
      return true;
    });
    const sorted = filtered.slice().sort((a,b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return b.id - a.id;
    });
    renderProducts(sorted, 1);
  };

  const renderProducts = (items, page) => {
    const perPage = 20;
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const currentPage = Math.min(page, totalPages);
    productGrid.innerHTML = '';
    const slice = items.slice((currentPage - 1) * perPage, currentPage * perPage);
    slice.forEach((item) => productGrid.appendChild(createProductCard(item)));
    pageLinks.innerHTML = '';
    for (let index = 1; index <= totalPages; index += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `page-link ${index === currentPage ? 'active' : ''}`;
      button.textContent = index;
      button.addEventListener('click', () => renderProducts(items, index));
      pageLinks.appendChild(button);
    }
  };

  const updateUrl = () => {
    const params = new URLSearchParams();
    if (categorySelect.value) params.set('category', categorySelect.value);
    genderInputs.filter((input) => input.checked).forEach((input) => params.append('gender', input.value));
    sizeInputs.filter((input) => input.checked).forEach((input) => params.append('size', input.value));
    colorInputs.filter((input) => input.checked).forEach((input) => params.append('color', input.value));
    seasonInputs.filter((input) => input.checked).forEach((input) => params.append('season', input.value));
    params.set('priceMin', priceMin.value);
    params.set('priceMax', priceMax.value);
    params.set('sort', sortSelect.value);
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
  };

  const inputs = [categorySelect, ...genderInputs, ...sizeInputs, ...colorInputs, ...seasonInputs, priceMin, priceMax, sortSelect];
  inputs.forEach((item) => item.addEventListener('change', () => { updateUrl(); applyFilter(); }));
  applyFilter();
  if (compareButton) {
    compareButton.addEventListener('click', () => window.location.href = 'catalog.html');
  }
};

const renderProductPage = () => {
  const id = getQuery().get('id');
  const product = getProductById(id);
  if (!product) {
    qs('#product-root').innerHTML = '<p>Товар не найден.</p>';
    return;
  }
  qs('#product-name').textContent = product.title;
  qs('#product-category').textContent = product.categoryTitle;
  qs('#product-price').textContent = formatPrice(product.price);
  qs('#product-old-price').textContent = product.oldPrice ? formatPrice(product.oldPrice) : '';
  qs('#product-description').textContent = product.description;
  qs('#product-material').textContent = product.material;
  qs('#product-composition').textContent = product.composition;
  qs('#product-season').textContent = product.season;
  qs('#product-country').textContent = product.country;
  qs('#product-rating').textContent = `${product.rating} ★ (${product.reviews})`;
  const mainImage = qs('#main-gallery-image');
  mainImage.src = product.images[0];
  mainImage.alt = product.title;
  const thumbs = qs('#gallery-thumbs');
  thumbs.innerHTML = '';
  product.images.forEach((src) => {
    const button = document.createElement('button');
    const img = document.createElement('img');
    img.src = src;
    img.alt = product.title;
    button.appendChild(img);
    button.addEventListener('click', () => { mainImage.src = src; });
    thumbs.appendChild(button);
  });
  const sizeGrid = qs('#size-options');
  sizeGrid.innerHTML = '';
  product.sizes.forEach((size) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = size;
    btn.addEventListener('click', () => {
      qsa('#size-options button').forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      qs('#selected-size').textContent = size;
    });
    sizeGrid.appendChild(btn);
  });
  const colorGrid = qs('#color-options');
  colorGrid.innerHTML = '';
  product.colors.forEach((color) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-swatch active';
    btn.dataset.color = color;
    btn.addEventListener('click', () => {
      qsa('#color-options button').forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      qs('#selected-color').textContent = color;
    });
    colorGrid.appendChild(btn);
  });
  qs('#selected-size').textContent = product.sizes[0] || '-';
  qs('#selected-color').textContent = product.colors[0] || '-';
  qs('#add-to-cart').addEventListener('click', () => {
    const size = qs('#selected-size').textContent;
    const color = qs('#selected-color').textContent;
    const cart = getCart();
    cart.push({ id: product.id, qty: 1, size, color });
    saveJson('fresko-cart', cart);
    updateBadges();
    alert('Товар добавлен в корзину');
  });
  qs('#buy-now').addEventListener('click', () => {
    qs('#add-to-cart').click();
    window.location.href = 'cart.html';
  });

  const recommended = FRESKO_PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const recommendElement = qs('#recommend-grid');
  if (recommendElement) {
    recommendElement.innerHTML = '';
    recommended.forEach((item) => recommendElement.appendChild(createProductCard(item)));
  }
};

const renderCartPage = () => {
  const cart = getCart();
  const cartList = qs('#cart-list');
  const summaryTotal = qs('#order-total');
  const promoInput = qs('#promo-code');
  const promoBtn = qs('#apply-promo');
  const checkoutBtn = qs('#checkout-go');

  const update = () => {
    cartList.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
      const product = getProductById(item.id);
      if (!product) return;
      const lineTotal = product.price * item.qty;
      total += lineTotal;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>
          <div class="cart-item">
            <div class="cart-thumbnail"><img src="${product.images[0]}" alt="${product.title}"></div>
            <div>
              <strong>${product.title}</strong>
              <div class="badge-pill">Размер: ${item.size}</div>
              <div class="badge-pill">Цвет: ${item.color}</div>
            </div>
          </div>
        </td>
        <td>${formatPrice(product.price)}</td>
        <td>
          <div class="quantity-control">
            <button type="button" data-action="decrease" data-index="${index}">-</button>
            <span>${item.qty}</span>
            <button type="button" data-action="increase" data-index="${index}">+</button>
          </div>
        </td>
        <td>${formatPrice(lineTotal)}</td>
        <td><button type="button" data-action="remove" data-index="${index}">Удалить</button></td>
      `;
      cartList.appendChild(row);
    });
    summaryTotal.dataset.value = total;
    summaryTotal.textContent = formatPrice(total);
    saveJson('fresko-cart', cart);
    updateBadges();
  };

  cartList.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const action = button.dataset.action;
    const index = Number(button.dataset.index);
    if (action === 'increase') {
      cart[index].qty += 1;
    }
    if (action === 'decrease' && cart[index].qty > 1) {
      cart[index].qty -= 1;
    }
    if (action === 'remove') {
      cart.splice(index, 1);
    }
    update();
  });

  promoBtn?.addEventListener('click', () => {
    const code = promoInput.value.trim().toLowerCase();
    if (code === 'fresko10') {
      const current = Number(summaryTotal.dataset.value || 0);
      const discount = Math.round(current * 0.1);
      summaryTotal.textContent = formatPrice(current - discount);
      alert('Промокод применён! Скидка 10%');
    } else {
      alert('Промокод не найден');
    }
  });

  checkoutBtn?.addEventListener('click', () => {
    window.location.href = 'checkout.html';
  });
  update();
};

const renderCheckoutPage = () => {
  const form = qs('#checkout-form');
  const message = qs('#checkout-message');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = {
      name: qs('#checkout-name').value,
      phone: qs('#checkout-phone').value,
      email: qs('#checkout-email').value,
      address: qs('#checkout-address').value,
      delivery: qs('input[name="delivery"]:checked')?.value,
      payment: qs('input[name="payment"]:checked')?.value,
      created: new Date().toISOString(),
      status: 'new',
      items: getCart()
    };
    const orders = loadJson('fresko-orders', []);
    orders.push(data);
    saveJson('fresko-orders', orders);
    saveJson('fresko-cart', []);
    updateBadges();
    window.location.href = 'thanks.html';
  });
};

const renderAccountPage = () => {
  const orders = loadJson('fresko-orders', []);
  const orderList = qs('#orders-list');
  const favoriteList = qs('#favorites-list');
  const favs = getFavorites();
  if (orderList) {
    orderList.innerHTML = orders.length ? orders.map((order, index) => `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <strong>Заказ #${index + 1}</strong>
          <span class="status-pill ${order.status}">${order.status === 'new' ? 'Новый' : order.status === 'processing' ? 'В обработке' : order.status === 'sent' ? 'Отправлен' : 'Выполнен'}</span>
        </div>
        <p>${order.name}, ${order.phone}, ${order.address}</p>
        <p>Способ доставки: ${order.delivery}, оплата: ${order.payment}</p>
        <p>Товаров: ${order.items.length}</p>
      </div>
    `).join('') : '<p>Пока нет заказов.</p>';
  }
  if (favoriteList) {
    favoriteList.innerHTML = favs.length ? favs.map((id) => {
      const item = getProductById(id);
      return item ? `
        <div class="favorite-card">
          <strong>${item.title}</strong>
          <p>${item.categoryTitle} — ${formatPrice(item.price)}</p>
          <a href="product.html?id=${item.id}">Перейти к товару</a>
        </div>
      ` : '';
    }).join('') : '<p>Избранное пусто.</p>';
  }
};

const renderBlogPage = () => {
  const list = qs('#blog-list');
  if (!list) return;
  const articles = [
    { title: 'Как выбрать идеальную худи для города', excerpt: 'Советы по материалам, посадке и сочетанию с базовым гардеробом.', link: 'article.html' },
    { title: 'Тренды streetwear сезона', excerpt: 'Удобный стиль, яркие акценты и идеи для повседневных образов.', link: 'article.html' },
    { title: 'Уход за одеждой Fresko', excerpt: 'Правильная стирка и хранение, чтобы вещи служили дольше.', link: 'article.html' }
  ];
  list.innerHTML = articles.map((item, index) => `
    <article class="blog-card">
      <img src="https://source.unsplash.com/900x520/?fashion,streetwear,model&sig=${index}" alt="${item.title}">
      <div class="blog-card-body">
        <h3>${item.title}</h3>
        <p>${item.excerpt}</p>
        <a class="btn btn-secondary" href="${item.link}">Читать</a>
      </div>
    </article>
  `).join('');
};

const renderArticlePage = () => {
  const title = qs('#article-title');
  if (!title) return;
  title.textContent = 'Удобный гардероб: как собрать стильный образ на каждый день';
  qs('#article-content').innerHTML = `
    <p>FRESKO — это одежда для тех, кто ценит свободу движения и выразительный стиль. В этой статье мы рассказываем, как собрать гардероб, который выглядит свежо и легко носится в городе.</p>
    <h3>1. Базовые вещи — основа</h3>
    <p>Начните с качественных базовых футболок, худи и джинсов. Для FRESKO важны мягкие ткани и удобная посадка.</p>
    <h3>2. Слои — ключ к универсальности</h3>
    <p>Комбинируйте куртку, свитшот и футболку одного стиля. Лучше выбирать спокойные оттенки и добавлять один яркий акцент.</p>
    <h3>3. Детали делают образ</h3>
    <p>Аксессуары, такие как сумка, кепка или ремень, добавляют характер и завершают образ.</p>
  `;
};

const renderContactsPage = () => {
  const contactCard = qs('#contact-info');
  if (!contactCard) return;
  contactCard.innerHTML = `
    <p>Городской шоурум FRESKO</p>
    <p>Адрес: Москва, ул. Новая, 12</p>
    <p>Телефон: +7 900 123-45-67</p>
    <p>Email: hello@fresko.ru</p>
  `;
};

const renderFavoritesPage = () => {
  const favoriteList = qs('#favorites-list');
  if (!favoriteList) return;
  const favs = getFavorites();
  favoriteList.innerHTML = favs.length ? favs.map((id) => {
    const item = getProductById(id);
    return item ? `
      <article class="favorite-card">
        <strong>${item.title}</strong>
        <p>${item.categoryTitle} — ${formatPrice(item.price)}</p>
        <a href="product.html?id=${item.id}" class="btn btn-secondary">Перейти к товару</a>
      </article>
    ` : '';
  }).join('') : '<p>Избранное пусто.</p>';
};

const renderAdminPage = () => {
  const loginSection = qs('#admin-login');
  const panelSection = qs('#admin-panel');
  const loginBtn = qs('#admin-login-btn');
  const logoutBtn = qs('#admin-logout');
  const productTable = qs('#admin-product-table');
  const orderTable = qs('#admin-order-table');
  const addProductBtn = qs('#admin-add-product');

  const showPanel = () => {
    loginSection.style.display = 'none';
    panelSection.style.display = 'block';
    renderAdminData();
  };
  const showLogin = () => {
    loginSection.style.display = 'grid';
    panelSection.style.display = 'none';
  };

  const renderAdminData = () => {
    const orders = loadJson('fresko-orders', []);
    const products = FRESKO_PRODUCTS;
    productTable.innerHTML = products.map((item) => `
      <tr>
        <td>${item.id}</td>
        <td>${item.title}</td>
        <td>${item.categoryTitle}</td>
        <td>${item.price.toLocaleString('ru-RU')}</td>
        <td>${item.colorLabel}</td>
      </tr>
    `).join('');
    orderTable.innerHTML = orders.map((order, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${order.name}</td>
        <td>${order.delivery}</td>
        <td>${order.payment}</td>
        <td>${order.status}</td>
      </tr>
    `).join('') || '<tr><td colspan="5">Заказов пока нет</td></tr>';
  };

  loginBtn?.addEventListener('click', () => {
    const login = qs('#admin-username').value;
    const pass = qs('#admin-password').value;
    if (login === FRESKO_ADMIN.user && pass === FRESKO_ADMIN.pass) {
      localStorage.setItem('fresko-admin-logged', 'true');
      showPanel();
    } else {
      alert('Неверные данные');
    }
  });
  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('fresko-admin-logged');
    showLogin();
  });
  addProductBtn?.addEventListener('click', () => {
    const newProduct = getProductById(FRESKO_PRODUCTS[0].id);
    if (!newProduct) return;
    alert('В демо режиме добавление товаров не сохраняется.');
  });

  if (getAdminSession()) showPanel(); else showLogin();
};

const initPage = () => {
  updateBadges();
  renderHeaderSearch();
  if (qs('#catalog-grid')) renderCatalog();
  if (qs('#product-root')) renderProductPage();
  if (qs('#cart-page')) renderCartPage();
  if (qs('#checkout-page')) renderCheckoutPage();
  if (qs('#account-page')) renderAccountPage();
  if (qs('#blog-page')) renderBlogPage();
  if (qs('#article-page')) renderArticlePage();
  if (qs('#contacts-page')) renderContactsPage();
  if (qs('#favorites-list')) renderFavoritesPage();
  if (qs('#admin-page')) renderAdminPage();
};

document.addEventListener('DOMContentLoaded', initPage);
