const fs = require('fs');

function escapeSql(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  return `'${val.toString().replace(/'/g, "''")}'`;
}

function buildInsert(table, data) {
  if (data.length === 0) return '';
  const columns = Object.keys(data[0]);
  
  let sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES\n`;
  
  const rows = data.map(row => {
    const values = columns.map(col => escapeSql(row[col]));
    return `(${values.join(', ')})`;
  });

  sql += rows.join(',\n') + ';\n\n';
  return sql;
}

try {
  const content = fs.readFileSync('C:\\Users\\Ahmad Aamir\\Desktop\\db.txt', 'utf8');
  const blocks = content.split(/\n\s*\n/);

  const categories = JSON.parse(blocks[0].trim());
  let products = JSON.parse(blocks[1].trim());
  let variants = JSON.parse(blocks[2].trim());
  const users = JSON.parse(blocks[3].trim());
  const orders = JSON.parse(blocks[8].trim());
  const orderItems = JSON.parse(blocks[9].trim());

  // The last 2 users:
  const targetUsers = [users[users.length - 2].id, users[users.length - 1].id];

  // The top 4 users:
  const top4Users = users.slice(0, 4).map(u => u.id);

  // FIX PRODUCTS (Assign Option Names)
  products = products.map(p => ({
    ...p,
    option1_name: 'Size',
    option2_name: 'Color'
  }));

  // FIX VARIANTS (Assign Option Values)
  const sizes = ['S', 'M', 'L'];
  const colors = ['Black', 'Red', 'Blue'];
  variants = variants.map((v, i) => ({
    ...v,
    option1_value: sizes[i % sizes.length],
    option2_value: colors[i % colors.length]
  }));

  // LINK ORDERS to last 2 users
  orders.forEach((o, i) => {
    o.user_id = targetUsers[i % 2];
  });

  // GENERATE REVIEWS for top 4 users
  const reviews = [];
  products.forEach((p, index) => {
    if (index % 3 === 0) {
      reviews.push({
        id: `rev-${index}`,
        product_id: p.id,
        user_id: top4Users[index % 4],
        rating: Math.floor(Math.random() * 2) + 4, // 4 or 5
        title: 'Amazing Product!',
        comment: 'Absolutely love the quality and feel. Highly recommend.',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  });

  // BUILD SQL
  let finalSql = `-- DELETE EVERYTHING EXCEPT USERS FIRST
TRUNCATE TABLE categories, products, carts, wishlists, orders, addresses CASCADE;

-- INSERT DATA
`;

  finalSql += buildInsert('categories', categories);
  finalSql += buildInsert('products', products);
  finalSql += buildInsert('product_variants', variants);
  finalSql += buildInsert('orders', orders);
  finalSql += buildInsert('order_items', orderItems);
  finalSql += buildInsert('reviews', reviews);

  fs.writeFileSync('C:\\Users\\Ahmad Aamir\\Desktop\\seed_data.sql', finalSql, 'utf8');
  console.log('SQL generated successfully at Desktop/seed_data.sql');

} catch(e) {
  console.error('Error generating SQL:', e);
}
