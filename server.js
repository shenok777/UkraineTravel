const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'data', 'travel.db'));
db.exec(fs.readFileSync(path.join(__dirname, 'data', 'news.sql'), 'utf8'));

const publicDir = path.join(__dirname, 'public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8' };

function json(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') {
        return json(res, 405, { error: 'Метод не підтримується' });
    }
    if (url.pathname === '/api/news') {
        const news = db.prepare('SELECT * FROM news ORDER BY id LIMIT 10').all();
        return json(res, 200, news);
    }
    if (/^\/api\/news\/\d+$/.test(url.pathname)) {
        const id = Number(url.pathname.split('/').pop());
        const item = db.prepare('SELECT * FROM news WHERE id = ?').get(id);
        return item ? json(res, 200, item) : json(res, 404, { error: 'Новину не знайдено' });
    }
    if (url.pathname.startsWith('/api/')) {
        return json(res, 404, { error: 'Запит не знайдено' });
    }
    const file = path.resolve(publicDir, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(publicDir + path.sep)) {
        return json(res, 403, { error: 'Доступ заборонено' });
    }
    fs.readFile(file, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            return res.end('Файл не знайдено');
        }
        res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
    });
});

const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => console.log('Сайт запущено: http://localhost:' + port));
