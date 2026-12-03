const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isVideo = file.mimetype.startsWith('video');
    const isAudio = file.mimetype.startsWith('audio');
    return {
      folder: 'nagrik/complaints',
      resource_type: isVideo || isAudio ? 'video' : 'image',
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov', 'webm', 'mp3', 'wav', 'ogg', 'm4a', 'aac'],
    };
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024, files: 8 },
  fileFilter: (req, file, callback) => {
    const allowed = /^(image\/(jpeg|png|webp)|video\/(mp4|quicktime|webm)|audio\/(webm|ogg|mpeg|mp4|wav|aac))$/i;
    if (!allowed.test(file.mimetype)) {
      return callback(new Error('Unsupported evidence format. Use JPG, PNG, WEBP, MP4, MOV, WEBM, MP3, WAV or OGG.'));
    }
    callback(null, true);
  }
});

module.exports = { upload, cloudinary };