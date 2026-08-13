const fs = require('fs');
const crypto = require('crypto');

function uuid() {
  return crypto.randomUUID();
}

let sql = `-- Clear existing data safely (preserving users and reviews)
TRUNCATE TABLE order_items CASCADE;
TRUNCATE TABLE orders CASCADE;
TRUNCATE TABLE cart_items CASCADE;
TRUNCATE TABLE carts CASCADE;
TRUNCATE TABLE wishlist_items CASCADE;
TRUNCATE TABLE wishlists CASCADE;
TRUNCATE TABLE product_variants CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE categories CASCADE;

-- Insert Categories
`;

const categoryNames = [
  'Women\'s Fashion', 'Men\'s Fashion', 'Home Elegance', 'Jewelry & Watches',
  'Beauty & Fragrance', 'Leather Goods', 'Accessories', 'Exclusive Collectibles'
];

const categories = categoryNames.map(name => ({
  id: uuid(),
  name: name.replace(/'/g, "''"),
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}));

sql += `INSERT INTO categories (id, name, slug, created_at, updated_at) VALUES\n`;
sql += categories.map(c => `('${c.id}', '${c.name}', '${c.slug}', NOW(), NOW())`).join(',\n') + ';\n\n';

sql += `-- Insert Products\n`;
const brands = ["Armani Prive", "Chanel", "Gucci", "Ashley''s", "Tom Ford", "Cartier", "Hermes"];
const products = [];

sql += `INSERT INTO products (id, name, slug, description, price, compare_at_price, inventory_count, is_featured, image_url, brand, category_id, created_at, updated_at) VALUES\n`;

for (let i = 1; i <= 100; i++) {
  const category = categories[i % 8];
  const brand = brands[i % brands.length];
  const pId = uuid();
  const name = `${brand.replace(/''/g, "'")} Signature Item ${i}`.replace(/'/g, "''");
  const slug = `${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-item-${i}`;
  const desc = `Experience the epitome of luxury with this handcrafted piece from ${brand}.`.replace(/'/g, "''");
  const price = Math.floor(Math.random() * 50000) + 5000;
  const compareAtPrice = Math.random() > 0.5 ? Math.floor(Math.random() * 70000) + 60000 : 'NULL';
  const inventory = Math.floor(Math.random() * 50) + 5;
  const isFeatured = i % 10 === 0 ? 'TRUE' : 'FALSE';
  const imageUrl = `https://picsum.photos/seed/product-${i}/800/1000`;
  
  products.push({ id: pId, price });
  
  sql += `('${pId}', '${name}', '${slug}', '${desc}', ${price}, ${compareAtPrice}, ${inventory}, ${isFeatured}, '${imageUrl}', '${brand}', '${category.id}', NOW(), NOW())${i === 100 ? ';' : ','}\n`;
}

sql += `\n-- Insert Product Variants\n`;
sql += `INSERT INTO product_variants (id, sku, product_id, color, size, inventory_count, image_url, created_at, updated_at) VALUES\n`;

let variantLines = [];
for (let i = 1; i <= 100; i++) {
  if (i % 5 !== 0) {
    const pId = products[i-1].id;
    variantLines.push(`('${uuid()}', 'SKU-${pId}-SM', '${pId}', 'Black', 'Small', 10, 'https://picsum.photos/seed/var-${i}-1/800/1000', NOW(), NOW())`);
    variantLines.push(`('${uuid()}', 'SKU-${pId}-MD', '${pId}', 'Black', 'Medium', 5, 'https://picsum.photos/seed/var-${i}-2/800/1000', NOW(), NOW())`);
    variantLines.push(`('${uuid()}', 'SKU-${pId}-LG', '${pId}', 'White', 'Large', 15, 'https://picsum.photos/seed/var-${i}-3/800/1000', NOW(), NOW())`);
  }
}
sql += variantLines.join(',\n') + ';\n\n';

sql += `-- Insert Orders for user\n`;
const userId = "cmsq7l0nq000024echkz6ja5b";

sql += `INSERT INTO orders (id, total_amount, status, user_id, created_at, updated_at) VALUES\n`;

const orders = [];
const orderItemsLines = [];

for (let i = 1; i <= 10; i++) {
  const orderId = uuid();
  const status = i <= 6 ? 'DELIVERED' : 'PROCESSING'; // 6 Completed, 4 In Progress
  
  // Pick 2 random products for each order
  const p1 = products[Math.floor(Math.random() * products.length)];
  const p2 = products[Math.floor(Math.random() * products.length)];
  const totalAmount = p1.price + p2.price;
  
  orders.push(`('${orderId}', ${totalAmount}, '${status}', '${userId}', NOW() - INTERVAL '${Math.floor(Math.random() * 30)} days', NOW())`);
  
  orderItemsLines.push(`('${uuid()}', 1, ${p1.price}, '${orderId}', '${p1.id}')`);
  orderItemsLines.push(`('${uuid()}', 1, ${p2.price}, '${orderId}', '${p2.id}')`);
}

sql += orders.join(',\n') + ';\n\n';

sql += `-- Insert Order Items\n`;
sql += `INSERT INTO order_items (id, quantity, price_at_purchase, order_id, product_id) VALUES\n`;
sql += orderItemsLines.join(',\n') + ';\n';

fs.writeFileSync('neon_seed.sql', sql);
console.log('neon_seed.sql created successfully!');
