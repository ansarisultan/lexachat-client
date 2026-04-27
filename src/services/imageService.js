import apiService from './apiService';

// Generate image using Pollinations.ai (via server)
export const generateImage = async (imageRequest) => {
  try {
    const response = await apiService.post('/images/generate', {
      prompt: imageRequest.prompt,
      model: imageRequest.model || 'flux',
      width: imageRequest.width || 1024,
      height: imageRequest.height || 1024,
      seed: imageRequest.seed,
      nologo: imageRequest.nologo !== false,
      enhance: imageRequest.enhance !== false,
      isPrivate: imageRequest.isPrivate || false
    });

    return response.data;
  } catch (error) {
    console.error('Image generation service error:', error);
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. Try using the "turbo" model for faster generation.');
    }
    
    throw new Error('Failed to generate image. Please try again.');
  }
};

// Get available image models
export const getImageModels = async () => {
  try {
    const response = await apiService.get('/images/models');
    return response.data;
  } catch (error) {
    console.error('Error fetching image models:', error);
    
    // Return fallback models
    return {
      success: true,
      data: {
        models: ['flux', 'flux-realism', 'flux-anime', 'flux-3d', 'flux-cablyai', 'turbo'],
        recommended: ['flux', 'flux-realism', 'flux-anime']
      }
    };
  }
};

// Download image from base64 data
export const downloadImage = (base64Data, filename = 'generated-image.png') => {
  try {
    // Extract the base64 part (remove data:image/...;base64, prefix)
    const base64String = base64Data.split(',')[1];
    
    // Convert base64 to blob
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/png' });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.error('Error downloading image:', error);
    throw new Error('Failed to download image');
  }
};

// Validate image generation parameters
export const validateImageRequest = (request) => {
  const errors = [];
  
  if (!request.prompt || request.prompt.trim().length === 0) {
    errors.push('Prompt is required');
  }
  
  if (request.prompt && request.prompt.length > 1000) {
    errors.push('Prompt must be less than 1000 characters');
  }
  
  if (request.width && (request.width < 256 || request.width > 2048)) {
    errors.push('Width must be between 256 and 2048 pixels');
  }
  
  if (request.height && (request.height < 256 || request.height > 2048)) {
    errors.push('Height must be between 256 and 2048 pixels');
  }
  
  if (request.seed && (isNaN(request.seed) || request.seed < 0)) {
    errors.push('Seed must be a positive number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Default image generation presets with best Pollinations.ai models
export const IMAGE_PRESETS = {
  portrait: {
    name: '📸 Portrait',
    width: 768,
    height: 1024,
    model: 'flux-realism'
  },
  landscape: {
    name: '🏔️ Landscape',
    width: 1024,
    height: 768,
    model: 'flux-realism'
  },
  square: {
    name: '⬜ Square',
    width: 1024,
    height: 1024,
    model: 'flux'
  },
  wide: {
    name: '🖥️ Widescreen',
    width: 1920,
    height: 1080,
    model: 'flux'
  },
  high_quality: {
    name: '✨ Ultra Quality',
    width: 1024,
    height: 1024,
    model: 'flux-realism',
    enhance: true,
    nologo: true
  },
  anime: {
    name: '🎨 Anime',
    width: 1024,
    height: 1024,
    model: 'flux-anime',
    enhance: true,
    nologo: true
  },
  render_3d: {
    name: '🔮 3D Render',
    width: 1024,
    height: 1024,
    model: 'flux-3d',
    enhance: true,
    nologo: true
  },
  fast: {
    name: '⚡ Fast',
    width: 512,
    height: 512,
    model: 'turbo'
  }
};

export default {
  generateImage,
  getImageModels,
  downloadImage,
  validateImageRequest,
  IMAGE_PRESETS
};
