import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../../database.sqlite');

async function migrate() {
    const db = await open({
        filename: dbPath,
        driver: sqlite3.Database,
    });

    console.log('Running migrations...');

    const columns = [
        { name: 'password_hash', type: 'TEXT' },
        { name: 'name', type: 'TEXT' },
        { name: 'subscription_tier', type: 'TEXT DEFAULT "free"' },
        { name: 'stripe_customer_id', type: 'TEXT' }
    ];

    for (const col of columns) {
        try {
            await db.exec(`ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`);
            console.log(`✅ Added column: ${col.name}`);
        } catch (e: any) {
            if (e.message.includes('duplicate column name')) {
                console.log(`ℹ️ Column already exists: ${col.name}`);
            } else {
                console.error(`❌ Error adding column ${col.name}:`, e.message);
            }
        }
    }

    await db.close();
    console.log('Migration finished.');
}

migrate();
