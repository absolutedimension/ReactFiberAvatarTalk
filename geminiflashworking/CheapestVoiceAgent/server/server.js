const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../env/.env') });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
// Apply COEP headers conditionally - only for SQLite WASM files
app.use((req, res, next) => {
    // Only apply strict headers to SQLite WASM files
    if (req.path.includes('sqlite3') || req.path.includes('.wasm')) {
        res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
        res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    }
    next();
});
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Routes
const chatRouter = require('./chat');
const sttRouter = require('./stt');

app.use('/chat', chatRouter);
app.use('/stt', sttRouter);

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start server
// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
