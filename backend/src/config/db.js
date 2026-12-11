const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');

const BUNDLED_DATA_DIR = path.join(__dirname, '..', 'data');

const useBlobStorage = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN && !process.env.DATA_DIR);

let blobClient = null;
const getBlobClient = () => {
  if (!blobClient) {
    blobClient = require('@vercel/blob');
  }
  return blobClient;
};

const getDataDir = () => {
  if (process.env.DATA_DIR) return process.env.DATA_DIR;
  if (process.env.VERCEL) return path.join(os.tmpdir(), 'the-good-table-data');
  return BUNDLED_DATA_DIR;
};

// Serializes writes per collection to prevent concurrent overwrite races inside one process
const writeQueues = new Map();

const getFilePath = (collection) => path.join(getDataDir(), `${collection}.json`);
const getBlobPath = (collection) => `data/${collection}.json`;

const getInitialSeedRaw = async (collection) => {
  const bundledPath = path.join(BUNDLED_DATA_DIR, `${collection}.json`);
  if (fs.existsSync(bundledPath)) {
    return fsp.readFile(bundledPath, 'utf8');
  }
  return '[]\n';
};

const ensureCollectionFile = async (collection) => {
  const dir = getDataDir();
  if (!fs.existsSync(dir)) {
    await fsp.mkdir(dir, { recursive: true });
  }
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    const initialRaw = process.env.VERCEL ? await getInitialSeedRaw(collection) : '[]\n';
    await fsp.writeFile(filePath, initialRaw, 'utf8');
  }
  return filePath;
};

const readFromBlob = async (collection) => {
  const { get, put } = getBlobClient();
  const pathname = getBlobPath(collection);
  let result = await get(pathname, { access: 'private', useCache: false });

  if (!result) {
    const initialRaw = await getInitialSeedRaw(collection);
    try {
      await put(pathname, initialRaw, {
        access: 'private',
        allowOverwrite: false,
        addRandomSuffix: false,
        contentType: 'application/json',
      });
      const parsed = JSON.parse(initialRaw || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      result = await get(pathname, { access: 'private', useCache: false });
    }
  }

  if (!result || !result.stream) return [];
  const raw = await new Response(result.stream).text();
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
};

const writeToBlob = async (collection, data) => {
  const { put } = getBlobClient();
  const pathname = getBlobPath(collection);
  await put(pathname, `${JSON.stringify(data, null, 2)}\n`, {
    access: 'private',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
  });
};

const readCollection = async (collection) => {
  if (useBlobStorage()) {
    return readFromBlob(collection);
  }
  const filePath = await ensureCollectionFile(collection);
  const raw = await fsp.readFile(filePath, 'utf8');
  const parsed = JSON.parse(raw || '[]');
  return Array.isArray(parsed) ? parsed : [];
};

const writeCollection = (collection, data) => {
  const prev = writeQueues.get(collection) || Promise.resolve();
  const next = prev.then(async () => {
    if (useBlobStorage()) {
      await writeToBlob(collection, data);
      return;
    }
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
  if (useBlobStorage()) {
    await Promise.all([
      readFromBlob('users'),
      readFromBlob('tables'),
      readFromBlob('reservations'),
    ]);
    console.log('Shared Vercel Blob JSON storage initialized');
    return;
  }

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
