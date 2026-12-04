const cloudinary = require('cloudinary').v2;
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const allowedMimeTypes = new Set([
  'image/jpeg', 'image/png', 'image/webp',
  'video/mp4', 'video/quicktime', 'video/webm',
  'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4',
  'audio/wav', 'audio/aac'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 8, fields: 20, fieldSize: 100 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new Error('Unsupported evidence format. Use JPG, PNG, WEBP, MP4, MOV, WEBM, MP3, WAV, OGG or AAC.'));
    }
    callback(null, true);
  }
});

const startsWith = (buffer, bytes) =>
  buffer.length >= bytes.length && bytes.every((byte, index) => buffer[index] === byte);

const hasFtyp = buffer =>
  buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp';

const detectAllowedType = (buffer) => {
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (hasFtyp(buffer)) return 'video/mp4';
  if (startsWith(buffer, [0x1a, 0x45, 0xdf, 0xa3])) return 'video/webm';
  if (startsWith(buffer, [0x52, 0x49, 0x46, 0x46]) &&
      buffer.length >= 12 && buffer.toString('ascii', 8, 12) === 'WAVE') return 'audio/wav';
  if (startsWith(buffer, [0x4f, 0x67, 0x67, 0x53])) return 'audio/ogg';
  if (buffer.length >= 3 && buffer.toString('ascii', 0, 3) === 'ID3') return 'audio/mpeg';
  if (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xf6) === 0xf0) return 'audio/aac';
  if (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0) return 'audio/mpeg';
  return null;
};

const uploadBuffer = (buffer, resourceType) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({
    folder: 'nagrik/complaints',
    resource_type: resourceType
  }, (error, result) => {
    if (error) return reject(error);
    resolve(result);
  });
  stream.end(buffer);
});

const uploadToCloudinary = async (req, res, next) => {
  const files = req.files || {};
  const allFiles = Object.values(files).flat();

  // Validate every file before uploading any of them.
  for (const file of allFiles) {
    const detectedType = detectAllowedType(file.buffer);
    const compatibleContainer =
      detectedType === 'video/mp4' &&
      ['video/mp4', 'video/quicktime', 'audio/mp4'].includes(file.mimetype);
    const compatibleWebm =
      detectedType === 'video/webm' &&
      ['video/webm', 'audio/webm'].includes(file.mimetype);

    if (!detectedType || (!compatibleContainer && !compatibleWebm && detectedType !== file.mimetype)) {
      return res.status(400).json({
        message: `File "${file.originalname}" does not match an allowed file format.`
      });
    }
  }

  const uploaded = [];
  try {
    for (const [fieldName, fieldFiles] of Object.entries(files)) {
      for (const file of fieldFiles) {
        const resourceType = fieldName === 'images' ? 'image' : 'video';
        const result = await uploadBuffer(file.buffer, resourceType);
        file.path = result.secure_url;
        file.filename = result.public_id;
        uploaded.push({ publicId: result.public_id, resourceType });
        delete file.buffer;
      }
    }
    return next();
  } catch (error) {
    await Promise.all(uploaded.map(item =>
      cloudinary.uploader.destroy(item.publicId, { resource_type: item.resourceType }).catch(() => null)
    ));
    console.error('Evidence upload error:', error);
    return res.status(502).json({ message: 'Evidence upload failed. Please try again.' });
  }
};

module.exports = { upload, uploadToCloudinary, cloudinary };
