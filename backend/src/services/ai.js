const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const dotenv = require('dotenv');

dotenv.config();

/**
 * Transcribe audio using OpenAI Whisper API
 * @param {string} filePath - Local path or URL to audio file
 * @returns {Promise<string>} - Transcribed text
 */
const transcribeAudio = async (audioUrl) => {
  try {
    // If it's a URL (from Cloudinary), we might need to download it first or use a stream
    // For now, assuming we use the OpenAI API directly with a file buffer or stream
    
    const response = await axios.get(audioUrl, { responseType: 'stream' });
    
    const formData = new FormData();
    formData.append('file', response.data, 'audio.mp3');
    formData.append('model', 'whisper-1');

    const whisperResponse = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      }
    });

    return whisperResponse.data.text;
  } catch (error) {
    console.error('Error transcribing audio:', error.message);
    return null;
  }
};

module.exports = { transcribeAudio };
