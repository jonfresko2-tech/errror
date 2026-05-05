const FRESKO_MATERIALS = ['Хлопок', 'Лен', 'Полиэстер', 'Вискоза', 'Трикотаж', 'Шерсть', 'Эластан'];
const FRESKO_COLORS = ['black', 'white', 'gray', 'yellow', 'brown', 'blue', 'green', 'red', 'purple', 'beige'];
const FRESKO_SEASONS = ['Весна-лето', 'Осень-зима'];
const FRESKO_CATEGORIES = [
  { slug: 'men-tshirts', title: 'Мужские футболки', gender: 'Мужской', base: 'Футболка' },
  { slug: 'men-hoodies', title: 'Мужские худи', gender: 'Мужской', base: 'Худи' },
  { slug: 'men-jeans', title: 'Мужские джинсы', gender: 'Мужской', base: 'Джинсы' },
  { slug: 'women-dresses', title: 'Женские платья', gender: 'Женский', base: 'Платье' },
  { slug: 'women-jeans', title: 'Женские джинсы', gender: 'Женский', base: 'Джинсы' },
  { slug: 'women-blouses', title: 'Женские блузы', gender: 'Женский', base: 'Блуза' },
  { slug: 'unisex-sweats', title: 'Унисекс свитшоты', gender: 'Унисекс', base: 'Свитшот' },
  { slug: 'unisex-jackets', title: 'Унисекс куртки', gender: 'Унисекс', base: 'Куртка' },
  { slug: 'accessories', title: 'Аксессуары', gender: 'Унисекс', base: 'Аксессуар' }
];
const FRESKO_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const FRESKO_PRODUCTS = (() => {
  const photos = {
    black: '111111',
    white: 'eaeaea',
    gray: '5a5a5a',
    yellow: 'ffcc00',
    brown: '9b6a41',
    blue: '4c6ef5',
    green: '33a16f',
    red: 'd64545',
    purple: '7c5cff',
    beige: 'cdb795'
  };
  const products = [];
  let id = 1000;
  for (const category of FRESKO_CATEGORIES) {
    for (let model = 1; model <= 7; model += 1) {
      for (const color of FRESKO_COLORS) {
        const price = 1500 + Math.round(Math.random() * 6500 / 100) * 100;
        const sizes = [...FRESKO_SIZES].slice(0, 4 + Math.floor(Math.random() * 3));
        const images = [
          `https://source.unsplash.com/900x1200/?fashion,${encodeURIComponent(category.base)},${encodeURIComponent(color)}&sig=${id}`,
          `https://source.unsplash.com/900x1200/?streetwear,${encodeURIComponent(category.base)}&sig=${id + 1}`,
          `https://source.unsplash.com/900x1200/?model,${encodeURIComponent(category.base)},${encodeURIComponent(color)}&sig=${id + 2}`
        ];
        products.push({
          id: id,
          title: `${category.base} ${model < 4 ? 'Fresko' : 'Urban'} ${model}`,
          gender: category.gender,
          category: category.slug,
          categoryTitle: category.title,
          sizes,
          colors: [color],
          price,
          oldPrice: Math.random() > 0.7 ? price + 800 : null,
          description: `Современная ${category.base.toLowerCase()} для городского образа. Стильный крой, мягкий ${color} цвет и комфортная посадка.`,
          composition: `${FRESKO_MATERIALS[Math.floor(Math.random() * FRESKO_MATERIALS.length)]}, ${FRESKO_MATERIALS[Math.floor(Math.random() * FRESKO_MATERIALS.length)]}`,
          season: FRESKO_SEASONS[Math.floor(Math.random() * FRESKO_SEASONS.length)],
          material: FRESKO_MATERIALS[Math.floor(Math.random() * FRESKO_MATERIALS.length)],
          country: 'Россия',
          rating: 4 + Math.round(Math.random() * 5) / 5,
          reviews: Math.floor(12 + Math.random() * 250),
          images,
          colorLabel: color,
          slug: `${category.slug}-${color}-${model}`
        });
        id += 1;
      }
    }
  }
  return products;
})();

const FRESKO_ORDERS = JSON.parse(localStorage.getItem('fresko-orders') || '[]');
const FRESKO_ADMIN = { user: 'admin', pass: 'admin' };
