const { v2: cloudinary } = require('cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

/**
 * Streams an in-memory image buffer directly to Cloudinary so nothing
 * is written to Render's ephemeral local filesystem.
 */
const uploadImageBuffer = (buffer, folder = '3w-social') =>
  new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      const err = new Error(
        'Image upload service is not configured on the server.'
      );
      err.statusCode = 500;
      return reject(err);
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit' }, { quality: 'auto' }, { fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );

    uploadStream.end(buffer);
  });

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadImageBuffer,
};
