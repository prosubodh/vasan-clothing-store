const { Pool } = require('pg');

const INITIAL_PRODUCTS = [
  {
    slug: 'relaxed-wool-overcoat',
    name: 'Relaxed Wool Overcoat',
    category: 'outerwear',
    badge: 'Outerwear',
    price_npr: 14500,
    description: 'Double-faced wool blend with dropped shoulders and horn buttons.',
    bg_color: '#ebe6de',
    image_url:
      'https://placehold.co/600x750/ebe6de/24211e.png?text=Relaxed+Wool%0AOvercoat',
    swatches: [
      { color: '#B8A894', label: 'Oatmeal' },
      { color: '#2C2A29', label: 'Charcoal' },
      { color: '#5A4B3C', label: 'Espresso' },
    ],
    sort_order: 1,
  },
  {
    slug: 'merino-fisherman-crew',
    name: 'Merino Fisherman Crew',
    category: 'knitwear',
    badge: 'Knitwear',
    price_npr: 7800,
    description: 'Mid-weight ribbed knit spun from breathable extra-fine merino.',
    bg_color: '#e6ebe8',
    image_url:
      'https://placehold.co/600x750/e6ebe8/24211e.png?text=Merino%0AFisherman+Crew',
    swatches: [
      { color: '#6F8278', label: 'Sage' },
      { color: '#E8E2D6', label: 'Ivory' },
      { color: '#2D3A4A', label: 'Navy' },
    ],
    sort_order: 2,
  },
  {
    slug: 'washed-linen-overshirt',
    name: 'Washed Linen Overshirt',
    category: 'essentials',
    badge: 'Essentials',
    price_npr: 5200,
    description: 'Garment-washed European linen cut for effortless layering.',
    bg_color: '#ece8e4',
    image_url:
      'https://placehold.co/600x750/ece8e4/24211e.png?text=Washed+Linen%0AOvershirt',
    swatches: [
      { color: '#F7F4EE', label: 'Chalk' },
      { color: '#9EAAB4', label: 'Slate Blue' },
    ],
    sort_order: 3,
  },
  {
    slug: 'pleated-wide-trouser',
    name: 'Pleated Wide Trouser',
    category: 'essentials',
    badge: 'Essentials',
    price_npr: 6400,
    description: 'High-rise tailored silhouette in crisp organic cotton twill.',
    bg_color: '#e7e3dc',
    image_url:
      'https://placehold.co/600x750/e7e3dc/24211e.png?text=Pleated+Wide%0ATrouser',
    swatches: [
      { color: '#3E3B38', label: 'Graphite' },
      { color: '#C2B49E', label: 'Khaki' },
    ],
    sort_order: 4,
  },
  {
    slug: 'cashmere-blend-cardigan',
    name: 'Cashmere Blend Cardigan',
    category: 'knitwear',
    badge: 'Knitwear',
    price_npr: 9200,
    description: 'Soft V-neck cardigan with relaxed sleeves and corozo buttons.',
    bg_color: '#efe7e1',
    image_url:
      'https://placehold.co/600x750/efe7e1/24211e.png?text=Cashmere+Blend%0ACardigan',
    swatches: [
      { color: '#B67E66', label: 'Terracotta' },
      { color: '#D8CFC4', label: 'Sand' },
    ],
    sort_order: 5,
  },
  {
    slug: 'heavy-canvas-market-tote',
    name: 'Heavy Canvas Market Tote',
    category: 'accessories',
    badge: 'Accessories',
    price_npr: 2900,
    description: '18oz unbleached cotton canvas with reinforced interior pocket.',
    bg_color: '#e4e6ea',
    image_url:
      'https://placehold.co/600x750/e4e6ea/24211e.png?text=Heavy+Canvas%0AMarket+Tote',
    swatches: [
      { color: '#464E59', label: 'Slate' },
      { color: '#E6DFD3', label: 'Ecru' },
    ],
    sort_order: 6,
  },
];

let pool;
let initPromise = null;

function getPool() {
  if (!pool) {
    const rawUrl =
      process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
    if (!rawUrl) {
      throw new Error('Database connection string is not configured.');
    }
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    pool = new Pool({
      connectionString: parsed.toString(),
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

async function ensureSeeded(db) {
  if (!initPromise) {
    initPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          badge TEXT NOT NULL,
          price_npr INTEGER NOT NULL,
          description TEXT NOT NULL,
          bg_color TEXT NOT NULL,
          image_url TEXT,
          swatches JSONB NOT NULL DEFAULT '[]'::jsonb,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await db.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;`);
      await db.query(`ALTER TABLE products DROP COLUMN IF EXISTS svg_markup;`);

      for (const item of INITIAL_PRODUCTS) {
        await db.query(
          `
          INSERT INTO products (
            slug, name, category, badge, price_npr, description, bg_color, image_url, swatches, sort_order
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
          ON CONFLICT (slug) DO UPDATE SET
            image_url = COALESCE(products.image_url, EXCLUDED.image_url);
          `,
          [
            item.slug,
            item.name,
            item.category,
            item.badge,
            item.price_npr,
            item.description,
            item.bg_color,
            item.image_url,
            JSON.stringify(item.swatches),
            item.sort_order,
          ]
        );
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const db = getPool();
    await ensureSeeded(db);

    const { rows } = await db.query(`
      SELECT slug, name, category, badge, price_npr, description, bg_color, image_url, swatches, sort_order
      FROM products
      ORDER BY sort_order ASC, id ASC;
    `);

    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ products: rows });
  } catch (error) {
    console.error('GET /api/products failed:', error.message);
    return res.status(500).json({ error: 'Failed to load products from database' });
  }
};
