import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import crypto from 'node:crypto';

const DEFAULT_DIR = path.join(process.cwd(), 'data');
const DEFAULT_FILE = path.join(DEFAULT_DIR, 'roasts.json');
const TMP_FILE = path.join(os.tmpdir(), 'roasts.json');

// Use /tmp if in Vercel or explicitly read-only
let activeDbFile = process.env.VERCEL ? TMP_FILE : DEFAULT_FILE;
let inMemoryStore = [];
let isInitialized = false;
let writeQueue = Promise.resolve();

function withWriteLock(fn) {
    const run = writeQueue.then(fn, fn);
    writeQueue = run.catch(() => {});
    return run;
}

async function writeFileAtomic(filePath, content) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmpPath = `${filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
    try {
        await fs.writeFile(tmpPath, content, 'utf-8');
        await fs.rename(tmpPath, filePath);
    } catch (err) {
        await fs.unlink(tmpPath).catch(() => {});
        throw err;
    }
}

async function fileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function ensureDb() {
    if (isInitialized) return;

    try {
        // If activeDbFile is TMP_FILE (e.g. VERCEL), seed from DEFAULT_FILE if TMP doesn't exist yet
        if (activeDbFile === TMP_FILE) {
            const tmpExists = await fileExists(TMP_FILE);
            if (!tmpExists) {
                let initialContent = '[]';
                if (await fileExists(DEFAULT_FILE)) {
                    try {
                        initialContent = await fs.readFile(DEFAULT_FILE, 'utf-8');
                    } catch (e) {
                        // ignore default read error
                    }
                }
                try {
                    await writeFileAtomic(TMP_FILE, initialContent);
                } catch (e) {
                    console.warn('Failed to seed TMP_FILE:', e.message);
                }
            }
            isInitialized = true;
            return;
        }

        // Try ensuring default dir & file
        await fs.mkdir(DEFAULT_DIR, { recursive: true });
        if (!(await fileExists(DEFAULT_FILE))) {
            await writeFileAtomic(DEFAULT_FILE, JSON.stringify([], null, 2));
        }
        isInitialized = true;
    } catch (e) {
        if (e.code === 'EROFS' || e.code === 'EACCES') {
            console.warn(`Filesystem read-only at ${DEFAULT_FILE}, falling back to ${TMP_FILE}`);
            activeDbFile = TMP_FILE;
            isInitialized = false;
            return ensureDb();
        }
        console.warn('ensureDb warning:', e.message);
    }
}

export async function getRoasts() {
    try {
        await ensureDb();

        // 1. Try reading active file
        if (await fileExists(activeDbFile)) {
            const data = await fs.readFile(/*turbopackIgnore: true*/ activeDbFile, 'utf-8');
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) {
                inMemoryStore = parsed;
                return inMemoryStore;
            }
        }

        // 2. Fallback: if active is TMP_FILE and empty/missing, check DEFAULT_FILE
        if (activeDbFile !== DEFAULT_FILE && await fileExists(DEFAULT_FILE)) {
            const data = await fs.readFile(DEFAULT_FILE, 'utf-8');
            const parsed = JSON.parse(data);
            if (Array.isArray(parsed)) {
                inMemoryStore = parsed;
                return inMemoryStore;
            }
        }
    } catch (error) {
        console.warn('getRoasts failed reading from disk, using in-memory store:', error.message);
    }

    return inMemoryStore;
}

async function writeRoasts(roasts) {
    const content = JSON.stringify(roasts, null, 2);

    try {
        await writeFileAtomic(activeDbFile, content);
        inMemoryStore = roasts;
    } catch (err) {
        if ((err.code === 'EROFS' || err.code === 'EACCES') && activeDbFile !== TMP_FILE) {
            console.warn(`Write to ${activeDbFile} failed (${err.code}), switching to ${TMP_FILE}`);
            activeDbFile = TMP_FILE;
            try {
                await writeFileAtomic(TMP_FILE, content);
                inMemoryStore = roasts;
                return;
            } catch (tmpErr) {
                console.error(`Failed to write to fallback ${TMP_FILE}:`, tmpErr.message);
                throw tmpErr;
            }
        }
        console.error(`Failed to write to ${activeDbFile}:`, err.message);
        throw err;
    }
}

export async function getRoastById(id) {
    try {
        const roasts = await getRoasts();
        return roasts.find(r => r.id === id) || null;
    } catch (error) {
        console.error('getRoastById error:', error.message);
        return null;
    }
}

export async function saveRoast(roastData) {
    return withWriteLock(async () => {
        const roasts = await getRoasts();
        const newRoast = {
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
            ...roastData
        };

        const nextRoasts = [...roasts, newRoast];
        await writeRoasts(nextRoasts);
        return newRoast;
    });
}

export async function updateRoast(id, updatedFields) {
    return withWriteLock(async () => {
        const roasts = await getRoasts();
        const index = roasts.findIndex(r => r.id === id);
        if (index === -1) return null;

        const nextRoasts = roasts.slice();
        nextRoasts[index] = { ...roasts[index], ...updatedFields };
        await writeRoasts(nextRoasts);
        return nextRoasts[index];
    });
}
