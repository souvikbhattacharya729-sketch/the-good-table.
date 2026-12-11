const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const getDataDir = () => process.env.DATA_DIR || path.join(__dirname, '..', 'data');

// Serializes writes per collection file to prevent concurrent write corruption
const writeQueues = new Map();

const getFilePath = (collection) => path.join(getDataDir(), `${collection}.json`);

const ensureCollectionFile = async (collection) => {
  const dir = getDataDir();
  if (!fs.existsSync(dir)) {
    await fsp.mkdir(dir, { recursive: true });
  }
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    await fsp.writeFile(filePath, '[]\n', 'utf8');
  }
  return filePath;
};

const readCollection = async (collection) => {
  const filePath = await ensureCollectionFile(collection);
  const raw = await fsp.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
};

const writeCollection = (collection, data) => {
  const prev = writeQueues.get(collection) || Promise.resolve();
  const next = prev.then(async () => {
    const filePath = await ensureCollectionFile(collection);
    const tmpPath = `${filePath}.tmp`;
    await fsp.writeFile(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await fsp.rename(tmpPath, filePath);
  });
  writeQueues.set(
    collection,
    next.catch(() => {})
  );
  return next;
};

const generateId = () => crypto.randomBytes(12).toString('hex');

const connectDB = async () => {
  const dir = getDataDir();
  await Promise.all([
    ensureCollectionFile('users'),
    ensureCollectionFile('tables'),
    ensureCollectionFile('reservations'),
  ]);
  console.log(`JSON file storage initialized at: ${dir}`);
};

module.exports = {
  connectDB,
  readCollection,
  writeCollection,
  generateId,
  getDataDir,
};
