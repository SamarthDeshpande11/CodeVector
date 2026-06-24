'use client';

import { useState, useEffect, useCallback } from 'react';

interface Product {
  id: number;
  name: string;
  category: string;
  price: string | number;
  created_at: string;
  updated_at: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/products';
const PAGE_LIMIT = 24;

const VALID_CATEGORIES = [
  'Electronics',
  'Apparel',
  'Home & Kitchen',
  'Books',
  'Sports & Outdoors',
  'Beauty & Personal Care',
];

export default function Home() {
  const [products, setProducts]           = useState<Product[]>([]);
  const [categories, setCategories]       = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [cursor, setCursor]               = useState<string | null>(null);
  const [snapshot, setSnapshot]           = useState<string | null>(null);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore]       = useState(false);
  const [error, setError]                       = useState<string | null>(null);

  // Add-product modal state
  const [showModal, setShowModal]         = useState(false);
  const [formName, setFormName]           = useState('');
  const [formCategory, setFormCategory]   = useState('');
  const [formPrice, setFormPrice]         = useState('999');
  const [isSubmitting, setIsSubmitting]   = useState(false);
  const [formError, setFormError]         = useState<string | null>(null);
  const [snapshotNotice, setSnapshotNotice] = useState<string | null>(null);

  // ── Fetch categories ──────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/categories`)
      .then((r) => r.json())
      .then((d) => { if (d.categories) setCategories(d.categories); })
      .catch(console.error);
  }, []);

  // ── Initial / category-change load ───────────────────────────────
  const loadInitialProducts = useCallback(async (category: string) => {
    setIsInitialLoading(true);
    setError(null);
    try {
      let url = `${API_BASE}?limit=${PAGE_LIMIT}`;
      if (category) url += `&category=${encodeURIComponent(category)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error((await res.json())?.error?.message || 'Failed to load');
      const data = await res.json();
      setProducts(data.items || []);
      setCursor(data.nextCursor);
      setSnapshot(data.snapshot);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => { loadInitialProducts(activeCategory); }, [activeCategory, loadInitialProducts]);

  // ── Load more ─────────────────────────────────────────────────────
  const loadMore = async () => {
    if (!cursor || !snapshot || isLoadingMore) return;
    setIsLoadingMore(true);
    setError(null);
    try {
      let url = `${API_BASE}?limit=${PAGE_LIMIT}&snapshot=${encodeURIComponent(snapshot)}&cursor=${encodeURIComponent(cursor)}`;
      if (activeCategory) url += `&category=${encodeURIComponent(activeCategory)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error((await res.json())?.error?.message || 'Failed to load');
      const data = await res.json();
      setProducts((prev) => [...prev, ...(data.items || [])]);
      setCursor(data.nextCursor);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // ── Handlers ──────────────────────────────────────────────────────
  const handleResetSession = () => {
    setProducts([]); setCursor(null); setSnapshot(null);
    setSnapshotNotice(null);
    loadInitialProducts(activeCategory);
  };

  const handleCategorySelect = (cat: string) => {
    setActiveCategory(cat); setCursor(null); setSnapshot(null); setSnapshotNotice(null);
  };

  const openModal = () => {
    setFormName(''); setFormCategory(categories[0] || VALID_CATEGORIES[0]);
    setFormPrice('999'); setFormError(null); setShowModal(true);
  };

  // ── Add product ───────────────────────────────────────────────────
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(formPrice);
    if (!formName.trim()) { setFormError('Product name is required.'); return; }
    if (isNaN(price) || price <= 0) { setFormError('Enter a valid price (> 0).'); return; }

    setIsSubmitting(true);
    setFormError(null);
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formName.trim(), category: formCategory, price }),
      });
      if (!res.ok) throw new Error((await res.json())?.error?.message || 'Failed to add product');

      setShowModal(false);
      // Show the snapshot-consistency explanation notice
      setSnapshotNotice(
        `"${formName.trim()}" was added to the database! 🎉 However, because your active session snapshot is from ${
          snapshot ? new Date(snapshot).toLocaleTimeString() : 'session start'
        }, this product has a newer updated_at and is excluded from your current view — demonstrating snapshot consistency (no duplicates, no missed records). Click "Reset Session" to start a fresh snapshot and see it.`
      );
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatPrice = (p: string | number) =>
    `₹${parseFloat(String(p)).toFixed(2)}`;

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div className="app-container">

      {/* Header */}
      <header className="app-header">
        <div className="header-top">
          <div className="app-title-group">
            <h1>AetherCatalog</h1>
            <p>Cursor pagination · Snapshot consistency · ₹ INR pricing</p>
          </div>
          <div className="header-actions">
            <div className="session-badge">
              <span className="session-indicator" />
              Active Session
            </div>
            <button className="btn btn-primary" onClick={openModal}>+ Add Product</button>
          </div>
        </div>

        <div className="header-bottom-metadata">
          <div className="meta-item">
            <span className="meta-label">Snapshot:</span>
            <span className="meta-value">
              {snapshot ? new Date(snapshot).toLocaleTimeString() : '—'}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Filter:</span>
            <span className="meta-value">{activeCategory || 'All'}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Loaded:</span>
            <span className="meta-value">{products.length} products</span>
          </div>
          <button className="btn btn-secondary" onClick={handleResetSession} style={{ marginLeft: 'auto' }}>
            ↻ Reset Session
          </button>
        </div>
      </header>

      {/* Dashboard */}
      <div className="dashboard-layout">

        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-card">
            <h3>Categories</h3>
            <div className="category-list">
              <button
                className={`category-btn ${activeCategory === '' ? 'active' : ''}`}
                onClick={() => handleCategorySelect('')}
              >All Products</button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(cat)}
                >{cat}</button>
              ))}
            </div>
          </div>
        </aside>

        {/* Products */}
        <main className="products-section">
          <div className="section-header">
            <div className="section-title">
              <span>📦</span>
              <span>Products</span>
            </div>
          </div>

          {/* Snapshot notice after adding a product */}
          {snapshotNotice && (
            <div className="snapshot-notice">
              <span>💡</span>
              <span>{snapshotNotice}</span>
              <button className="snapshot-notice-close" onClick={() => setSnapshotNotice(null)}>✕</button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="error-banner"><span>⚠️</span><span>{error}</span></div>
          )}

          {/* Skeleton */}
          {isInitialLoading ? (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-badge" />
                  <div className="skeleton-text" />
                  <div className="skeleton-text short" />
                  <div className="skeleton-footer" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try a different category or reset your session.</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((product) => (
                  <div key={product.id} className="product-card">
                    <span className="card-category">{product.category}</span>
                    <h4 className="card-name">{product.name}</h4>
                    <div className="card-footer">
                      <div>
                        <div className="card-price-label">Price</div>
                        <div className="card-price-val">{formatPrice(product.price)}</div>
                      </div>
                      <div className="card-time">
                        <span>Updated</span>
                        {new Date(product.updated_at).toLocaleDateString(undefined, {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {cursor ? (
                <div className="load-more-container">
                  <button className="btn btn-primary" onClick={loadMore} disabled={isLoadingMore}>
                    {isLoadingMore ? <><div className="spinner" /><span>Loading…</span></> : 'Load More Products'}
                  </button>
                </div>
              ) : (
                <div className="load-more-container">
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    End of catalog — {products.length} products loaded
                  </span>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-card">
            <div className="modal-header">
              <h2>Add New Product</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. Wireless Headphones Pro"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {(categories.length ? categories : VALID_CATEGORIES).map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input
                  className="form-input"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="999"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  required
                />
                <span className="form-hint">Amount in Indian Rupees (INR)</span>
              </div>

              <div
                className="snapshot-notice"
                style={{ fontSize: '0.8rem' }}
              >
                <span>💡</span>
                <span>
                  Since you have an active session snapshot, this product&apos;s{' '}
                  <strong>updated_at</strong> will be newer than your snapshot and{' '}
                  <strong>won&apos;t appear</strong> in your current browsing session — this is snapshot
                  consistency in action. Reset your session after adding to see it.
                </span>
              </div>

              {formError && (
                <div className="error-banner" style={{ fontSize: '0.82rem' }}>
                  <span>⚠️</span><span>{formError}</span>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success" disabled={isSubmitting}>
                  {isSubmitting ? <><div className="spinner" style={{ borderTopColor: '#fff' }} /><span>Adding…</span></> : '✓ Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
