const { Storage } = require('@google-cloud/storage');
const path = require('path');
const fs = require('fs');

let storageClient;
const bucketName = process.env.GCS_BUCKET_NAME || 'campus-lost-id-photos';

try {
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    storageClient = new Storage();
  }
} catch (err) {
  console.log('GCS Storage initialized in fallback mode:', err.message);
}

// Ensure local uploads directory exists
const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Uploads a file buffer or local file path to GCS or local uploads directory
 */
async function uploadPhoto(file) {
  if (!file) return null;

  const fileName = `id_photos/${Date.now()}_${path.basename(file.originalname || file.name || 'id_photo.jpg')}`;

  // If GCS credentials and bucket are configured, upload to Google Cloud Storage
  if (storageClient && process.env.GCS_BUCKET_NAME) {
    try {
      const bucket = storageClient.bucket(bucketName);
      const gcsFile = bucket.file(fileName);

      await gcsFile.save(file.buffer, {
        metadata: { contentType: file.mimetype || 'image/jpeg' },
        public: true
      });

      const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;
      return publicUrl;
    } catch (gcsErr) {
      console.warn('GCS upload error, falling back to local file storage:', gcsErr.message);
    }
  }

  // Local file storage fallback
  const localFileName = `${Date.now()}_${path.basename(file.originalname || file.name || 'id_photo.jpg')}`;
  const targetPath = path.join(uploadsDir, localFileName);

  if (file.buffer) {
    fs.writeFileSync(targetPath, file.buffer);
  } else if (file.path && fs.existsSync(file.path)) {
    fs.copyFileSync(file.path, targetPath);
  }

  // Return local server URL
  const port = process.env.PORT || 8080;
  return `http://localhost:${port}/uploads/${localFileName}`;
}

module.exports = { uploadPhoto };
