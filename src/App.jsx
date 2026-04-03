import { useState, useRef, useCallback, useEffect } from 'react';
import './App.css';

/* ── SVG Icons (inline, no extra deps) ── */
const IconSparkles = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5z"/>
  </svg>
);

const IconImage = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);

const IconWand = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 4V2m0 2v2m0-2h-2m2 0h2M3 10l11 11 7-7L10 3 3 10z"/>
  </svg>
);

const IconDownload = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

const IconCopy = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
  </svg>
);

const IconAlert = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

const IconHeart = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
);

const IconRefresh = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const IconTrash = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
  </svg>
);
const IconCheck = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

/* ── Example prompts ── */
const EXAMPLE_PROMPTS = [
  "A lone astronaut standing on a glowing alien planet, cinematic lighting, hyperrealistic",
  "Ancient Japanese temple in cherry blossom season, misty morning, Studio Ghibli style",
  "Futuristic neon-lit cyberpunk city at night, rain-soaked streets, ultra-detailed",
  "Portrait of a warrior goddess with golden armor, dramatic lighting, digital painting",
  "Enchanted forest with bioluminescent mushrooms and fairies, magical, ethereal",
];

const MAX_CHARS = 500;

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;
const API_URL = 'https://router.huggingface.co/nscale/v1/images/generations';

async function generateImage(prompt, style) {
  if (!HF_TOKEN) {
    throw new Error('API Token (VITE_HF_TOKEN) is missing. Please check your .env file and restart the dev server.');
  }

  const styleMap = {
    'photorealistic': 'photorealistic, ultra-detailed, 8k resolution',
    'digital-art': 'digital art, vibrant colors, detailed illustration',
    'watercolor': 'watercolor painting, soft brushstrokes, artistic',
    'oil-painting': 'oil painting, rich textures, classical art style',
    'anime': 'anime style, manga illustration, detailed',
    'sketch': 'pencil sketch, hand-drawn, detailed linework',
    '3d-render': '3D render, octane render, ray tracing, photorealistic',
    'cyberpunk': 'cyberpunk style, neon lights, high contrast, futuristic',
  };

  const fullPrompt = `${prompt}, ${styleMap[style] || ''}`.trim();

  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${HF_TOKEN}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
    body: JSON.stringify({
      prompt: fullPrompt,
      model: 'stabilityai/stable-diffusion-xl-base-1.0',
      response_format: 'b64_json',
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      response.status === 401
        ? 'Invalid API Token. Please check your Hugging Face token in the .env file.'
        : response.status === 429
          ? 'Rate limit reached — please wait a moment and try again.'
          : response.status === 503
            ? 'Model is loading — please try again in 30 seconds.'
            : `API error (${response.status}): ${errText || 'Unknown error'}`
    );
  }

  const result = await response.json();
  const b64 = result?.data?.[0]?.b64_json;

  if (!b64) {
    throw new Error('No image data received from the API.');
  }

  return `data:image/png;base64,${b64}`;
}


/* ══════════════════════════════════════════
   Main App Component
══════════════════════════════════════════ */
export default function App() {
  const [prompt, setPrompt]       = useState('');
  const [style, setStyle]         = useState('photorealistic');
  const [size, setSize]           = useState('1024x1024');
  const [loading, setLoading]     = useState(false);
  const [imageUrl, setImageUrl]   = useState(null);
  const [error, setError]         = useState(null);
  const [history, setHistory]     = useState([]);
  const [activeIdx, setActiveIdx] = useState(null);
  const [copied, setCopied]       = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const textareaRef               = useRef(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('image_gen_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setHistory(parsed);
      } catch (e) {
        console.error('Failed to load history', e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('image_gen_history', JSON.stringify(history));
  }, [history]);

  const handleClearHistory = () => {
    if (window.confirm('Clear all generation history?')) {
      setHistory([]);
      setActiveIdx(null);
      setImageUrl(null);
    }
  };

  const handleCopyImage = async () => {
    if (!imageUrl) return;
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      setCopiedImg(true);
      setTimeout(() => setCopiedImg(false), 2000);
    } catch (err) {
      console.error('Failed to copy image', err);
    }
  };

  const charCount = prompt.length;
  const isOverLimit = charCount > MAX_CHARS;
  const canGenerate = prompt.trim().length > 0 && !loading && !isOverLimit;

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError(null);
    try {
      const url = await generateImage(prompt, style);
      setImageUrl(url);
      setHistory(prev => {
        const next = [{ url, prompt: prompt.slice(0, 60) }, ...prev].slice(0, 8);
        setActiveIdx(0);
        return next;
      });
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [canGenerate, prompt, style, size]);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerate();
  };

  const handleExampleClick = (ex) => {
    setPrompt(ex);
    textareaRef.current?.focus();
  };

  const handleHistoryClick = (item, idx) => {
    setImageUrl(item.url);
    setActiveIdx(idx);
  };

  const handleDownload = async () => {
    if (!imageUrl) return;
    try {
      const res = await fetch(imageUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `generated-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(imageUrl, '_blank');
    }
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(prompt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-badge">
          <span className="dot" />
          AI Image Generator
        </div>
        <h1>Turn Words into<br />Visual Masterpieces</h1>
        <p>Describe anything you can imagine and watch it come to life with the power of generative AI.</p>
      </header>

      {/* ── Main Card ── */}
      <main className="main-card">
        <div className="input-section">
          {/* Label */}
          <label className="input-label" htmlFor="prompt-input">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IconSparkles />
              Your Prompt
            </div>
            {prompt && (
              <button 
                className="clear-btn" 
                onClick={() => setPrompt('')} 
                title="Clear prompt"
                aria-label="Clear prompt"
              >
                <IconX />
                Clear
              </button>
            )}
          </label>

          {/* Textarea */}
          <div className="prompt-wrapper">
            <textarea
              id="prompt-input"
              ref={textareaRef}
              className="prompt-textarea"
              placeholder="A serene mountain landscape at golden hour, painted in watercolor style, soft pastels…"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={4}
            />
            <span className={`char-count${isOverLimit ? ' warn' : ''}`}>
              {charCount}/{MAX_CHARS}
            </span>
          </div>

          {/* Example chips */}
          <div className="chip-row">
            {EXAMPLE_PROMPTS.slice(0, 3).map((ex, i) => (
              <button
                key={i}
                id={`example-chip-${i}`}
                className="example-chip"
                onClick={() => handleExampleClick(ex)}
              >
                {ex.slice(0, 38)}…
              </button>
            ))}
          </div>

          {/* Settings */}
          <div className="settings-row">
            <div className="select-wrapper">
              <div className="select-header">
                <label className="select-label" htmlFor="style-select">Art Style</label>
                <button className="reset-btn" onClick={() => setStyle('photorealistic')}>Reset</button>
              </div>
              <select
                id="style-select"
                className="select-field"
                value={style}
                onChange={e => setStyle(e.target.value)}
              >
                <option value="photorealistic">Photorealistic</option>
                <option value="digital-art">Digital Art</option>
                <option value="oil-painting">Oil Painting</option>
                <option value="anime">Anime / Manga</option>
                <option value="sketch">Hand-drawn Sketch</option>
                <option value="3d-render">3D Render</option>
                <option value="watercolor">Watercolor</option>
                <option value="cyberpunk">Cyberpunk</option>
              </select>
            </div>

            <div className="select-wrapper">
              <div className="select-header">
                <label className="select-label" htmlFor="size-select">Aspect Ratio</label>
                <button className="reset-btn" onClick={() => setSize('1024x1024')}>Reset</button>
              </div>
              <select
                id="size-select"
                className="select-field"
                value={size}
                onChange={e => setSize(e.target.value)}
              >
                <option value="1024x1024">1024 × 1024 (Square)</option>
                <option value="1024x768">1024 × 768 (Landscape)</option>
                <option value="768x1024">768 × 1024 (Portrait)</option>
              </select>
            </div>
          </div>

          {/* Generate Button */}
          <button
            id="generate-btn"
            className="generate-btn"
            onClick={handleGenerate}
            disabled={!canGenerate}
            title="Generate (Ctrl+Enter)"
          >
            {loading ? (
              <>
                <span className="spinner" />
                Generating your image…
              </>
            ) : (
              <>
                Generate Image
                <span className="kbd-shortcut">⌘↵</span>
              </>
            )}
          </button>

          {/* Error */}
          {error && (
            <div className="error-banner" role="alert">
              <IconAlert />
              <p>{error}</p>
            </div>
          )}
        </div>

        <div className="divider" />

        {/* ── Output Section ── */}
        <div className="output-section">
          <div className="output-header">
            <span className="output-title">
              <IconImage />
              Generated Image
            </span>
            {imageUrl && !loading && (
              <div className="action-buttons">
                <button id="copy-prompt-btn" className="copy-btn" onClick={handleCopyPrompt}>
                  {copied ? <IconCheck /> : <IconCopy />}
                  {copied ? 'Copied' : 'Prompt'}
                </button>
                <button className="copy-btn" onClick={handleCopyImage}>
                  {copiedImg ? <IconCheck /> : <IconCopy />}
                  {copiedImg ? 'Copied Image' : 'Image'}
                </button>
                <button id="download-btn" className="download-btn" onClick={handleDownload}>
                  <IconDownload />
                  Download
                </button>
              </div>
            )}
          </div>

          {/* States */}
          {loading ? (
            <div className="image-skeleton">
              <div className="skeleton-icon">
                <IconImage />
              </div>
              <div className="skeleton-text">
                <p>Crafting your image…</p>
                <div className="loading-dots">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          ) : imageUrl ? (
            <div className="image-display">
              <img
                id="output-image"
                src={imageUrl}
                alt={`AI generated: ${prompt.slice(0, 60)}`}
                loading="lazy"
              />
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <IconImage />
              </div>
              <h3>Your image will appear here</h3>
              <p>Describe a scene, mood, or concept above and hit Generate to bring it to life.</p>
            </div>
          )}
        </div>
      </main>

      {/* ── History Strip ── */}
      {history.length > 0 && (
        <section className="history-section" aria-label="Generation history">
          <div className="history-header">
            <p className="history-title">Recent Generations</p>
            <button className="clear-history-btn" onClick={handleClearHistory} title="Clear history">
              <IconTrash />
              Clear All
            </button>
          </div>
          <div className="history-strip">
            {history.map((item, idx) => (
              <button
                key={idx}
                id={`history-thumb-${idx}`}
                className={`history-thumb${activeIdx === idx ? ' active' : ''}`}
                onClick={() => handleHistoryClick(item, idx)}
                title={item.prompt}
                aria-label={`History item: ${item.prompt}`}
              >
                <img src={item.url} alt={item.prompt} loading="lazy" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer className="footer">
        Made with <IconHeart /> using React + Vite
      </footer>
    </div>
  );
}
