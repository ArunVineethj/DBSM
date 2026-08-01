import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const CATEGORIES = ['all', 'hostel', 'event', 'facilities', 'activities', 'other'];

const GalleryPage = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightbox, setLightbox] = useState({ open: false, index: 0 });

  const fetchImages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = activeCategory !== 'all' ? { category: activeCategory } : {};
      const res = await axios.get('/api/gallery', { params });
      setImages(res.data.images || []);
    } catch {
      setError('Unable to load gallery images.');
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => { fetchImages(); }, [fetchImages]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handle = (e) => {
      if (!lightbox.open) return;
      if (e.key === 'ArrowRight') setLightbox(l => ({ ...l, index: (l.index + 1) % images.length }));
      if (e.key === 'ArrowLeft') setLightbox(l => ({ ...l, index: (l.index - 1 + images.length) % images.length }));
      if (e.key === 'Escape') setLightbox({ open: false, index: 0 });
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [lightbox.open, images.length]);

  const openLightbox = (idx) => setLightbox({ open: true, index: idx });
  const closeLightbox = () => setLightbox({ open: false, index: 0 });

  const currentImage = images[lightbox.index];

  return (
    <div className="page-container">
      {/* Hero */}
      <section className="page-hero">
        <h1 className="page-hero-title">📸 Photo Gallery</h1>
        <p className="page-hero-subtitle">Moments from our hostel life, events, and facilities</p>
      </section>

      {/* Category Filter */}
      <div className="gallery-filter" role="tablist" aria-label="Gallery categories">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            role="tab"
            aria-selected={activeCategory === cat}
            className={`filter-btn ${activeCategory === cat ? 'filter-active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading gallery...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          ⚠ {error}
          <button className="btn btn-sm btn-secondary" onClick={fetchImages} style={{ marginLeft: '1rem' }}>Retry</button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && images.length === 0 && (
        <div className="empty-state-card">
          <div className="empty-icon">📷</div>
          <h2>No Photos Yet</h2>
          <p>Gallery photos will appear here once the admin uploads them.</p>
        </div>
      )}

      {/* Gallery Grid */}
      {!loading && images.length > 0 && (
        <div className="gallery-grid" role="list">
          {images.map((img, idx) => (
            <div
              key={img._id}
              className="gallery-card"
              role="listitem"
              onClick={() => openLightbox(idx)}
              onKeyDown={e => e.key === 'Enter' && openLightbox(idx)}
              tabIndex={0}
              aria-label={`View ${img.title}`}
            >
              <div className="gallery-img-wrap">
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  className="gallery-img"
                  loading="lazy"
                  onError={e => { e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found'; }}
                />
                <div className="gallery-overlay">
                  <span className="gallery-zoom-icon">🔍</span>
                </div>
              </div>
              <div className="gallery-card-info">
                <h3 className="gallery-img-title">{img.title}</h3>
                {img.caption && <p className="gallery-img-caption">{img.caption}</p>}
                <span className="gallery-category-badge">{img.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox.open && currentImage && (
        <div
          className="lightbox-overlay"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <div className="lightbox-container" onClick={e => e.stopPropagation()}>
            <button className="lightbox-close" onClick={closeLightbox} aria-label="Close">×</button>
            <button
              className="lightbox-prev"
              onClick={() => setLightbox(l => ({ ...l, index: (l.index - 1 + images.length) % images.length }))}
              aria-label="Previous image"
            >‹</button>

            <div className="lightbox-content">
              <img
                src={currentImage.imageUrl}
                alt={currentImage.title}
                className="lightbox-img"
                onError={e => { e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found'; }}
              />
              <div className="lightbox-caption">
                <h3>{currentImage.title}</h3>
                {currentImage.caption && <p>{currentImage.caption}</p>}
                <span className="lightbox-counter">{lightbox.index + 1} / {images.length}</span>
              </div>
            </div>

            <button
              className="lightbox-next"
              onClick={() => setLightbox(l => ({ ...l, index: (l.index + 1) % images.length }))}
              aria-label="Next image"
            >›</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
