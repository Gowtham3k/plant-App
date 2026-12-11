const { cloudinary, configureCloudinary } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

async function uploadImageBuffer(fileBuffer, folder = 'greenbuddy-store/plants') {
  if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
    throw new ApiError(400, 'Invalid image buffer.');
  }
  const configured = configureCloudinary();
  if (!configured) {
    throw new ApiError(
      503,
      'Cloudinary image upload is not configured. Provide an image URL or configure Cloudinary credentials.'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1400, height: 1400, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(new ApiError(502, `Cloudinary upload failed: ${error?.message || 'Unknown'}`));
        }
        return resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(fileBuffer);
  });
}

module.exports = { uploadImageBuffer };
