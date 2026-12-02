const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'data', 'travel.db'));
db.exec(fs.readFileSync(path.join(__dirname, 'data', 'news.sql'), 'utf8'));
db.close();
