import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const CATEGORIES = [
  'Electronics',
  'Apparel',
  'Home & Kitchen',
  'Books',
  'Sports & Outdoors',
  'Beauty & Personal Care',
];

const PRODUCT_NAMES: Record<string, string[]> = {
  'Electronics': [
    'UltraBook Laptop', 'SmartPhone 5G', 'Pro Wireless Earbuds', 'Sport Smart Watch',
    'Bluetooth Portable Speaker', '4K Gaming Monitor', 'HD Tablet', 'Mechanical Keyboard',
    'Ergonomic Wireless Mouse', 'Noise Cancelling Headphones', 'Smart Home Hub', 'VR Headset'
  ],
  'Apparel': [
    'Classic Cotton T-Shirt', 'Slim Fit Denim Jeans', 'Athletic Zip Hoodie', 'Waterproof Rain Jacket',
    'Leather Sneakers', 'Merino Wool Socks', 'Evening Midi Dress', 'Pleated Tennis Skirt',
    'Knit Crewneck Sweater', 'Lightweight Running Shoes', 'Winter Parka Coat', 'Activewear Shorts'
  ],
  'Home & Kitchen': [
    'Drip Coffee Maker', 'High-Speed Blender', 'Digital Air Fryer', 'Cordless Vacuum Cleaner',
    'Damascus Steel Chef Knife', '4-Slice Toaster', 'Gooseneck Electric Kettle', 'Ceramic Dinnerware Set',
    'Programmable Slow Cooker', 'Glass Food Containers', 'Memory Foam Pillow', 'Air Purifier'
  ],
  'Books': [
    'Sci-Fi Novel (The Stars Beyond)', 'Inspiring Biography (A Life Defined)', 'Mystery Thriller (Hidden Truths)',
    'World History Chronicles', 'Mindfulness Self-Help Guide', 'Gourmet Cooking Cookbook',
    'Fantasy Epic (Sword & Shield)', 'Modern Business Strategy', 'Anthology of Poetry',
    'Illustrated Science Encyclopedia', 'Financial Freedom Roadmap', 'The Psychology of Learning'
  ],
  'Sports & Outdoors': [
    'Non-Slip Yoga Mat', 'Adjustable Dumbbell Set', 'Heavy Duty Resistance Bands',
    'Sub-Zero Sleeping Bag', '4-Person Camping Tent', 'Insulated Water Bottle',
    'Bicycle Helmet', 'Anti-Chafing Running Shorts', 'All-Weather Hiking Boots',
    'Graphite Tennis Racket', 'Inflatable Stand-Up Paddleboard', 'Golf Club Set'
  ],
  'Beauty & Personal Care': [
    'Hydrating Moisturizer', 'Broad Spectrum Sunscreen', 'Gentle Foaming Face Wash',
    'Sulfate-Free Shampoo', 'Argan Oil Conditioner', 'Refreshing Body Wash',
    'Luxury Eau de Parfum', 'Organic Lip Balm', 'Volumizing Mascara',
    'Sonic Electric Toothbrush', 'Charcoal Clay Face Mask', 'Beard Grooming Oil'
  ]
};

async function main() {
  console.log('🌱 Starting database seeding...');
  
  // Clean existing products
  const count = await prisma.product.count();
  if (count > 0) {
    console.log(`🧹 Clearing existing ${count} products...`);
    await prisma.product.deleteMany({});
  }

  const TOTAL_RECORDS = 200000;
  const BATCH_SIZE = 10000;
  const batches = TOTAL_RECORDS / BATCH_SIZE;

  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000; // 30 days in ms

  console.log(`⚡ Generating ${TOTAL_RECORDS} products in ${batches} batches of ${BATCH_SIZE}...`);

  for (let b = 0; b < batches; b++) {
    const startBatchTime = Date.now();
    const batchData = [];

    for (let i = 0; i < BATCH_SIZE; i++) {
      const globalIndex = b * BATCH_SIZE + i + 1;
      
      // Select category
      const category = CATEGORIES[globalIndex % CATEGORIES.length];
      
      // Select random product template
      const templates = PRODUCT_NAMES[category];
      const templateName = templates[globalIndex % templates.length];
      const name = `${templateName} #${globalIndex}`;

      // Generate random price between $4.99 and $1999.99
      const price = parseFloat((Math.random() * (1999.99 - 4.99) + 4.99).toFixed(2));

      // Generate realistic timestamps
      // created_at is randomly distributed over the last 30 days
      const createdTime = Math.floor(Math.random() * (now - thirtyDaysAgo) + thirtyDaysAgo);
      const created_at = new Date(createdTime);

      // updated_at has 30% chance of being updated after created_at
      let updated_at = created_at;
      if (Math.random() < 0.3) {
        const updatedTime = Math.floor(Math.random() * (now - createdTime) + createdTime);
        updated_at = new Date(updatedTime);
      }

      batchData.push({
        name,
        category,
        price,
        created_at,
        updated_at,
      });
    }

    // Insert batch using createMany for high speed
    await prisma.product.createMany({
      data: batchData,
    });

    const elapsed = ((Date.now() - startBatchTime) / 1000).toFixed(2);
    console.log(`   Processed batch ${b + 1}/${batches} (${BATCH_SIZE} records) in ${elapsed}s`);
  }

  const finalCount = await prisma.product.count();
  console.log(`✅ Seeding complete! Total products in database: ${finalCount}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
