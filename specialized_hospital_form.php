<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Specialized Hospitals - HealthResQ</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
    body { background: #f5f7fb; min-height: 100vh; color: #1f2937; }
    .header { background: #d90429; color: white; padding: 22px; text-align: center; }
    .header h1 { font-size: 28px; margin-bottom: 7px; }
    .header p { font-size: 15px; opacity: 0.95; }
    .container { width: 92%; max-width: 850px; margin: 35px auto; }
    .back { display: inline-block; text-decoration: none; color: #d90429; font-weight: bold; margin-bottom: 18px; }
    .card { background: white; padding: 30px; border-radius: 18px; box-shadow: 0 5px 25px rgba(0,0,0,0.08); margin-bottom: 24px; }
    .card h2 { color: #222; margin-bottom: 8px; }
    .subtitle { color: #666; margin-bottom: 25px; line-height: 1.5; }
    .form-group { margin-bottom: 20px; }
    label { display: block; margin-bottom: 8px; font-weight: bold; color: #333; }
    .required { color: #d90429; }
    select, input, textarea { width: 100%; padding: 13px 14px; border: 1px solid #d5d9e0; border-radius: 10px; font-size: 15px; outline: none; }
    select:focus, input:focus, textarea:focus { border-color: #d90429; }
    textarea { min-height: 100px; resize: vertical; }
    .location-row { display: flex; gap: 10px; }
    .location-row input { flex: 1; }
    .location-btn { border: none; background: #555; color: white; padding: 0 18px; border-radius: 10px; cursor: pointer; font-weight: bold; }
    .location-btn:hover { background: #333; }
    .search-btn { width: 100%; border: none; background: #d90429; color: white; padding: 15px; border-radius: 10px; font-size: 17px; font-weight: bold; cursor: pointer; margin-top: 8px; }
    .search-btn:hover { background: #b80322; }
    .note { background: #fff4f5; border-left: 4px solid #d90429; padding: 13px; margin-bottom: 24px; color: #555; line-height: 1.5; border-radius: 5px; }
    .emergency { text-align: center; margin-top: 20px; color: #777; font-size: 13px; }

    /* Results */
    .result-card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 18px; margin-top: 14px; background: #f9fafb; }
    .result-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .result-name { font-size: 18px; font-weight: bold; color: #111827; }
    .result-meta { font-size: 14px; color: #4b5563; margin-top: 6px; line-height: 1.6; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: bold; background: #dcfce7; color: #166534; }
    .badge-red { background: #fee2e2; color: #991b1b; }
    .portal-link { display: inline-block; margin-top: 12px; padding: 8px 14px; background: #1565c0; color: white; text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: bold; }

    @media (max-width: 600px) {
      .card { padding: 20px; }
      .location-row { flex-direction: column; }
      .location-btn { padding: 12px; }
    }
  </style>
</head>
<body>

  <div class="header">
    <h1>🏥 Specialized Hospitals</h1>
    <p>Find hospitals based on your treatment requirement</p>
  </div>

  <div class="container">
    <a href="index.html" class="back">← Back to HealthResQ</a>

    <div class="card">
      <h2>Tell Us Your Requirement</h2>
      <p class="subtitle">
        Enter a few details so HealthResQ can find hospitals that match your treatment requirement.
      </p>

      <div class="note">
        ℹ️ This service is intended for <b>non-emergency specialized treatment</b>.
        For emergencies, please use the Ambulance Service.
      </div>

      <form id="specializedForm">
        <div class="form-group">
          <label>Required Specialization <span class="required">*</span></label>
          <select id="specialization" required>
            <option value="">-- Select Specialization --</option>
            <option value="Cardiology">❤️ Cardiology</option>
            <option value="Neurology">🧠 Neurology</option>
            <option value="Orthopedics">🦴 Orthopedics</option>
            <option value="Oncology">🎗️ Oncology</option>
            <option value="Pulmonology">🫁 Pulmonology</option>
            <option value="Gastroenterology">🩺 Gastroenterology</option>
            <option value="Nephrology">🫘 Nephrology</option>
            <option value="Urology">Urology</option>
            <option value="Pediatrics">👶 Pediatrics</option>
            <option value="Gynecology">Gynecology</option>
            <option value="Ophthalmology">👁️ Ophthalmology</option>
            <option value="ENT">👂 ENT</option>
            <option value="Dermatology">Dermatology</option>
            <option value="General Medicine">General Medicine</option>
          </select>
        </div>

        <div class="form-group">
          <label>City / Area <span class="required">*</span></label>
          <div class="location-row">
            <input type="text" id="location" placeholder="Example: Hyderabad, Secunderabad" value="Hyderabad" required />
            <button type="button" class="location-btn" onclick="useLocation()">📍 Use My Location</button>
          </div>
        </div>

        <div class="form-group">
          <label>Age Group <span class="required">*</span></label>
          <select id="age_group" required>
            <option value="">-- Select Age Group --</option>
            <option value="Child">Child (0–12 years)</option>
            <option value="Teen">Teen (13–17 years)</option>
            <option value="Adult" selected>Adult (18–59 years)</option>
            <option value="Senior">Senior (60+ years)</option>
          </select>
        </div>

        <div class="form-group">
          <label>Describe Your Problem <span style="font-weight:normal;color:#888;">(Optional)</span></label>
          <textarea id="problem" placeholder="Example: Chest pain for the last few days, knee pain, breathing problem, etc."></textarea>
        </div>

        <button type="submit" class="search-btn">🔍 Find Suitable Hospitals</button>
      </form>

      <div class="emergency">
        🚨 If this is an emergency, please use the HealthResQ Ambulance Service.
      </div>
    </div>

    <!-- Live Search Results -->
    <div id="resultsCard" class="card" style="display:none;">
      <h2 id="resultsTitle">Matching Hospitals</h2>
      <div id="resultsList"></div>
    </div>
  </div>

  <script>
    const PORTAL_STORAGE_KEY = 'healthresq_hospital_portal_multi_v1';

    function getHospitals() {
      try {
        const saved = JSON.parse(localStorage.getItem(PORTAL_STORAGE_KEY) || 'null');
        if (saved && saved.hospitals) return Object.values(saved.hospitals);
      } catch {}

      // Fallback if hospital portal hasn't been opened yet
      return [
        {
          hospital: { hospital_name: 'City Care Emergency Hospital', address: 'Main Road', city: 'Hyderabad', phone: '9876543210', emergency_available: 1 },
          beds: { general_available: 30, icu_available: 5, emergency_available: 7 },
          doctors: [
            { doctor_name: 'Dr. Rahul Sharma', specialization: 'Cardiology', available: 1 },
            { doctor_name: 'Dr. Priya Reddy', specialization: 'Neurology', available: 1 },
            { doctor_name: 'Dr. Arjun Kumar', specialization: 'General Medicine', available: 1 }
          ]
        },
        {
          hospital: { hospital_name: 'Apollo Hospitals', address: 'Jubilee Hills', city: 'Hyderabad', phone: '9848012345', emergency_available: 1 },
          beds: { general_available: 48, icu_available: 11, emergency_available: 9 },
          doctors: [
            { doctor_name: 'Dr. Ramesh Nair', specialization: 'Cardiology', available: 1 },
            { doctor_name: 'Dr. Kavitha Rao', specialization: 'Emergency Medicine', available: 1 },
            { doctor_name: 'Dr. Vikram Joshi', specialization: 'Orthopedics', available: 0 }
          ]
        },
        {
          hospital: { hospital_name: 'Yashoda Hospitals', address: 'Somajiguda', city: 'Hyderabad', phone: '9849054321', emergency_available: 1 },
          beds: { general_available: 36, icu_available: 8, emergency_available: 6 },
          doctors: [
            { doctor_name: 'Dr. Meena Kumari', specialization: 'Neurology', available: 1 },
            { doctor_name: 'Dr. Sanjay Verma', specialization: 'Pulmonology', available: 1 },
            { doctor_name: 'Dr. Deepa Reddy', specialization: 'General Medicine', available: 1 }
          ]
        }
      ];
    }

    function useLocation() {
      if (!navigator.geolocation) {
        alert('Location is not supported by your browser.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          document.getElementById('location').value =
            `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
        },
        () => {
          alert('Unable to get your location. Please enter your city or area manually.');
        }
      );
    }

    document.getElementById('specializedForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const spec = document.getElementById('specialization').value;
      const loc = document.getElementById('location').value.trim().toLowerCase();
      const hospitals = getHospitals();

      const matches = hospitals.filter((entry) => {
        const hasDoctor = (entry.doctors || []).some(
          (d) => (d.specialization || '').toLowerCase() === spec.toLowerCase()
        );
        const cityMatch =
          !loc ||
          loc.includes(',') ||
          (entry.hospital.city || '').toLowerCase().includes(loc) ||
          (entry.hospital.address || '').toLowerCase().includes(loc);
        return hasDoctor && cityMatch;
      });

      const resultsCard = document.getElementById('resultsCard');
      const resultsTitle = document.getElementById('resultsTitle');
      const resultsList = document.getElementById('resultsList');
      resultsCard.style.display = 'block';

      resultsTitle.textContent = `Hospitals for ${spec}`;

      if (matches.length === 0) {
        resultsList.innerHTML = `<p style="color:#666;margin-top:10px;">No matching hospitals found for <b>${spec}</b> in your area right now. Try selecting Cardiology, Neurology, Orthopedics, Pulmonology, or General Medicine.</p>`;
        resultsCard.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      resultsList.innerHTML = matches.map((m) => {
        const doc = m.doctors.find((d) => d.specialization.toLowerCase() === spec.toLowerCase());
        const docStatus = doc && doc.available
          ? '<span class="badge">Doctor Available</span>'
          : '<span class="badge badge-red">Doctor Unavailable</span>';

        return `
          <div class="result-card">
            <div class="result-top">
              <div class="result-name">🏥 ${m.hospital.hospital_name}</div>
              ${docStatus}
            </div>
            <div class="result-meta">
              <div><strong>Specialist:</strong> ${doc ? doc.doctor_name : '-'} (${spec})</div>
              <div><strong>Location:</strong> ${m.hospital.address}, ${m.hospital.city}</div>
              <div><strong>Phone:</strong> ${m.hospital.phone}</div>
              <div><strong>Beds Free:</strong> General ${m.beds.general_available} • ICU ${m.beds.icu_available} • Emergency ${m.beds.emergency_available}</div>
            </div>
            <a href="hospitals/index.html" class="portal-link">Open Hospital Portal →</a>
          </div>
        `;
      }).join('');

      resultsCard.scrollIntoView({ behavior: 'smooth' });
    });
  </script>
</body>
</html>