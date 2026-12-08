const { Client } = require('pg');

const IMAGE_UPDATES = [
  {
    slug: 'relaxed-wool-overcoat',
    image_url:
      'https://placehold.co/600x750/ebe6de/24211e.png?text=Relaxed+Wool%0AOvercoat',
  },
  {
    slug: 'merino-fisherman-crew',
    image_url:
      'https://placehold.co/600x750/e6ebe8/24211e.png?text=Merino%0AFisherman+Crew',
  },
  {
    slug: 'washed-linen-overshirt',
    image_url:
      'https://placehold.co/600x750/ece8e4/24211e.png?text=Washed+Linen%0AOvershirt',
  },
  {
    slug: 'pleated-wide-trouser',
    image_url:
      'https://placehold.co/600x750/e7e3dc/24211e.png?text=Pleated+Wide%0ATrouser',
  },
  {
    slug: 'cashmere-blend-cardigan',
    image_url:
      'https://placehold.co/600x750/efe7e1/24211e.png?text=Cashmere+Blend%0ACardigan',
  },
  {
    slug: 'heavy-canvas-market-tote',
    image_url:
      'https://placehold.co/600x750/e4e6ea/24211e.png?text=Heavy+Canvas%0AMarket+Tote',
  },
];

async function main() {
  const rawUrl =
    process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;

  if (!rawUrl) {
    throw new Error(
      'Missing POSTGRES_URL_NON_POOLING or POSTGRES_URL environment variable.'
    );
  }

  const parsed = new URL(rawUrl);
  parsed.searchParams.delete('sslmode');

  const client = new Client({
    connectionString: parsed.toString(),
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();

  try {
    await client.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;`);

    let updatedCount = 0;
    for (const item of IMAGE_UPDATES) {
      const res = await client.query(
        `
        UPDATE products
        SET image_url = $1
        WHERE slug = $2;
        `,
        [item.image_url, item.slug]
      );
      updatedCount += res.rowCount;
    }

    await client.query(`ALTER TABLE products DROP COLUMN IF EXISTS svg_markup;`);

    console.log(`One-time image migration complete. Updated ${updatedCount} product rows.`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
