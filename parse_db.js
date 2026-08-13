const fs = require('fs');

const content = fs.readFileSync('C:\\Users\\Ahmad Aamir\\Desktop\\db.txt', 'utf8');
const blocks = content.split(/\n\s*\n/);

console.log(`Found ${blocks.length} JSON blocks in db.txt`);

blocks.forEach((block, index) => {
  try {
    const data = JSON.parse(block.trim());
    if (Array.isArray(data) && data.length > 0) {
      const keys = Object.keys(data[0]);
      console.log(`Block ${index + 1}: Array of ${data.length} objects. Keys: ${keys.join(', ')}`);
      
      if (keys.includes('email') || keys.includes('role')) {
        console.log(`---> This looks like USERS!`);
        console.log(data.map(u => ({ id: u.id, email: u.email, role: u.role })));
      }
    }
  } catch(e) {
    console.log(`Block ${index + 1}: Not valid JSON or empty`);
  }
});
