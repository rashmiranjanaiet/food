import QRCode from 'qrcode';

export const generateQRCode = async (data, options = {}) => {
  try {
    const defaultOptions = {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      width: 500,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    };

    const mergedOptions = { ...defaultOptions, ...options };

    const qrCode = await QRCode.toDataURL(data, mergedOptions);
    return qrCode;
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('QR Code generation failed');
  }
};

export const generateQRCodeAsBuffer = async (data, options = {}) => {
  try {
    const qrCode = await QRCode.toBuffer(data, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      width: 500,
      ...options,
    });

    return qrCode;
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('QR Code generation failed');
  }
};

export const generateQRCodeAsBase64 = async (data, options = {}) => {
  try {
    const buffer = await generateQRCodeAsBuffer(data, options);
    return buffer.toString('base64');
  } catch (error) {
    console.error('QR Code to Base64 error:', error);
    throw new Error('QR Code conversion failed');
  }
};

export const generateRestaurantQRCode = async (restaurantId, options = {}) => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const qrData = `${baseUrl}/menu/${restaurantId}`;
  
  return generateQRCode(qrData, options);
};

export const generateTableQRCode = async (restaurantId, tableNumber, options = {}) => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const qrData = `${baseUrl}/menu/${restaurantId}?table=${tableNumber}`;
  
  return generateQRCode(qrData, options);
};
