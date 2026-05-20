const QRCode = require('qrcode');

/**
 * Generates a Data URI containing a base64 encoded PNG of the QR code.
 * @param {string} text - The text/URL to encode.
 * @returns {Promise<string>} Base64 data URI of the QR code image.
 */
const generateQRCode = async (text) => {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      margin: 1,
      color: {
        dark: '#1E3A8A',  // Deep Civic Blue
        light: '#FFFFFF'
      }
    });
    return dataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};

module.exports = {
  generateQRCode
};
