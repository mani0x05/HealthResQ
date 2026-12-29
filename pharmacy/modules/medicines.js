// pharmacy/modules/medicines.js
// Loads medicines_1000.json into the existing Pharmacy & Drugs tab with Fuzzy Matching

class MedicinesModule {
  constructor() {
    this.medicines = [];
    this.filtered = [];
    this.selectedMed = null;
    this.searchTimer = null;
    this.pharmacies = [
      { name: 'Apollo Pharmacy 24x7 - Jubilee Hills', distance: 1.2, rating: 4.8, priceFactor: 1.0, eta: '15 mins' },
      { name: 'MedPlus 24x7 - Banjara Hills', distance: 2.1, rating: 4.6, priceFactor: 0.96, eta: '22 mins' },
      { name: 'Wellness Forever - Madhapur', distance: 3.4, rating: 4.7, priceFactor: 1.02, eta: '28 mins' },
      { name: 'Frank Ross Pharmacy - Ameerpet', distance: 4.8, rating: 4.5, priceFactor: 0.94, eta: '35 mins' }
    ];
    this.init();
  }

  async init() {
    await this.loadCatalog();
    this.bindEvents();
    this.renderResults(this.medicines.slice(0, 50));
    this.renderPharmacies();
  }

  async loadCatalog() {
    const container = document.getElementById('medicineSearchResults');
    if (container) {
      container.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);">Loading 1,000 medicines...</div>`;
    }

    try {
      const res = await fetch('medicines_1000.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.medicines = await res.json();
      this.filtered = [...this.medicines];
      console.log(`MedicinesModule loaded ${this.medicines.length} medicines.`);
    } catch (err) {
      console.error('Failed to load medicines_1000.json:', err);
      this.medicines = [];
      this.filtered = [];
      if (container) {
        container.innerHTML = `<div style="text-align:center;padding:24px;color:#ef4444;">Failed to load medicines_1000.json. Make sure it is inside the pharmacy/ folder.</div>`;
      }
    }
  }

  // Normalize text (strip punctuation, extra spaces)
  normalize(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Levenshtein similarity score (0.0 to 1.0)
  similarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return 1 - dp[m][n] / Math.max(m, n);
  }

  // Score a medicine against the search query (exact + fuzzy)
  getMatchScore(med, rawQuery) {
    const q = this.normalize(rawQuery);
    if (!q) return 1;

    const name = this.normalize(med.name);
    const dosage = this.normalize(med.dosage);
    const category = this.normalize(med.category);

    // 1. Exact substring match gets highest priority
    if (name.includes(q)) return 1.0;
    if (dosage.includes(q) || category.includes(q)) return 0.92;

    // 2. Fuzzy word-by-word matching for typos
    const queryWords = q.split(' ').filter((w) => w.length >= 2);
    const targetWords = `${name} ${dosage} ${category}`.split(' ').filter((w) => w.length >= 2);

    let totalBest = 0;
    for (const qw of queryWords) {
      let bestForWord = 0;
      for (const tw of targetWords) {
        const score = this.similarity(qw, tw);
        if (score > bestForWord) bestForWord = score;
      }
      totalBest += bestForWord;
    }

    return totalBest / queryWords.length;
  }

  bindEvents() {
    const searchInput = document.getElementById('searchMedicineInput');
    const sortSelect = document.getElementById('sortPharmaciesSelect');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(this.searchTimer);
        const query = e.target.value.trim();

        this.searchTimer = setTimeout(() => {
          if (!query) {
            this.filtered = [...this.medicines];
          } else {
            // Threshold 0.65 catches most 1-2 letter typos without too much noise
            this.filtered = this.medicines
              .map((med) => ({ med, score: this.getMatchScore(med, query) }))
              .filter((item) => item.score >= 0.65)
              .sort((a, b) => b.score - a.score)
              .map((item) => item.med);
          }
          // Show up to 60 matching items for smooth scrolling
          this.renderResults(this.filtered.slice(0, 60));
        }, 300);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.renderPharmacies());
    }
  }

  renderResults(items) {
    const container = document.getElementById('medicineSearchResults');
    if (!container) return;

    if (!items || items.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);">No matching medicines found.</div>`;
      return;
    }

    const totalMatches = this.filtered.length;
    let html = `
      <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:10px;font-weight:600;">
        Showing ${items.length} of ${totalMatches} medicine${totalMatches !== 1 ? 's' : ''}
      </div>
    `;

    items.forEach((med, idx) => {
      const price = Number(med.price || 0).toFixed(2);
      const isSelected = this.selectedMed && this.selectedMed.name === med.name;

      html += `
        <div class="medicine-result-card" data-idx="${idx}"
             style="padding:12px;margin-bottom:10px;border:1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'};border-radius:var(--radius-md);background:${isSelected ? '#fef2f2' : '#fff'};cursor:pointer;transition:0.2s;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <div style="font-weight:800;font-size:0.92rem;color:var(--text-main);">${med.name}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${med.dosage || 'Standard Pack'}</div>
              <span class="badge-tag badge-info" style="font-size:0.68rem;margin-top:6px;display:inline-block;">${med.category || 'General'}</span>
            </div>
            <div style="text-align:right;min-width:75px;">
              <div style="font-weight:800;color:var(--primary);font-size:0.95rem;">₹${price}</div>
              <button class="btn-add-cart" data-idx="${idx}"
                      style="margin-top:6px;padding:4px 10px;font-size:0.75rem;border:none;border-radius:6px;background:var(--primary);color:#fff;font-weight:700;cursor:pointer;">
                + Add
              </button>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Bind card selection (updates pharmacy list)
    container.querySelectorAll('.medicine-result-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-add-cart')) return;
        const med = items[Number(card.dataset.idx)];
        this.selectedMed = med;
        this.renderResults(items);
        this.renderPharmacies();
      });
    });

    // Bind "+ Add" button to send item straight into Prescription Cart
    container.querySelectorAll('.btn-add-cart').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const med = items[Number(btn.dataset.idx)];
        if (window.PrescriptionModule) {
          window.PrescriptionModule.addToCart({
            name: med.name,
            dosage: med.dosage || 'Standard Pack',
            price: Number(med.price) || 0,
            qty: 1
          });
        }
        if (window.app?.showToast) {
          window.app.showToast('Added to Cart', `${med.name} (₹${Number(med.price || 0).toFixed(2)}) added to your order.`, 'success');
        }
      });
    });
  }

  renderPharmacies() {
    const container = document.getElementById('pharmacyAvailabilityList');
    const sortBy = document.getElementById('sortPharmaciesSelect')?.value || 'distance';
    if (!container) return;

    const basePrice = this.selectedMed ? Number(this.selectedMed.price || 0) : 0;

    const list = [...this.pharmacies].sort((a, b) => {
      if (sortBy === 'price') return a.priceFactor - b.priceFactor;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.distance - b.distance;
    });

    let headerHtml = this.selectedMed
      ? `<div style="margin-bottom:14px;padding:12px;background:#f8fafc;border-radius:var(--radius-md);border:1px solid var(--border);">
           <div style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">CHECKING LIVE STOCK FOR:</div>
           <div style="font-weight:800;font-size:1rem;color:var(--text-main);">${this.selectedMed.name} <span style="font-weight:500;font-size:0.85rem;color:var(--text-muted);">(${this.selectedMed.dosage || 'Standard'})</span></div>
         </div>`
      : `<div style="margin-bottom:14px;font-size:0.85rem;color:var(--text-muted);">Select any medicine on the left to compare prices across nearby 24x7 pharmacies.</div>`;

    const cardsHtml = list.map((p) => {
      const displayPrice = this.selectedMed
        ? `<div style="font-weight:800;font-size:1.1rem;color:var(--primary);">₹${(basePrice * p.priceFactor).toFixed(2)}</div>`
        : `<span class="badge-tag badge-success">24x7 Open</span>`;

      return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:16px;border:1px solid var(--border);border-radius:var(--radius-md);margin-bottom:12px;background:#fff;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-weight:800;font-size:0.98rem;color:var(--text-main);">${p.name}</div>
            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;display:flex;gap:14px;flex-wrap:wrap;">
              <span><i class="fa-solid fa-location-dot" style="color:var(--primary);"></i> ${p.distance} km away</span>
              <span><i class="fa-solid fa-star" style="color:#f59e0b;"></i> ${p.rating}</span>
              <span><i class="fa-solid fa-clock" style="color:var(--success);"></i> Delivery: ${p.eta}</span>
            </div>
          </div>
          <div style="text-align:right;">
            ${displayPrice}
            ${this.selectedMed ? `<div style="font-size:0.75rem;color:var(--success);font-weight:700;margin-top:2px;">In Stock</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = headerHtml + cardsHtml;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.MedicinesModule = new MedicinesModule();
});