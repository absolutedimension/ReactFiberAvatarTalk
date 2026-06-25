// import * as sqlJs from 'sql.js'
// const initSqlJs = sqlJs.default?.default || sqlJs.default || sqlJs
const initSqlJs = window.initSqlJs;

// const initSqlJs = () => Promise.resolve({})

let db = null
let cachedRows = []

export async function initDb(dbUrl = '/ngo_database.sqlite') {
    const SQL = await window.initSqlJs({
        locateFile: file => `/${file}`
    });

    try {
        const response = await fetch(dbUrl);
        const buffer = await response.arrayBuffer();
        const u8 = new Uint8Array(buffer);
        db = new SQL.Database(u8);
        console.log(`DB Loaded from ${dbUrl}`);
    } catch (e) {
        console.error("Failed to load DB file, creating empty DB", e);
        db = new SQL.Database();
    }

    // Create Tables (if they don't exist, though loading from file should have them)
    db.run(`
        CREATE TABLE IF NOT EXISTS ngos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            description TEXT,
            embedding BLOB
        );
    `);

    // CACHE TABLE
    db.run(`
        CREATE TABLE IF NOT EXISTS qa_cache (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question TEXT,
            answer TEXT,
            embedding BLOB,
            timestamp INTEGER
        );
    `);

    console.log("DB Initialized");
    return true;
}

// load rows into memory; expects table `items(id INTEGER, text TEXT, embedding BLOB)`
export async function loadAllRows() {
    if (!db) throw new Error('DB not initialized')

    // First check if the table exists and has the right columns
    // We'll try to select from a likely table name. If the user didn't specify, we might need to list tables first.
    // For now, let's assume a generic query or try to find the main table.

    let tableName = 'ngos'; // Changed to 'ngos' as per new initDb
    try {
        const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
        if (tables[0] && tables[0].values.length > 0) {
            // Just pick the first table that isn't sqlite_sequence
            const t = tables[0].values.find(v => v[0] !== 'sqlite_sequence');
            if (t) tableName = t[0];
        }
    } catch (e) {
        console.warn("Could not list tables, defaulting to 'items'");
    }

    console.log(`Loading rows from table: ${tableName}`);

    // Try to select text and embedding. If embedding doesn't exist, we'll just get text.
    let query = `SELECT * FROM ${tableName}`;

    const stmt = db.prepare(query)
    const rows = []
    while (stmt.step()) {
        const r = stmt.getAsObject()
        // embedding is a Uint8Array (blob) in SQL.js — decode to Float32Array if present
        let emb = null
        if (r.embedding) {
            const u8 = r.embedding
            // assume embedding stored as Float32 LE
            emb = new Float32Array(u8.buffer, u8.byteOffset, u8.byteLength / 4)
        }
        // Normalize keys to 'text' and 'embedding' if possible
        const text = r.text || r.content || r.description || JSON.stringify(r);

        rows.push({ id: r.id, text: text, embedding: emb, original: r })
    }
    stmt.free()
    cachedRows = rows
    return rows
}

export function getCachedRows() { return cachedRows }

// utils: simple text similarity fallback (TF-IDF) + vector cosine search

function cosine(a, b) {
    if (!a || !b) return -1
    let dot = 0, na = 0, nb = 0
    for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i] }
    return dot / Math.sqrt(na * nb + 1e-12)
}

// very naive tokenizer
function tokens(s) { return s.toLowerCase().match(/\w+/g) || [] }

export function computeSimilaritySearch(query, rows, k = 5) {
    // if rows contain embeddings AND we can compute query embedding in-browser, prefer vector search
    // but this template does not include a query-embedding model — so we fallback to a simple TF-IDF similarity

    // TF-IDF style: rank by shared tokens
    const qTokens = tokens(query)
    const scores = rows.map(r => {
        let score = 0
        const words = tokens(r.text)
        const set = new Set(words)
        for (const t of qTokens) if (set.has(t)) score += 1
        return { row: r, score }
    })
    scores.sort((a, b) => b.score - a.score)
    return scores.slice(0, k).map(s => s.row)
}
