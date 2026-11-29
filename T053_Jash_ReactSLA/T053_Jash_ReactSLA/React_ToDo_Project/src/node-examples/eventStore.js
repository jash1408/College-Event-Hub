const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, 'events.json');

function readEvents() {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

module.exports = { readEvents };
