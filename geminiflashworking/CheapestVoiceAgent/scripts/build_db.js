const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { pipeline } = require('@xenova/transformers');

// Configuration
const DATA_DIR = path.join(__dirname, '../SQLData');
const DB_PATH = path.join(__dirname, '../public/db/rag.sqlite');
const FILES_TO_PROCESS = [
    'comprehensive_ngo_database.json',
    // 'comprehensive_ngo_database_others.json' // Uncomment to process the large file (warning: slow)
];

async function main() {
    console.log('Starting DB Build...');

    // 1. Initialize DB
    if (fs.existsSync(DB_PATH)) {
        fs.unlinkSync(DB_PATH); // Rebuild from scratch
    }
    const db = new sqlite3.Database(DB_PATH);

    db.serialize(() => {
        db.run(`
            CREATE TABLE IF NOT EXISTS ngos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_code TEXT,
                name TEXT,
                description TEXT,
                country TEXT,
                region TEXT,
                address TEXT,
                email TEXT,
                website TEXT,
                sdgs TEXT,
                full_text TEXT,
                embedding TEXT -- JSON string of float array
            )
        `);
    });

    // 2. Initialize Embedding Model
    console.log('Loading embedding model (Xenova/bge-small-en-v1.5)...');
    const extractor = await pipeline('feature-extraction', 'Xenova/bge-small-en-v1.5');

    // 3. Process Files
    let totalInserted = 0;

    for (const file of FILES_TO_PROCESS) {
        const filePath = path.join(DATA_DIR, file);
        if (!fs.existsSync(filePath)) {
            console.warn(`File not found: ${filePath}`);
            continue;
        }

        console.log(`Processing ${file}...`);
        const rawData = fs.readFileSync(filePath, 'utf-8');
        const json = JSON.parse(rawData);
        const profiles = json.profiles || [];

        console.log(`Found ${profiles.length} profiles in ${file}.`);

        const stmt = db.prepare(`
            INSERT INTO ngos (
                profile_code, name, description, country, region, address, email, website, sdgs, full_text, embedding
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const profile of profiles) {
            const org = profile.organization || {};
            const loc = profile.location || {};
            const mission = profile.mission || {};
            const contacts = profile.contacts || {};

            const name = org.name || 'Unknown NGO';
            const description = mission.description || '';
            const country = loc.country || '';
            const region = loc.region || '';
            const address = loc.address || '';
            const email = contacts.email || '';
            const website = contacts.website || '';
            const sdgs = JSON.stringify(profile.sdgs || []);

            // Create a rich text representation for embedding
            const fullText = `
                Name: ${name}
                Mission: ${description}
                Location: ${country}, ${address}
                SDGs: ${(profile.sdgs || []).join(', ')}
            `.trim();

            // Generate Embedding
            let embeddingJson = '[]';
            try {
                const output = await extractor(fullText, { pooling: 'mean', normalize: true });
                const embedding = Array.from(output.data);
                embeddingJson = JSON.stringify(embedding);
            } catch (err) {
                console.error(`Error generating embedding for ${name}:`, err.message);
            }

            stmt.run(
                profile.profileCode,
                name,
                description,
                country,
                region,
                address,
                email,
                website,
                sdgs,
                fullText,
                embeddingJson
            );

            totalInserted++;
            if (totalInserted % 10 === 0) process.stdout.write('.');
        }
        stmt.finalize();
        console.log('\nFile processed.');
    }

    db.close();
    console.log(`\nDatabase built successfully with ${totalInserted} records at ${DB_PATH}`);
}

main().catch(console.error);
