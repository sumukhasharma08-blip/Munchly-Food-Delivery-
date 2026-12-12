const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const port = process.env.PORT || 8000;
const dataPath = path.join(__dirname, 'data.json');
const dbPath = path.join(__dirname, 'quickbite.db');
const database = new DatabaseSync(dbPath);

const DELIVERY_FEE = 50;
const SESSION_TTL_DAYS = 7;

const SEED_RESTAURANTS = [
    {
        slug: 'pizza-heaven',
        name: 'Pizza Heaven',
        cuisine: 'Italian • Pizza',
        rating: 4.8,
        delivery_time: '20-30 min',
        badge: 'Popular',
        badge_class: '',
        image_url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=80'
    },
    {
        slug: 'green-bowl',
        name: 'Green Bowl',
        cuisine: 'Healthy • Salads',
        rating: 4.5,
        delivery_time: '15-25 min',
        badge: 'Healthy',
        badge_class: 'healthy',
        image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80'
    },
    {
        slug: 'burger-kingo',
        name: 'Burger Kingo',
        cuisine: 'American • Burgers',
        rating: 4.2,
        delivery_time: '30-45 min',
        badge: 'New',
        badge_class: 'burger',
        image_url: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=500&q=80'
    },
    {
        slug: 'spice-curry',
        name: 'Spice Curry House',
        cuisine: 'Indian • Curry • Biryani',
        rating: 4.7,
        delivery_time: '25-35 min',
        badge: 'Trending',
        badge_class: 'trending',
        image_url: 'https://images.unsplash.com/photo-1585937421612-70a19fb6930b?auto=format&fit=crop&w=500&q=80'
    },
    {
        slug: 'sushi-dreams',
        name: 'Sushi Dreams',
        cuisine: 'Japanese • Sushi • Ramen',
        rating: 4.9,
        delivery_time: '35-40 min',
        badge: 'Premium',
        badge_class: 'premium',
        image_url: 'sush.png'
    },
    {
        slug: 'taco-fiesta',
        name: 'Taco Fiesta',
        cuisine: 'Mexican • Street Food • Tacos',
        rating: 4.6,
        delivery_time: '15-20 min',
        badge: 'Fusion',
        badge_class: 'fusion',
        image_url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=500&q=80'
    },
    {
        slug: 'grilled-perfection',
        name: 'Grilled Perfection',
        cuisine: 'BBQ • Steaks • Grilled',
        rating: 4.8,
        delivery_time: '25-35 min',
        badge: 'Ultimate',
        badge_class: 'ultimate',
        image_url: 'grill.png'
    }
];

const SEED_MENU_ITEMS = [
    // Pizza Heaven
    { id: 1, restaurant_slug: 'pizza-heaven', name: 'Margherita Pizza', price: 299, image_url: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=500&q=80' },
    { id: 2, restaurant_slug: 'pizza-heaven', name: 'Pepperoni Delight', price: 349, image_url: 'p2.png' },
    { id: 3, restaurant_slug: 'pizza-heaven', name: 'Veggie Supreme', price: 329, image_url: 'p3.png' },
    { id: 4, restaurant_slug: 'pizza-heaven', name: 'BBQ Chicken', price: 399, image_url: 'p4.png' },
    { id: 5, restaurant_slug: 'pizza-heaven', name: 'Garlic Bread', price: 149, image_url: 'p5.png' },
    // Green Bowl
    { id: 6, restaurant_slug: 'green-bowl', name: 'Greek Salad', price: 249, image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=500&q=80' },
    { id: 7, restaurant_slug: 'green-bowl', name: 'Caesar Salad', price: 279, image_url: 'g2.png' },
    { id: 8, restaurant_slug: 'green-bowl', name: 'Protein Bowl', price: 349, image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80' },
    { id: 9, restaurant_slug: 'green-bowl', name: 'Quinoa Mix', price: 299, image_url: 'https://images.unsplash.com/photo-1543482200-5613a5f33b15?auto=format&fit=crop&w=500&q=80' },
    { id: 10, restaurant_slug: 'green-bowl', name: 'Fresh Juice', price: 99, image_url: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=500&q=80' },
    // Burger Kingo
    { id: 11, restaurant_slug: 'burger-kingo', name: 'Classic Burger', price: 199, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80' },
    { id: 12, restaurant_slug: 'burger-kingo', name: 'Double Cheese Burger', price: 279, image_url: 'b2.png' },
    { id: 13, restaurant_slug: 'burger-kingo', name: 'Spicy Burger', price: 249, image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80' },
    { id: 14, restaurant_slug: 'burger-kingo', name: 'French Fries', price: 99, image_url: 'b4.png' },
    { id: 15, restaurant_slug: 'burger-kingo', name: 'Vanilla Shake', price: 129, image_url: 'b5.png' },
    // Spice Curry House
    { id: 16, restaurant_slug: 'spice-curry', name: 'Chicken Biryani', price: 349, image_url: 's1.png' },
    { id: 17, restaurant_slug: 'spice-curry', name: 'Paneer Tikka', price: 299, image_url: 's2.png' },
    { id: 18, restaurant_slug: 'spice-curry', name: 'Butter Chicken', price: 349, image_url: 's3.png' },
    { id: 19, restaurant_slug: 'spice-curry', name: 'Naan Bread', price: 79, image_url: 's4.png' },
    { id: 20, restaurant_slug: 'spice-curry', name: 'Mango Lassi', price: 89, image_url: 's5.png' },
    // Sushi Dreams
    { id: 21, restaurant_slug: 'sushi-dreams', name: 'California Roll', price: 399, image_url: 'd1.png' },
    { id: 22, restaurant_slug: 'sushi-dreams', name: 'Salmon Sushi', price: 449, image_url: 'd2.png' },
    { id: 23, restaurant_slug: 'sushi-dreams', name: 'Spicy Tuna Roll', price: 429, image_url: 'd3.png' },
    { id: 24, restaurant_slug: 'sushi-dreams', name: 'Ramen Bowl', price: 349, image_url: 'd4.png' },
    { id: 25, restaurant_slug: 'sushi-dreams', name: 'Edamame', price: 99, image_url: 'd5.png' },
    // Taco Fiesta
    { id: 26, restaurant_slug: 'taco-fiesta', name: 'Crispy Beef Tacos', price: 249, image_url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=500&q=80' },
    { id: 27, restaurant_slug: 'taco-fiesta', name: 'Grilled Chicken Tacos', price: 279, image_url: 't2.png' },
    { id: 28, restaurant_slug: 'taco-fiesta', name: 'Fish Tacos Supreme', price: 299, image_url: 't3.png' },
    { id: 29, restaurant_slug: 'taco-fiesta', name: 'Loaded Nachos', price: 199, image_url: 't4.png' },
    { id: 30, restaurant_slug: 'taco-fiesta', name: 'Churros with Chocolate', price: 149, image_url: 't5.png' },
    // Grilled Perfection
    { id: 31, restaurant_slug: 'grilled-perfection', name: 'Prime Ribeye Steak', price: 699, image_url: 'a1.png' },
    { id: 32, restaurant_slug: 'grilled-perfection', name: 'Grilled Salmon Fillet', price: 549, image_url: 'a2.png' },
    { id: 33, restaurant_slug: 'grilled-perfection', name: 'BBQ Ribs Platter', price: 599, image_url: 'a3.png' },
    { id: 34, restaurant_slug: 'grilled-perfection', name: 'Grilled Chicken Breast', price: 349, image_url: 'a4.png' },
    { id: 35, restaurant_slug: 'grilled-perfection', name: 'Grilled Vegetables Mix', price: 199, image_url: 'a5.png' }
];

const SEED_PROMOS = [
    {
        code: 'SAVE20',
        discount_type: 'percent',
        discount_value: 20,
        max_discount: 200,
        min_order: 199,
        description: '20% off (up to ₹200) on orders ₹199+',
        active: 1
    },
    {
        code: 'WELCOME10',
        discount_type: 'percent',
        discount_value: 10,
        max_discount: 150,
        min_order: 0,
        description: '10% off (up to ₹150) on all orders',
        active: 1
    },
    {
        code: 'FLAT50',
        discount_type: 'flat',
        discount_value: 50,
        max_discount: 50,
        min_order: 299,
        description: 'Flat ₹50 off on orders ₹299+',
        active: 1
    },
    {
        code: 'FREEDEL',
        discount_type: 'free_delivery',
        discount_value: 50,
        max_discount: 50,
        min_order: 199,
        description: 'Free delivery on orders ₹199+',
        active: 1
    }
];

function ensureColumn(tableName, columnName, columnDef) {
    const columns = database.prepare(`PRAGMA table_info(${tableName})`).all();
    if (!columns.some(col => col.name === columnName)) {
        database.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
    }
}

function initializeDatabase() {
    database.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            phone TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS restaurants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            cuisine TEXT NOT NULL,
            rating REAL NOT NULL,
            delivery_time TEXT NOT NULL,
            badge TEXT NOT NULL,
            badge_class TEXT NOT NULL DEFAULT '',
            image_url TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS menu_items (
            id INTEGER PRIMARY KEY,
            restaurant_slug TEXT NOT NULL,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            image_url TEXT NOT NULL,
            is_available INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (restaurant_slug) REFERENCES restaurants(slug) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS promo_codes (
            code TEXT PRIMARY KEY,
            discount_type TEXT NOT NULL,
            discount_value REAL NOT NULL,
            max_discount REAL,
            min_order REAL NOT NULL DEFAULT 0,
            description TEXT NOT NULL,
            active INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS saved_addresses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            label TEXT NOT NULL DEFAULT 'Home',
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            apt TEXT NOT NULL,
            is_default INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS favorites (
            user_id TEXT NOT NULL,
            restaurant_slug TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (user_id, restaurant_slug),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (restaurant_slug) REFERENCES restaurants(slug) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT NOT NULL,
            customer_apt TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            promo_code TEXT,
            subtotal REAL NOT NULL,
            delivery_fee REAL NOT NULL,
            discount REAL NOT NULL DEFAULT 0,
            total REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT NOT NULL,
            item_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            price REAL NOT NULL,
            quantity INTEGER NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS support_tickets (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'open',
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );
    `);

    // Migrate pre-existing quickbite.db columns safely
    ensureColumn('users', 'phone', "TEXT NOT NULL DEFAULT ''");
    ensureColumn('orders', 'promo_code', 'TEXT');
    ensureColumn('orders', 'discount', 'REAL NOT NULL DEFAULT 0');
}

function seedDatabase() {
    const restaurantCount = database.prepare('SELECT COUNT(*) AS count FROM restaurants').get().count;
    if (restaurantCount === 0) {
        const insertRestaurant = database.prepare(`
            INSERT INTO restaurants (slug, name, cuisine, rating, delivery_time, badge, badge_class, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const r of SEED_RESTAURANTS) {
            insertRestaurant.run(r.slug, r.name, r.cuisine, r.rating, r.delivery_time, r.badge, r.badge_class, r.image_url);
        }
    }

    const menuCount = database.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;
    if (menuCount === 0) {
        const insertMenuItem = database.prepare(`
            INSERT INTO menu_items (id, restaurant_slug, name, price, image_url, is_available)
            VALUES (?, ?, ?, ?, ?, 1)
        `);
        for (const item of SEED_MENU_ITEMS) {
            insertMenuItem.run(item.id, item.restaurant_slug, item.name, item.price, item.image_url);
        }
    }

    const promoCount = database.prepare('SELECT COUNT(*) AS count FROM promo_codes').get().count;
    if (promoCount === 0) {
        const insertPromo = database.prepare(`
            INSERT INTO promo_codes (code, discount_type, discount_value, max_discount, min_order, description, active)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        for (const p of SEED_PROMOS) {
            insertPromo.run(p.code, p.discount_type, p.discount_value, p.max_discount, p.min_order, p.description, p.active);
        }
    }
}

function migrateJsonData() {
    if (!fs.existsSync(dataPath)) return;
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const existingUsers = database.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    if (existingUsers > 0 || !data.users?.length) return;

    const insertUser = database.prepare(`
        INSERT OR IGNORE INTO users (id, name, email, password_hash, phone, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const user of data.users) {
        insertUser.run(user.id, user.name, user.email.toLowerCase(), user.passwordHash, user.phone || '', new Date().toISOString());
    }
}

initializeDatabase();
seedDatabase();
migrateJsonData();

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash) return false;
    if (storedHash.startsWith('scrypt:')) {
        const [, salt, hash] = storedHash.split(':');
        if (!salt || !hash) return false;
        const derived = crypto.scryptSync(password, salt, 64).toString('hex');
        return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(derived, 'hex'));
    }
    // Legacy SHA-256 compatibility
    const sha = crypto.createHash('sha256').update(password).digest('hex');
    return storedHash === sha;
}

function createSession(userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const now = new Date();
    const expires = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
    database.prepare(`
        INSERT INTO sessions (token, user_id, created_at, expires_at)
        VALUES (?, ?, ?, ?)
    `).run(token, userId, now.toISOString(), expires.toISOString());
    return token;
}

function sanitizeUser(userRow) {
    return {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        phone: userRow.phone || ''
    };
}

function getBearerToken(req) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) return header.slice(7).trim();
    return req.headers['x-session-token'] || null;
}

function attachUser(req, _res, next) {
    req.user = null;
    req.sessionToken = null;
    const token = getBearerToken(req);
    if (!token) return next();

    const row = database.prepare(`
        SELECT u.id, u.name, u.email, u.phone, s.token, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
    `).get(token);

    if (!row) return next();
    if (new Date(row.expires_at).getTime() <= Date.now()) {
        database.prepare('DELETE FROM sessions WHERE token = ?').run(token);
        return next();
    }

    req.user = sanitizeUser(row);
    req.sessionToken = row.token;
    next();
}

function requireAuth(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ error: 'Please sign in to continue.' });
    }
    next();
}

function calculatePromo(codeInput, subtotal) {
    if (!codeInput) {
        return { promoCode: null, discount: 0, deliveryFee: DELIVERY_FEE, message: null };
    }
    const normalized = String(codeInput).trim().toUpperCase();
    const promo = database.prepare('SELECT * FROM promo_codes WHERE code = ? AND active = 1').get(normalized);
    if (!promo) {
        return { error: `Invalid promo code "${normalized}". Try SAVE20, WELCOME10, FLAT50, or FREEDEL.` };
    }
    if (subtotal < promo.min_order) {
        return { error: `Promo code ${promo.code} requires a minimum subtotal of ₹${promo.min_order}.` };
    }

    let discount = 0;
    let deliveryFee = DELIVERY_FEE;

    if (promo.discount_type === 'percent') {
        discount = Math.round((subtotal * promo.discount_value) / 100);
        if (promo.max_discount != null) {
            discount = Math.min(discount, promo.max_discount);
        }
    } else if (promo.discount_type === 'flat') {
        discount = Math.min(promo.discount_value, subtotal);
    } else if (promo.discount_type === 'free_delivery') {
        deliveryFee = 0;
        discount = 0;
    }

    return {
        promoCode: promo.code,
        discount,
        deliveryFee,
        description: promo.description,
        message: `Promo ${promo.code} applied! ${promo.description}`
    };
}

function groupOrders(rows) {
    return rows.reduce((result, row) => {
        let order = result.find(item => item.id === row.id);
        if (!order) {
            order = {
                id: row.id,
                userId: row.user_id,
                customer: {
                    name: row.customer_name,
                    phone: row.customer_phone,
                    address: row.customer_address,
                    apt: row.customer_apt
                },
                paymentMethod: row.payment_method,
                promoCode: row.promo_code || null,
                subtotal: row.subtotal,
                deliveryFee: row.delivery_fee,
                discount: row.discount || 0,
                total: row.total,
                status: row.status,
                createdAt: row.created_at,
                items: []
            };
            result.push(order);
        }
        if (row.item_id !== null) {
            order.items.push({
                id: row.item_id,
                name: row.item_name,
                price: row.item_price,
                qty: row.quantity
            });
        }
        return result;
    }, []);
}

// Allow local static previews (such as VS Code Live Server) to use the API
// hosted by this same development server on port 8000.
app.use((req, res, next) => {
    const origin = req.headers.origin || '';
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
        if (req.method === 'OPTIONS') return res.sendStatus(204);
    }
    next();
});

app.use(express.json());
app.use(attachUser);

// Block direct HTTP access to server source, database, and config files
app.use((req, res, next) => {
    const blocked = ['/server.js', '/package.json', '/package-lock.json', '/data.json', '/quickbite.db', '/quickbite.db-wal', '/quickbite.db-shm'];
    if (blocked.includes(req.path.toLowerCase()) || req.path.toLowerCase().endsWith('.db')) {
        return res.status(403).json({ error: 'Access denied.' });
    }
    next();
});

app.use(express.static(__dirname));

// Health check
app.get('/api/health', (_req, res) => {
    const check = database.prepare('SELECT 1 AS ok').get();
    const restaurantCount = database.prepare('SELECT COUNT(*) AS count FROM restaurants').get().count;
    const menuCount = database.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;
    res.json({
        ok: check?.ok === 1,
        database: 'connected',
        restaurants: restaurantCount,
        menuItems: menuCount
    });
});

// Auth: Sign Up
app.post('/api/auth/signup', (req, res) => {
    const { name, email, password, phone } = req.body || {};
    if (!name?.trim() || !email?.trim() || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 4) {
        return res.status(400).json({ error: 'Password must be at least 4 characters.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = database.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const user = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        phone: (phone || '').trim(),
        createdAt: new Date().toISOString()
    };

    database.prepare(`
        INSERT INTO users (id, name, email, password_hash, phone, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(user.id, user.name, user.email, hashPassword(password), user.phone, user.createdAt);

    const token = createSession(user.id);
    res.status(201).json({ user: sanitizeUser(user), token });
});

// Auth: Sign In
app.post('/api/auth/signin', (req, res) => {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = database.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);

    if (!user) {
        return res.status(401).json({ error: 'No account found for this email. Please create an account first.' });
    }
    if (!verifyPassword(password, user.password_hash)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Upgrade legacy sha256 hash transparently
    if (!user.password_hash.startsWith('scrypt:')) {
        database.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), user.id);
    }

    const token = createSession(user.id);
    res.json({ user: sanitizeUser(user), token });
});

// Auth: Current Session User
app.get('/api/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
});

// Auth: Sign Out
app.post('/api/auth/signout', (req, res) => {
    if (req.sessionToken) {
        database.prepare('DELETE FROM sessions WHERE token = ?').run(req.sessionToken);
    }
    res.json({ ok: true });
});

// Restaurants & Search
app.get('/api/restaurants', (req, res) => {
    const query = (req.query.q || '').trim().toLowerCase();
    let restaurants = database.prepare('SELECT * FROM restaurants ORDER BY id ASC').all();

    if (query) {
        const matchingSlugsFromMenu = new Set(
            database.prepare('SELECT DISTINCT restaurant_slug FROM menu_items WHERE LOWER(name) LIKE ?')
                .all(`%${query}%`)
                .map(row => row.restaurant_slug)
        );
        restaurants = restaurants.filter(r =>
            r.name.toLowerCase().includes(query) ||
            r.cuisine.toLowerCase().includes(query) ||
            r.badge.toLowerCase().includes(query) ||
            matchingSlugsFromMenu.has(r.slug)
        );
    }

    const favoriteSlugs = req.user
        ? new Set(
            database.prepare('SELECT restaurant_slug FROM favorites WHERE user_id = ?')
                .all(req.user.id)
                .map(row => row.restaurant_slug)
        )
        : new Set();

    res.json({
        restaurants: restaurants.map(r => ({
            slug: r.slug,
            name: r.name,
            cuisine: r.cuisine,
            rating: r.rating,
            deliveryTime: r.delivery_time,
            badge: r.badge,
            badgeClass: r.badge_class,
            img: r.image_url,
            isFavorite: favoriteSlugs.has(r.slug)
        }))
    });
});

// Restaurant Menu
app.get('/api/restaurants/:slug/menu', (req, res) => {
    const restaurant = database.prepare('SELECT * FROM restaurants WHERE slug = ?').get(req.params.slug);
    if (!restaurant) {
        return res.status(404).json({ error: 'Restaurant not found.' });
    }

    const items = database.prepare(`
        SELECT id, name, price, image_url AS img, is_available
        FROM menu_items
        WHERE restaurant_slug = ? AND is_available = 1
        ORDER BY id ASC
    `).all(restaurant.slug);

    let isFavorite = false;
    if (req.user) {
        const fav = database.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND restaurant_slug = ?')
            .get(req.user.id, restaurant.slug);
        isFavorite = Boolean(fav);
    }

    res.json({
        restaurant: {
            slug: restaurant.slug,
            name: restaurant.name,
            cuisine: restaurant.cuisine,
            rating: restaurant.rating,
            deliveryTime: restaurant.delivery_time,
            badge: restaurant.badge,
            img: restaurant.image_url,
            isFavorite
        },
        items
    });
});

// Offers & Promo Validation
app.get('/api/offers', (_req, res) => {
    const offers = database.prepare('SELECT * FROM promo_codes WHERE active = 1 ORDER BY min_order ASC').all();
    res.json({
        offers: offers.map(o => ({
            code: o.code,
            discountType: o.discount_type,
            discountValue: o.discount_value,
            maxDiscount: o.max_discount,
            minOrder: o.min_order,
            description: o.description
        }))
    });
});

app.post('/api/promo/validate', (req, res) => {
    const { code, subtotal } = req.body || {};
    const numericSubtotal = Number(subtotal || 0);
    if (!code?.trim()) {
        return res.status(400).json({ error: 'Please enter a promo code.' });
    }
    const result = calculatePromo(code, numericSubtotal);
    if (result.error) {
        return res.status(400).json({ error: result.error });
    }
    const total = Math.max(0, numericSubtotal + result.deliveryFee - result.discount);
    res.json({
        valid: true,
        promo: {
            code: result.promoCode,
            discount: result.discount,
            deliveryFee: result.deliveryFee,
            total,
            description: result.description,
            message: result.message
        }
    });
});

// Orders: Create
app.post('/api/orders', (req, res) => {
    const { userId, customer, items, paymentMethod, promoCode, saveAddress } = req.body || {};
    if (!customer?.name?.trim() || !customer?.phone?.trim() || !customer?.address?.trim() || !customer?.apt?.trim() || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Customer details and cart items are required.' });
    }

    // Resolve user safely so invalid/stale userId never violates FOREIGN KEY
    let resolvedUserId = req.user?.id || null;
    if (!resolvedUserId && userId) {
        const existingUser = database.prepare('SELECT id FROM users WHERE id = ?').get(userId);
        resolvedUserId = existingUser ? existingUser.id : null;
    }

    // Validate items against database menu_items for authoritative prices
    const lookupItem = database.prepare('SELECT id, name, price FROM menu_items WHERE id = ?');
    const validatedItems = [];
    for (const rawItem of items) {
        const qty = Number(rawItem.qty);
        if (!Number.isInteger(qty) || qty < 1) {
            return res.status(400).json({ error: 'Invalid item quantity in cart.' });
        }
        const dbItem = lookupItem.get(Number(rawItem.id));
        if (!dbItem) {
            return res.status(400).json({ error: `Menu item #${rawItem.id} not found.` });
        }
        validatedItems.push({
            id: dbItem.id,
            name: dbItem.name,
            price: dbItem.price,
            qty
        });
    }

    const subtotal = validatedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const promoResult = calculatePromo(promoCode, subtotal);
    if (promoResult.error) {
        return res.status(400).json({ error: promoResult.error });
    }

    const order = {
        id: `QB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: resolvedUserId,
        customer: {
            name: customer.name.trim(),
            phone: customer.phone.trim(),
            address: customer.address.trim(),
            apt: customer.apt.trim()
        },
        items: validatedItems,
        paymentMethod: paymentMethod || 'card',
        promoCode: promoResult.promoCode,
        subtotal,
        deliveryFee: promoResult.deliveryFee,
        discount: promoResult.discount,
        total: Math.max(0, subtotal + promoResult.deliveryFee - promoResult.discount),
        status: 'confirmed',
        createdAt: new Date().toISOString()
    };

    const insertOrder = database.prepare(`
        INSERT INTO orders (
            id, user_id, customer_name, customer_phone, customer_address, customer_apt,
            payment_method, promo_code, subtotal, delivery_fee, discount, total, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertItem = database.prepare(`
        INSERT INTO order_items (order_id, item_id, name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
    `);

    database.exec('BEGIN');
    try {
        insertOrder.run(
            order.id,
            order.userId,
            order.customer.name,
            order.customer.phone,
            order.customer.address,
            order.customer.apt,
            order.paymentMethod,
            order.promoCode,
            order.subtotal,
            order.deliveryFee,
            order.discount,
            order.total,
            order.status,
            order.createdAt
        );
        for (const item of validatedItems) {
            insertItem.run(order.id, item.id, item.name, item.price, item.qty);
        }

        if (saveAddress && resolvedUserId) {
            const addrCount = database.prepare('SELECT COUNT(*) AS count FROM saved_addresses WHERE user_id = ?').get(resolvedUserId).count;
            database.prepare(`
                INSERT INTO saved_addresses (id, user_id, label, full_name, phone, address, apt, is_default, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
                crypto.randomUUID(),
                resolvedUserId,
                'Delivery',
                order.customer.name,
                order.customer.phone,
                order.customer.address,
                order.customer.apt,
                addrCount === 0 ? 1 : 0,
                order.createdAt
            );
        }

        database.exec('COMMIT');
    } catch (error) {
        database.exec('ROLLBACK');
        throw error;
    }

    res.status(201).json({ order });
});

// Orders: List
app.get('/api/orders', (req, res) => {
    const filterUserId = req.user?.id || req.query.userId || null;
    const rows = database.prepare(`
        SELECT o.*, oi.item_id, oi.name AS item_name, oi.price AS item_price, oi.quantity
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE (? IS NULL OR o.user_id = ?)
        ORDER BY o.created_at DESC
    `).all(filterUserId, filterUserId);

    res.json({ orders: groupOrders(rows) });
});

// Orders: Cancel
app.patch('/api/orders/:id/cancel', requireAuth, (req, res) => {
    const order = database.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
    }
    if (order.status !== 'confirmed') {
        return res.status(400).json({ error: `Cannot cancel order in "${order.status}" status.` });
    }
    database.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(order.id);
    res.json({ ok: true, id: order.id, status: 'cancelled' });
});

// Saved Addresses
app.get('/api/addresses', requireAuth, (req, res) => {
    const addresses = database.prepare(`
        SELECT id, label, full_name AS fullName, phone, address, apt, is_default AS isDefault, created_at AS createdAt
        FROM saved_addresses
        WHERE user_id = ?
        ORDER BY is_default DESC, created_at DESC
    `).all(req.user.id);
    res.json({ addresses: addresses.map(a => ({ ...a, isDefault: Boolean(a.isDefault) })) });
});

app.post('/api/addresses', requireAuth, (req, res) => {
    const { label, fullName, phone, address, apt, isDefault } = req.body || {};
    if (!fullName?.trim() || !phone?.trim() || !address?.trim() || !apt?.trim()) {
        return res.status(400).json({ error: 'Full name, phone, address, and apartment/house number are required.' });
    }

    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const existingCount = database.prepare('SELECT COUNT(*) AS count FROM saved_addresses WHERE user_id = ?').get(req.user.id).count;
    const makeDefault = isDefault || existingCount === 0 ? 1 : 0;

    database.exec('BEGIN');
    try {
        if (makeDefault) {
            database.prepare('UPDATE saved_addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
        }
        database.prepare(`
            INSERT INTO saved_addresses (id, user_id, label, full_name, phone, address, apt, is_default, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, req.user.id, (label || 'Home').trim(), fullName.trim(), phone.trim(), address.trim(), apt.trim(), makeDefault, createdAt);
        database.exec('COMMIT');
    } catch (error) {
        database.exec('ROLLBACK');
        throw error;
    }

    res.status(201).json({
        address: {
            id,
            label: (label || 'Home').trim(),
            fullName: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            apt: apt.trim(),
            isDefault: Boolean(makeDefault),
            createdAt
        }
    });
});

app.patch('/api/addresses/:id/default', requireAuth, (req, res) => {
    const addr = database.prepare('SELECT id FROM saved_addresses WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!addr) return res.status(404).json({ error: 'Address not found.' });

    database.exec('BEGIN');
    try {
        database.prepare('UPDATE saved_addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
        database.prepare('UPDATE saved_addresses SET is_default = 1 WHERE id = ?').run(addr.id);
        database.exec('COMMIT');
    } catch (error) {
        database.exec('ROLLBACK');
        throw error;
    }
    res.json({ ok: true });
});

app.delete('/api/addresses/:id', requireAuth, (req, res) => {
    const result = database.prepare('DELETE FROM saved_addresses WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Address not found.' });
    res.json({ ok: true });
});

// Favorites
app.get('/api/favorites', requireAuth, (req, res) => {
    const favorites = database.prepare(`
        SELECT r.slug, r.name, r.cuisine, r.rating, r.delivery_time AS deliveryTime, r.badge, r.image_url AS img
        FROM favorites f
        JOIN restaurants r ON r.slug = f.restaurant_slug
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC
    `).all(req.user.id);
    res.json({ favorites });
});

app.post('/api/favorites/:slug', requireAuth, (req, res) => {
    const restaurant = database.prepare('SELECT slug FROM restaurants WHERE slug = ?').get(req.params.slug);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found.' });

    database.prepare(`
        INSERT OR IGNORE INTO favorites (user_id, restaurant_slug, created_at)
        VALUES (?, ?, ?)
    `).run(req.user.id, restaurant.slug, new Date().toISOString());

    res.status(201).json({ ok: true, slug: restaurant.slug, isFavorite: true });
});

app.delete('/api/favorites/:slug', requireAuth, (req, res) => {
    database.prepare('DELETE FROM favorites WHERE user_id = ? AND restaurant_slug = ?').run(req.user.id, req.params.slug);
    res.json({ ok: true, slug: req.params.slug, isFavorite: false });
});

// Support Tickets
app.get('/api/support', requireAuth, (req, res) => {
    const tickets = database.prepare(`
        SELECT id, subject, message, status, created_at AS createdAt
        FROM support_tickets
        WHERE user_id = ?
        ORDER BY created_at DESC
    `).all(req.user.id);
    res.json({ tickets });
});

app.post('/api/support', (req, res) => {
    const { name, email, subject, message } = req.body || {};
    const resolvedName = (req.user?.name || name || '').trim();
    const resolvedEmail = (req.user?.email || email || '').trim();
    if (!resolvedName || !resolvedEmail || !subject?.trim() || !message?.trim()) {
        return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    }

    const ticket = {
        id: `SUP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        userId: req.user?.id || null,
        name: resolvedName,
        email: resolvedEmail,
        subject: subject.trim(),
        message: message.trim(),
        status: 'open',
        createdAt: new Date().toISOString()
    };

    database.prepare(`
        INSERT INTO support_tickets (id, user_id, name, email, subject, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(ticket.id, ticket.userId, ticket.name, ticket.email, ticket.subject, ticket.message, ticket.status, ticket.createdAt);

    res.status(201).json({ ticket });
});

// Safe Database Viewer (JSON + HTML UI at /db-view)
app.get('/api/db-view', (_req, res) => {
    const tables = database.prepare(`
        SELECT name FROM sqlite_master
        WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name ASC
    `).all().map(r => r.name);

    const redactedColumns = new Set(['password_hash', 'token']);
    const result = {};

    for (const table of tables) {
        const columns = database.prepare(`PRAGMA table_info("${table}")`).all().map(c => c.name);
        const count = database.prepare(`SELECT COUNT(*) AS count FROM "${table}"`).get().count;
        const rawRows = database.prepare(`SELECT * FROM "${table}" LIMIT 200`).all();
        const rows = rawRows.map(row => {
            const safeRow = {};
            for (const col of columns) {
                safeRow[col] = redactedColumns.has(col) ? '[REDACTED]' : row[col];
            }
            return safeRow;
        });
        result[table] = { count, columns, rows };
    }

    res.json({ database: 'quickbite.db', tables: result });
});

app.get('/db-view', (_req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Munchly | SQLite Database Viewer</title>
    <style>
        * { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        body { margin: 0; background: #f5f6fa; color: #2f3542; }
        header { background: #fff; padding: 16px 5%; box-shadow: 0 2px 10px rgba(0,0,0,0.08); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        header h1 { margin: 0; font-size: 1.4rem; color: #0d9488; }
        .actions { display: flex; gap: 10px; }
        .btn { padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; text-decoration: none; font-size: 0.9rem; }
        .btn-primary { background: #0d9488; color: #fff; }
        .btn-secondary { background: #eef0f4; color: #2f3542; }
        main { max-width: 1200px; margin: 24px auto; padding: 0 20px; }
        .tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
        .tab { background: #fff; border: 2px solid #e6e8ec; padding: 8px 14px; border-radius: 10px; cursor: pointer; font-weight: 600; color: #2f3542; display: flex; align-items: center; gap: 8px; }
        .tab.active { border-color: #0d9488; background: #eef6f5; color: #0d9488; }
        .count { background: #f1f2f6; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; }
        .tab.active .count { background: #0d9488; color: #fff; }
        .card { background: #fff; border-radius: 14px; box-shadow: 0 4px 15px rgba(0,0,0,0.06); overflow: hidden; }
        .card-head { padding: 16px 20px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
        .table-wrap { overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
        th, td { text-align: left; padding: 11px 14px; border-bottom: 1px solid #f1f2f6; white-space: nowrap; max-width: 320px; overflow: hidden; text-overflow: ellipsis; }
        th { background: #fafafa; color: #57606f; font-weight: 700; }
        tr:hover td { background: #fcfcfd; }
        .empty { padding: 40px; text-align: center; color: #747d8c; }
    </style>
</head>
<body>
    <header>
        <h1>Munchly • SQLite Database Viewer (quickbite.db)</h1>
        <div class="actions">
            <button class="btn btn-primary" onclick="loadDb()">Refresh Data</button>
            <a class="btn btn-secondary" href="/">Back to App</a>
        </div>
    </header>
    <main>
        <div class="tabs" id="tabs"></div>
        <div id="tables-container"></div>
    </main>
    <script>
        let dbData = {};
        let activeTable = '__ALL__';

        function esc(v) {
            return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        }

        function renderTableCard(name, info) {
            let bodyHtml = '<div class="empty">No rows in this table yet.</div>';
            if (info.rows.length) {
                const thead = '<tr>' + info.columns.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr>';
                const tbody = info.rows.map(row =>
                    '<tr>' + info.columns.map(c => '<td title="' + esc(row[c]) + '">' + esc(row[c] === null ? 'NULL' : row[c]) + '</td>').join('') + '</tr>'
                ).join('');
                bodyHtml = '<table><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>';
            }
            return '<div class="card" style="margin-bottom: 20px;">' +
                '<div class="card-head"><strong>Table: ' + esc(name) + '</strong><span style="color:#747d8c; font-size:0.9rem;">' + info.count + ' row(s)</span></div>' +
                '<div class="table-wrap">' + bodyHtml + '</div>' +
                '</div>';
        }

        function render() {
            const names = Object.keys(dbData);
            if (!names.length) return;
            if (activeTable !== '__ALL__' && !dbData[activeTable]) activeTable = '__ALL__';

            const totalRows = names.reduce((sum, n) => sum + dbData[n].count, 0);
            const allTab = '<button class="tab ' + (activeTable === '__ALL__' ? 'active' : '') + '" onclick="selectTable(\\'__ALL__\\')">All Tables <span class="count">' + totalRows + '</span></button>';
            const tableTabs = names.map(name =>
                '<button class="tab ' + (name === activeTable ? 'active' : '') + '" onclick="selectTable(\\'' + esc(name) + '\\')">' +
                esc(name) + ' <span class="count">' + dbData[name].count + '</span></button>'
            ).join('');
            document.getElementById('tabs').innerHTML = allTab + tableTabs;

            const targets = activeTable === '__ALL__' ? names : [activeTable];
            document.getElementById('tables-container').innerHTML = targets.map(name => renderTableCard(name, dbData[name])).join('');
        }

        window.selectTable = function(name) {
            activeTable = name;
            render();
        };

        async function loadDb() {
            const res = await fetch('/api/db-view');
            const json = await res.json();
            dbData = json.tables || {};
            render();
        }

        loadDb();
    </script>
</body>
</html>`);
});

// JSON 404 for unknown API routes
app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
});

// Global JSON error handler (handles malformed JSON and unexpected errors)
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    console.error('Unhandled server error:', err);
    if (req.path.startsWith('/api')) {
        return res.status(500).json({ error: 'Internal server error. Please try again.' });
    }
    next(err);
});

app.listen(port, () => {
    console.log(`Munchly backend running at http://localhost:${port}`);
});
