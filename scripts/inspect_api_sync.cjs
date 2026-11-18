const fs = require('fs');
const path = require('path');

const syncPath = path.join(__dirname, '..', 'api', 'sync.js');
if (fs.existsSync(syncPath)) {
  console.log(fs.readFileSync(syncPath, 'utf8'));
} else {
  console.log('api/sync.js does not exist, checking api/ folder...');
  const apiDir = path.join(__dirname, '..', 'api');
  if (fs.existsSync(apiDir)) {
    console.log(fs.readdirSync(apiDir));
  }
}
