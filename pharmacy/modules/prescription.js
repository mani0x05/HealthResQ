// pharmacy/modules/prescription.js
// Real Prescription OCR Extractor (Tesseract.js) + 1000-Medicine Dataset Lookup

class PrescriptionModule {
  constructor() {
    this.cart = [];
    this.catalog = [];
    this.isScanning = false;
    this.init();
  }

  async init() {
    this.bindDropzone();
    this.bindCheckout();
    this.renderCart();
    await this.loadCatalog();
  }

  async loadCatalog() {
    try {
      const res = await fetch('medicines_1000.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.catalog = await res.json();
      console.log(`Loaded ${this.catalog.length} medicines from medicines_1000.json`);
    } catch (err) {
      console.error('Failed to load medicines_1000.json:', err);
      // Fallback core items so OCR still works even if fetch fails
      this.catalog = [
        { id: 1, name: 'Paracetamol', dosage: '500mg (10 Tabs)', category: 'Fever & Pain', price: 20 },
        { id: 2, name: 'Dolo 650', dosage: 'Paracetamol 650mg (15 Tabs)', category: 'Fever & Pain', price: 32 },
        { id: 9, name: 'Cetirizine', dosage: '10mg (10 Tabs)', category: 'Allergy', price: 20 },
        { id: 21, name: 'Omeprazole', dosage: '20mg (15 Caps)', category: 'Acidity & GERD', price: 65 },
        { id: 26, name: 'Pan 40', dosage: 'Pantoprazole 40mg (15 Tabs)', category: 'Acidity & GERD', price: 145 },
        { id: 43, name: 'Azithral 500', dosage: 'Azithromycin 500mg (5 Tabs)', category: 'Antibiotic', price: 120 },
        { id: 48, name: 'Augmentin 625', dosage: 'Amoxicillin + Clavulanate (10 Tabs)', category: 'Antibiotic', price: 185 }
      ];
    }
  }

  bindDropzone() {
    const dropzone = document.getElementById('prescriptionDropzone');
    const fileInput = document.getElementById('prescriptionFileInput');

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          this.processPrescriptionFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          this.processPrescriptionFile(e.target.files[0]);
        }
      });
    }
  }

  async processPrescriptionFile(file) {

    if (!file || this.isScanning) return;

    if (typeof Tesseract === 'undefined') {
      window.app.showToast('OCR Library Missing', 'Add Tesseract.js script to pharmacy.html.', 'error');
      return;
    }

    if (this.catalog.length === 0) {
      await this.loadCatalog();
    }

    this.isScanning = true;
    const wrap = document.getElementById('ocrStatusWrap');
    const bar = document.getElementById('ocrProgressBar');
    const text = document.getElementById('ocrStatusText');

    if (wrap) wrap.style.display = 'block';
    if (bar) bar.style.width = '10%';
    if (text) text.textContent = 'Initializing OCR engine...';

    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text' && bar && text) {
            const pct = Math.round((m.progress || 0) * 100);
            bar.style.width = `${Math.max(15, pct)}%`;
            text.textContent = `Reading prescription text... ${pct}%`;
          }
        }
      });

      const rawText = (result.data && result.data.text) ? result.data.text : '';
      const lowerText = rawText.toLowerCase();
      console.log('Extracted Prescription OCR Text:\n', rawText);

      // Match against medicines_1000.json (earlier/core generic items are matched first)
      const matched = [];
      const seenKeys = new Set();

      for (const med of this.catalog) {
        const medName = (med.name || '').toLowerCase();
        const firstWord = medName.split(' ')[0];

        // Skip very short generic tokens that could cause false positives
        if (!firstWord || firstWord.length < 4) continue;

        // Avoid duplicate brand variants of the exact same base medicine
        if (seenKeys.has(firstWord)) continue;

        const exactMatch = lowerText.includes(medName);
        const wordRegex = new RegExp(`\\b${firstWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        const wordMatch = wordRegex.test(lowerText);

        if (exactMatch || wordMatch) {
          seenKeys.add(firstWord);
          matched.push({
            name: med.name,
            dosage: med.dosage || 'Standard Pack',
            price: Number(med.price) || 0,
            qty: 1
          });
        }
      }

      if (matched.length > 0) {
        this.cart = matched;
        this.renderCart();
        if (bar) bar.style.width = '100%';
        if (text) text.textContent = `✅ Found ${matched.length} medicine(s) in prescription!`;
        window.app.showToast('Prescription Extracted', `Added ${matched.length} verified medicine(s) with prices to your cart.`, 'success');
      } else {
        if (bar) bar.style.width = '100%';
        if (text) text.textContent = '⚠️ No matching medicines detected. Check Console (F12).';
        window.app.showToast('No Matches Found', 'Could not match OCR text to dataset. Check Console (F12) for raw text.', 'warning');
      }
    } catch (err) {
      console.error('OCR Error:', err);
      if (text) text.textContent = '❌ Failed to scan image.';
      window.app.showToast('OCR Error', 'Unable to read the uploaded prescription image.', 'error');
    } finally {
      this.isScanning = false;
      setTimeout(() => {
        if (wrap) wrap.style.display = 'none';
      }, 4000);
    }
    // Normalize common OCR mistakes (e.g., 0->o, 1->l, strip punctuation)
      const normalize = (s) =>
        (s || '')
          .toLowerCase()
          .replace(/[0]/g, 'o')
          .replace(/[1|]/g, 'l')
          .replace(/[^a-z0-9\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

      // Simple Levenshtein similarity (0 to 1)
      const similarity = (a, b) => {
        if (!a || !b) return 0;
        const m = a.length, n = b.length;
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
      };

      const cleanText = normalize(rawText);
      const ocrTokens = cleanText.split(' ').filter((w) => w.length >= 4);

      const matched = [];
      const seenNames = new Set();

      for (const med of this.catalog) {
        const medClean = normalize(med.name);
        const firstWord = medClean.split(' ')[0];
        if (!firstWord || firstWord.length < 4 || seenNames.has(medClean)) continue;

        const exactHit = cleanText.includes(medClean) || cleanText.includes(firstWord);
        const fuzzyHit = !exactHit && ocrTokens.some((tok) => similarity(tok, firstWord) >= 0.78);

        if (exactHit || fuzzyHit) {
          seenNames.add(medClean);
          matched.push({
            name: med.name,
            dosage: med.dosage || 'Standard Pack',
            price: Number(med.price) || 0,
            qty: 1
          });
        }
      }
  }

  simulatePrescriptionOcr() {
    if (this.isScanning) return;
    this.isScanning = true;

    const wrap = document.getElementById('ocrStatusWrap');
    const bar = document.getElementById('ocrProgressBar');
    const text = document.getElementById('ocrStatusText');

    if (wrap) wrap.style.display = 'block';
    if (bar) bar.style.width = '20%';
    if (text) text.textContent = 'Loading sample prescription...';

    setTimeout(() => {
      if (bar) bar.style.width = '100%';
      if (text) text.textContent = '✅ Sample Rx loaded!';

      this.cart = [
        { name: 'Dolo 650', dosage: 'Paracetamol 650mg (15 Tabs)', price: 32, qty: 1 },
        { name: 'Pan 40', dosage: 'Pantoprazole 40mg (15 Tabs)', price: 145, qty: 1 },
        { name: 'Azithral 500', dosage: 'Azithromycin 500mg (5 Tabs)', price: 120, qty: 1 }
      ];
      this.renderCart();
      window.app.showToast('Sample Rx Loaded', 'Added 3 sample Rx medicines to your cart.', 'success');
      this.isScanning = false;

      setTimeout(() => {
        if (wrap) wrap.style.display = 'none';
      }, 2500);
    }, 900);
  }

  addToCart(item) {
    const existing = this.cart.find((c) => c.name.toLowerCase() === item.name.toLowerCase());
    if (existing) {
      existing.qty += (item.qty || 1);
    } else {
      this.cart.push({
        name: item.name,
        dosage: item.dosage || 'Standard Unit',
        price: Number(item.price) || 50,
        qty: item.qty || 1
      });
    }
    this.renderCart();
  }

  removeFromCart(index) {
    this.cart.splice(index, 1);
    this.renderCart();
  }

  updateQty(index, delta) {
    if (this.cart[index]) {
      this.cart[index].qty = Math.max(1, this.cart[index].qty + delta);
      this.renderCart();
    }
  }

  renderCart() {
    const container = document.getElementById('prescriptionCartItems');
    const badge = document.getElementById('cartCountBadge');
    const subtotalEl = document.getElementById('cartSubtotal');
    const grandTotalEl = document.getElementById('cartGrandTotal');

    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div style="text-align:center;padding:40px 10px;color:var(--text-muted);">
          <i class="fa-solid fa-cart-arrow-down" style="font-size:36px;color:#cbd5e1;margin-bottom:10px;display:block;"></i>
          <strong>Your prescription cart is empty</strong>
          <p style="font-size:0.8rem;margin-top:4px;">Upload a prescription slip or select drugs from the catalog.</p>
        </div>
      `;
      if (badge) badge.textContent = '0 items';
      if (subtotalEl) subtotalEl.textContent = '₹0.00';
      if (grandTotalEl) grandTotalEl.textContent = '₹0.00';
      return;
    }

    let subtotal = 0;
    container.innerHTML = '';

    this.cart.forEach((item, idx) => {
      const lineTotal = item.price * item.qty;
      subtotal += lineTotal;

      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div style="flex:1;">
          <div style="font-weight:800;color:var(--text-main);">${item.name}</div>
          <div style="font-size:0.75rem;color:var(--text-muted);">${item.dosage}</div>
          <div style="font-weight:700;color:var(--primary);font-size:0.85rem;margin-top:2px;">₹${item.price.toFixed(2)} each</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="cart-qty-btn" onclick="window.PrescriptionModule.updateQty(${idx}, -1)">-</button>
          <span style="font-weight:800;font-size:0.9rem;min-width:18px;text-align:center;">${item.qty}</span>
          <button class="cart-qty-btn" onclick="window.PrescriptionModule.updateQty(${idx}, 1)">+</button>
          <button style="background:none;border:none;color:#ef4444;cursor:pointer;margin-left:8px;font-size:0.9rem;" 
                  onclick="window.PrescriptionModule.removeFromCart(${idx})" title="Remove">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      `;
      container.appendChild(div);
    });

    const deliveryFee = 40;
    const gst = Math.round(subtotal * 0.05);
    const grandTotal = subtotal + deliveryFee + gst;

    if (badge) badge.textContent = `${this.cart.length} item${this.cart.length > 1 ? 's' : ''}`;
    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (grandTotalEl) grandTotalEl.textContent = `₹${grandTotal.toFixed(2)}`;
  }

  bindCheckout() {
    const btn = document.getElementById('btnPrescriptionCheckout');
    if (btn) {
      btn.addEventListener('click', () => {
        if (this.cart.length === 0) {
          window.app.showToast('Cart is Empty', 'Please scan or add medicines before placing order.', 'warning');
          return;
        }

        const grandTotal = document.getElementById('cartGrandTotal')?.textContent || '₹0.00';
        window.app.showToast('Order Placed Successfully', `Prescription dispatched to Apollo 24x7! Total: ${grandTotal}. ETA: ~25 mins.`, 'success');

        this.cart = [];
        this.renderCart();
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.PrescriptionModule = new PrescriptionModule();
});