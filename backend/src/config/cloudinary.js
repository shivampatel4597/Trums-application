const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Uploads a file buffer directly to Cloudinary.
 * Applies transformation to optimize image (max 800px width, auto quality & compression).
 */
const uploadImageBuffer = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    // If Cloudinary is not configured, we fallback to a mockup URL for testing/seeding purposes.
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      console.warn("Cloudinary credentials missing. Using a fallback mockup URL.");
      return resolve("https://res.cloudinary.com/demo/image/upload/v1570975253/sample.jpg");
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'trums_meters',
        resource_type: 'image',
        transformation: [
          { width: 800, crop: "limit", quality: "auto", fetch_format: "auto" }
        ]
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return reject(error);
        }
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

module.exports = { cloudinary, uploadImageBuffer };
