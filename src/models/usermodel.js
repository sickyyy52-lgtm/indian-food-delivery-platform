const pool = require('../config/db');

// Helper to map DB row -> safe user object (without password)
function mapUser(row) {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        address: row.address,
        role: row.role,
        created_at: row.created_at
    };
}

async function findUserByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
}

async function findUserById(id) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
}

async function findUserByPhone(phone) {
    const [rows] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
    return rows[0] || null;
}

async function createUser({ name, email, phone, passwordHash, address }) {
    const [result] = await pool.query(
        'INSERT INTO users (name, email, phone, password_hash, address) VALUES (?, ?, ?, ?, ?)', [name, email, phone, passwordHash, address || null]
    );
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    return rows[0];
}

async function updateUserProfile(id, { name, phone, address }) {
    await pool.query(
        'UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?', [name, phone, address || null, id]
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
}

async function updateUserPassword(id, passwordHash) {
    await pool.query(
        'UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]
    );

    const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0] || null;
}

module.exports = {
    mapUser,
    findUserByEmail,
    findUserById,
    findUserByPhone,
    createUser,
    updateUserProfile,
    updateUserPassword
};