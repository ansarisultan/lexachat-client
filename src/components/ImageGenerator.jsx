import React, { useState, useEffect } from 'react';
import { 
  Wand2, 
  Download, 
  Settings, 
  Loader2, 
  CheckCircle,
  AlertCircle,
  Sparkles,
  Zap,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { generateImage, getImageModels, downloadImage, IMAGE_PRESETS, validateImageRequest } from '../services/imageService';

const ImageGenerator = ({ onImageGenerated, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [model, setModel] = useState('flux');
  const [width, setWidth] = useState(1024);
  const [height, setHeight] = useState(1024);
  const [seed, setSeed] = useState('');
  const [enhance, setEnhance] = useState(true);
  const [nologo, setNologo] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const [models, setModels] = useState(['flux', 'flux-realism', 'flux-anime', 'flux-3d', 'flux-cablyai', 'turbo']);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState('high_quality');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await getImageModels();
      if (response.success && response.data?.models) {
        setModels(response.data.models);
      }
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  };

  const applyPreset = (presetName) => {
    const preset = IMAGE_PRESETS[presetName];
    if (preset) {
      setWidth(preset.width);
      setHeight(preset.height);
      setModel(preset.model);
      setEnhance(preset.enhance !== false);
      setNologo(preset.nologo !== false);
      setSelectedPreset(presetName);
    }
  };

  const handleGenerate = async () => {
    setError('');
    
    const request = {
      prompt: prompt.trim(),
      model,
      width: parseInt(width),
      height: parseInt(height),
      seed: seed ? parseInt(seed) : null,
      enhance,
      nologo,
      isPrivate
    };

    const validation = validateImageRequest(request);
    if (!validation.isValid) {
      setError(validation.errors.join(', '));
      return;
    }

    setLoading(true);
    setGeneratedImage(null);

    try {
      const response = await generateImage(request);
      
      if (response.success) {
        setGeneratedImage(response.data);
        if (onImageGenerated) {
          onImageGenerated(response.data);
        }
      } else {
        setError(response.message || 'Failed to generate image');
      }
    } catch (error) {
      setError(error.message || 'Failed to generate image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const filename = `lexachat-${model}-${Date.now()}.png`;
      downloadImage(generatedImage.image, filename);
    }
  };

  const handleRegenerate = () => {
    setSeed('');
    handleGenerate();
  };

  const modelDescriptions = {
    'flux': 'Best overall quality',
    'flux-realism': 'Ultra-realistic photos',
    'flux-anime': 'Anime & illustration',
    'flux-3d': '3D renders',
    'flux-cablyai': 'Creative artistic',
    'turbo': 'Fast generation'
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-[26px] border border-purple-400/20 bg-[linear-gradient(180deg,rgba(9,16,30,0.98),rgba(5,11,20,0.96))] shadow-[0_0_50px_rgba(168,85,247,0.15)] animate-soft-rise">
        
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-white/10 bg-[rgba(9,16,30,0.95)] backdrop-blur-xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-400/30">
                <Wand2 className="w-5 h-5 text-purple-300" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">AI Image Generator</h2>
                <p className="text-xs text-gray-400">Powered by Pollinations.ai • Best Models</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-2xl border border-white/10 bg-black/20 text-gray-300 flex items-center justify-center hover:text-white hover:border-purple-400/30 transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(92vh-80px)] p-4 sm:p-5 space-y-4">
          
          {/* Prompt Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Describe your image
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A serene mountain landscape at sunrise with golden light filtering through clouds, photorealistic..."
              className="w-full px-4 py-3 border border-white/15 bg-secondary-bg/90 rounded-2xl text-sm text-gray-100 placeholder-gray-500 outline-none focus:border-purple-400/50 focus:ring-2 focus:ring-purple-500/20 resize-none transition-all"
              rows={3}
              maxLength={1000}
            />
            <div className="flex justify-between text-[11px] text-gray-500 px-1">
              <span>Be descriptive for better results • AI will auto-enhance your prompt</span>
              <span>{prompt.length}/1000</span>
            </div>
          </div>

          {/* Presets Grid */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Quick Presets</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {Object.entries(IMAGE_PRESETS).map(([key, preset]) => (
                <button
                  key={key}
                  onClick={() => applyPreset(key)}
                  className={`px-3 py-2.5 text-xs rounded-xl border transition-all ${
                    selectedPreset === key
                      ? 'border-purple-400/50 bg-purple-500/15 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                      : 'border-white/10 bg-card-bg/60 text-gray-400 hover:border-white/20 hover:text-gray-200'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Model & Dimensions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400">Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2.5 border border-white/15 bg-secondary-bg/90 rounded-xl text-sm text-gray-200 outline-none focus:border-purple-400/40"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m.charAt(0).toUpperCase() + m.slice(1)} {modelDescriptions[m] ? `— ${modelDescriptions[m]}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400">Width</label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                min="256"
                max="2048"
                step="64"
                className="w-full px-3 py-2.5 border border-white/15 bg-secondary-bg/90 rounded-xl text-sm text-gray-200 outline-none focus:border-purple-400/40"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400">Height</label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                min="256"
                max="2048"
                step="64"
                className="w-full px-3 py-2.5 border border-white/15 bg-secondary-bg/90 rounded-xl text-sm text-gray-200 outline-none focus:border-purple-400/40"
              />
            </div>
          </div>

          {/* Advanced Settings */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-200 transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            Advanced Settings
            {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvanced && (
            <div className="rounded-2xl border border-white/10 bg-card-bg/40 p-4 space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400">Seed (for reproducible results)</label>
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(e.target.value)}
                  placeholder="Leave blank for random"
                  className="w-full px-3 py-2.5 border border-white/15 bg-secondary-bg/90 rounded-xl text-sm text-gray-200 outline-none focus:border-purple-400/40 placeholder-gray-600"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={enhance}
                    onChange={(e) => setEnhance(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 text-purple-500 focus:ring-purple-500 bg-secondary-bg/90"
                  />
                  <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                    <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-purple-400" />
                    Auto-enhance prompt for best quality
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={nologo}
                    onChange={(e) => setNologo(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 text-purple-500 focus:ring-purple-500 bg-secondary-bg/90"
                  />
                  <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                    Remove watermark
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 text-purple-500 focus:ring-purple-500 bg-secondary-bg/90"
                  />
                  <span className="text-sm text-gray-300 group-hover:text-white transition-colors">
                    Private generation (won't appear in public gallery)
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/10 text-sm text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-[0_8px_30px_-10px_rgba(168,85,247,0.5)] hover:shadow-[0_8px_40px_-8px_rgba(168,85,247,0.6)] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating with {model}...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Generate Image
              </>
            )}
          </button>

          {/* Generated Image */}
          {generatedImage && (
            <div className="space-y-3 rounded-2xl border border-purple-400/20 bg-purple-500/5 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Generated Successfully
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRegenerate}
                    className="px-3 py-1.5 text-xs rounded-xl border border-white/10 bg-card-bg/60 text-gray-300 hover:border-white/20 hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <Zap className="w-3 h-3" />
                    Regenerate
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-1.5 text-xs rounded-xl border border-purple-400/30 bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 transition-colors flex items-center gap-1.5"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                </div>
              </div>
              
              <div className="relative group rounded-xl overflow-hidden">
                <img
                  src={generatedImage.image}
                  alt="Generated"
                  className="w-full rounded-xl shadow-2xl"
                />
                <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm text-white text-[11px] px-2.5 py-1 rounded-lg">
                  {generatedImage.width}×{generatedImage.height} • {generatedImage.model}
                </div>
              </div>

              <div className="text-[11px] text-gray-500 space-y-0.5 px-1">
                <p className="truncate">Prompt: {generatedImage.prompt}</p>
                {generatedImage.enhancedPrompt && generatedImage.enhancedPrompt !== generatedImage.prompt && (
                  <p className="truncate text-purple-400/70">Enhanced: {generatedImage.enhancedPrompt}</p>
                )}
                <p>Model: {generatedImage.model} | Seed: {generatedImage.seed}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
