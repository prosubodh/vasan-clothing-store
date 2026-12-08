const { Client } = require('pg');

const PRODUCTS = [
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

async function main() {
  const rawUrl =
    process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;

  if (!rawUrl) {
    throw new Error('Missing POSTGRES_URL_NON_POOLING or POSTGRES_URL environment variable.');
  }

  const parsed = new URL(rawUrl);
  parsed.searchParams.delete('sslmode');

  const client = new Client({
    connectionString: parsed.toString(),
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();

  try {
    await client.query(`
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

    await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;`);
    await client.query(`ALTER TABLE products DROP COLUMN IF EXISTS svg_markup;`);

    for (const item of PRODUCTS) {
      await client.query(
        `
        INSERT INTO products (
          slug, name, category, badge, price_npr, description, bg_color, image_url, swatches, sort_order
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          badge = EXCLUDED.badge,
          price_npr = EXCLUDED.price_npr,
          description = EXCLUDED.description,
          bg_color = EXCLUDED.bg_color,
          image_url = EXCLUDED.image_url,
          swatches = EXCLUDED.swatches,
          sort_order = EXCLUDED.sort_order;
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

    const { rows } = await client.query('SELECT COUNT(*)::int AS count FROM products;');
    console.log(`Seeded products table successfully. Total rows: ${rows[0].count}`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
