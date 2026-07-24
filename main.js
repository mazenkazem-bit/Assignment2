const path = require('path');
const fs = require('fs');
const fsPromises = require('fs/promises');
const EventEmitter = require('events');
const os = require('os');
const zlib = require('zlib');
const { pipeline } = require('stream');

// 1
function getPathAndDir() {
  return { File: __filename, Dir: __dirname };
}

// 2
function getFileName(filePath) {
  return path.basename(filePath);
}

// 3
function buildPath(pathObj) {
  return path.format(pathObj);
}

// 4
function getExtension(filePath) {
  return path.extname(filePath);
}

// 5
function parseFilePath(filePath) {
  const parsed = path.parse(filePath);
  return { Name: parsed.name, Ext: parsed.ext };
}

// 6
function isAbsolutePath(filePath) {
  return path.isAbsolute(filePath);
}

// 7
function joinSegments(...segments) {
  return path.join(...segments);
}

// 8
function resolveToAbsolute(relativePath) {
  return path.resolve(relativePath);
}

// 9
function joinTwoPaths(path1, path2) {
  return path.join(path1, path2);
}

// 10
function deleteFileAsync(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) return console.error(err);
    console.log(`The ${path.basename(filePath)} is deleted.`);
  });
}

// 11
function createFolderSync(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return "Success";
}

// 12
function setupStartListener() {
  const emitter = new EventEmitter();
  emitter.on('start', () => {
    console.log("Welcome event triggered!");
  });
  return emitter;
}

// 13
function setupLoginListener() {
  const emitter = new EventEmitter();
  emitter.on('login', (username) => {
    console.log(`User logged in: ${username}`);
  });
  return emitter;
}

// 14
function readFileSyncAndLog(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log(`the file content => "${content}"`);
}

// 15
function writeAsync(filePath, content) {
  fs.writeFile(filePath, content, 'utf8', (err) => {
    if (err) console.error(err);
  });
}

// 16
function checkDirectoryExists(dirPath) {
  return fs.existsSync(dirPath);
}

// 17
function getOSInfo() {
  return { Platform: os.platform(), Arch: os.arch() };
}

// 18
function readFileChunks(filePath) {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  stream.on('data', (chunk) => {
    console.log(chunk);
  });
}

// 19
function copyFileWithStreams(src, dest) {
  const readable = fs.createReadStream(src);
  const writable = fs.createWriteStream(dest);
  readable.pipe(writable);
  writable.on('finish', () => {
    console.log("File copied using streams");
  });
}

// 20
function compressFile(src, dest) {
  const readStream = fs.createReadStream(src);
  const gzipStream = zlib.createGzip();
  const writeStream = fs.createWriteStream(dest);

  pipeline(readStream, gzipStream, writeStream, (err) => {
    if (err) console.error(err);
  });
}