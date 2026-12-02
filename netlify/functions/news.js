
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const files = [
    path.join(__dirname, '../../data/travel.db'),
    path.join(process.cwd(), 'data/travel.db')
];

const db = new DatabaseSync(
    files.find(file => fs.existsSync(file)),
    { readOnly: true }
);

function json(status, data) {
    return {
        statusCode: status,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(data)
    };
}

exports.handler = async function (event) {
    if (event.httpMethod !== 'GET') {
        return json(405, { error: 'Метод не підтримується' });
    }

    const match = event.path.match(/\/news\/([^/]+)\/?$/);
    const id = match ? match[1] : (event.queryStringParameters || {}).id;

    if (id !== undefined) {
        if (!/^\d+$/.test(id)) {
            return json(404, { error: 'Новину не знайдено' });
        }

        const item = db.prepare(
            'SELECT * FROM news WHERE id = ?'
        ).get(Number(id));

        return item
            ? json(200, item)
            : json(404, { error: 'Новину не знайдено' });
    }

    return json(200, db.prepare(
        'SELECT * FROM news ORDER BY id LIMIT 10'
    ).all());
};
