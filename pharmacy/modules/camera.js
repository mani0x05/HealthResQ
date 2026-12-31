// C:\xampp\htdocs\HEALTHCARE\pharmacy\modules\camera.js
// WebRTC Camera Feed, Real Frame Capture -> OCR Handoff, and Rate Limiter

class CameraModule {
  constructor() {
    this.stream = null;
    this.isCoolingDown = false;
    this.cooldownSeconds = 60;
    this.cooldownTimer = null;
    this.videoEl = null;
    this.scanCount = 0;

    // Run immediately since DOMContentLoaded has already fired when instantiated
    this.videoEl = document.getElementById('cameraVideo');
    this.bindButtons();
  }

  bindButtons() {
    const btnStart = document.getElementById('btnStartCamera');
    const btnStop = document.getElementById('btnStopCamera');
    const btnCapture = document.getElementById('btnCaptureDrug');

    if (btnStart) btnStart.addEventListener('click', () => this.startCamera());
    if (btnStop) btnStop.addEventListener('click', () => this.stopCamera());
    if (btnCapture) btnCapture.addEventListener('click', () => this.captureAndSendToOCR());
  }

  async startCamera() {
    if (!this.videoEl) {
      this.videoEl = document.getElementById('cameraVideo');
    }

    if (this.stream) {
      this.stopCamera();
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        if (this.videoEl) {
          this.videoEl.srcObject = this.stream;
          await this.videoEl.play();
        }
        window.app?.showToast('Camera Initialized', 'Drug scanner viewfinder is now live.', 'info');
      } else {
        throw new Error('getUserMedia not supported in this browser.');
      }
    } catch (err) {
      console.warn('[CameraModule] Camera access failed:', err.message);
      window.app?.showToast('Camera Error', `Could not start camera: ${err.message}`, 'warning');
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
      if (this.videoEl) {
        this.videoEl.srcObject = null;
      }
      window.app?.showToast('Camera Stopped', 'Video stream terminated.', 'info');
    }
  }

  captureAndSendToOCR() {
    if (this.isCoolingDown) {
      window.app?.showToast('Rate Limit Active', `Please wait ${this.cooldownSeconds}s before next scan.`, 'warning');
      return;
    }

    if (!this.videoEl || !this.videoEl.videoWidth || !this.videoEl.videoHeight) {
      window.app?.showToast('Camera Not Ready', 'Please click Start Camera first.', 'warning');
      return;
    }

    this.scanCount++;
    if (window.app?.playTone) window.app.playTone(880, 0.1);

    // 1. Capture the current video frame onto a canvas
    const canvas = document.createElement('canvas');
    canvas.width = this.videoEl.videoWidth;
    canvas.height = this.videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(this.videoEl, 0, 0, canvas.width, canvas.height);

    // 2. Convert to JPEG Blob immediately (same as a real camera photo upload)
    canvas.toBlob((blob) => {
      if (!blob) {
        window.app?.showToast('Capture Failed', 'Could not capture camera frame.', 'error');
        return;
      }

      const file = new File([blob], 'scanned_prescription.jpg', { type: 'image/jpeg' });
      console.log('[CameraModule] Captured file ready for OCR:', file.size, 'bytes');

      // 3. Switch to the OCR / Prescription tab
      this.stopCamera();
      window.app?.showToast('Prescription Captured', 'Sending image to OCR scanner...', 'success');
      if (window.app?.switchTab) {
        window.app.switchTab('prescription');
      }

      // 4. Call the exact same OCR function that works for file upload
      setTimeout(() => {
        if (window.PrescriptionModule && typeof window.PrescriptionModule.processPrescriptionFile === 'function') {
          window.PrescriptionModule.processPrescriptionFile(file);
        } else {
          console.error('[CameraModule] PrescriptionModule.processPrescriptionFile not found!');
        }
      }, 400);
    }, 'image/jpeg', 0.95);

    if (this.scanCount % 3 === 0) {
      this.triggerCooldown();
    }
  }

  triggerCooldown() {
    this.isCoolingDown = true;
    this.cooldownSeconds = 60;

    const banner = document.getElementById('cameraCooldownBanner');
    const clock = document.getElementById('cooldownClock');

    if (banner) banner.style.display = 'flex';
    if (clock) clock.textContent = `${this.cooldownSeconds}s`;

    clearInterval(this.cooldownTimer);
    this.cooldownTimer = setInterval(() => {
      this.cooldownSeconds--;
      if (clock) clock.textContent = `${this.cooldownSeconds}s`;

      if (this.cooldownSeconds <= 0) {
        clearInterval(this.cooldownTimer);
        this.isCoolingDown = false;
        if (banner) banner.style.display = 'none';
        window.app?.showToast('Cooldown Lifted', 'AI Drug Vision Scanner is ready again.', 'success');
      }
    }, 1000);
  }

  onTabActivated() {
    if (!this.stream) {
      this.startCamera();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.CameraModule = new CameraModule();
});