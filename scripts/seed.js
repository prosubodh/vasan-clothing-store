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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M88 46L120 62L152 46L186 84L172 112L158 102L168 238H72L82 102L68 112L54 84L88 46Z" fill="#B8A894" stroke="#24211E" stroke-width="1.8"/><path d="M120 62V238" stroke="#24211E" stroke-width="1.4"/></svg>',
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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M86 58C102 68 138 68 154 58L192 92L176 122L160 110L164 226H76L80 110L64 122L48 92L86 58Z" fill="#6F8278" stroke="#24211E" stroke-width="1.8"/><path d="M86 58C104 74 136 74 154 58" stroke="#24211E" stroke-width="1.8"/></svg>',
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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M92 54L120 68L148 54L178 86L164 114L154 106L158 228H82L86 106L76 114L62 86L92 54Z" fill="#F7F4EE" stroke="#24211E" stroke-width="1.8"/><path d="M120 68V228" stroke="#24211E" stroke-width="1.4"/><rect x="94" y="110" width="18" height="22" stroke="#24211E" stroke-width="1.4"/></svg>',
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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M84 56H156L166 234H128L120 124L112 234H74L84 56Z" fill="#3E3B38" stroke="#24211E" stroke-width="1.8"/><path d="M84 72H156" stroke="#D8D1C7" stroke-width="1.4"/></svg>',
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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M90 54L120 82L150 54L188 92L172 122L158 112L164 228H76L82 112L68 122L52 92L90 54Z" fill="#B67E66" stroke="#24211E" stroke-width="1.8"/><path d="M120 82V228" stroke="#24211E" stroke-width="1.5"/></svg>',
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
    svg_markup:
      '<svg viewBox="0 0 240 280" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="70" y="96" width="100" height="120" rx="6" fill="#464E59" stroke="#24211E" stroke-width="1.8"/><path d="M96 96V70C96 56.7 106.7 46 120 46C133.3 46 144 56.7 144 70V96" stroke="#24211E" stroke-width="2.2"/></svg>',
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
        svg_markup TEXT NOT NULL,
        swatches JSONB NOT NULL DEFAULT '[]'::jsonb,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    for (const item of PRODUCTS) {
      await client.query(
        `
        INSERT INTO products (
          slug, name, category, badge, price_npr, description, bg_color, svg_markup, swatches, sort_order
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
        ON CONFLICT (slug) DO UPDATE SET
          name = EXCLUDED.name,
          category = EXCLUDED.category,
          badge = EXCLUDED.badge,
          price_npr = EXCLUDED.price_npr,
          description = EXCLUDED.description,
          bg_color = EXCLUDED.bg_color,
          svg_markup = EXCLUDED.svg_markup,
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
          item.svg_markup,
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
