const exifr = require('exifr');
const { Complaint } = require('../models');
const { sequelize } = require('../models');
const { Op } = require('sequelize');
const axios = require('axios');

/**
 * Extract GPS coordinates from image/video buffer or URL
 * @param {Buffer|string} input - Buffer or URL
 * @returns {Promise<{latitude: number, longitude: number} | null>}
 */
const extractGeoData = async (input) => {
  try {
    let data = input;
    
    // If it's a URL, download it first as exifr in Node needs a buffer or local path
    if (typeof input === 'string' && input.startsWith('http')) {
      const response = await axios.get(input, { responseType: 'arraybuffer' });
      data = Buffer.from(response.data);
    }

    const gps = await exifr.gps(data);
    if (gps && gps.latitude && gps.longitude) {
      return {
        latitude: gps.latitude,
        longitude: gps.longitude
      };
    }
    return null;
  } catch (error) {
    console.error('EXIF extraction error:', error.message);
    return null;
  }
};

/**
 * Find nearby complaints within a radius (in meters)
 * @param {number} lat 
 * @param {number} lng 
 * @param {number} radiusMeters 
 */
const findNearbyComplaints = async (lat, lng, radiusMeters = 5000) => {
  try {
    const point = sequelize.fn('ST_GeomFromText', `POINT(${lat} ${lng})`, 4326);
    const complaints = await Complaint.findAll({
      where: sequelize.where(
        sequelize.fn('ST_Distance_Sphere', sequelize.col('location'), point),
        { [Op.lte]: radiusMeters }
      )
    });
    return complaints;
  } catch (error) {
    console.error('Nearby search error:', error.message);
    return [];
  }
};

module.exports = { extractGeoData, findNearbyComplaints };
