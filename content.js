// content.js
// Injected content script: builds a modern floating UI for TrustMeter and requests analysis from background.

// Avoid injecting multiple times
if (!window.__siteSafetyInjected) {
  window.__siteSafetyInjected = true;

  // Panel container with modern design
  const panel = document.createElement('div');
  panel.className = 'trustmeter-container';
  panel.innerHTML = `
    <div class="trustmeter-header">
      <h3>🛡️ TrustMeter</h3>
      <button class="trustmeter-close" title="Close" id="siteSafetyClose">×</button>
    </div>
    <div class="trustmeter-content">
      <div class="trust-score">
        <div class="score-circle" id="scoreCircle">
          <div class="score-number" id="scoreNumber">?</div>
          <div class="score-label" id="scoreLabel">Click Analyze</div>
        </div>
      </div>
      
      <div class="trust-indicators" id="trustIndicators">
        <div class="indicator">
          <div class="indicator-icon">🔍</div>
          <div class="indicator-text">Ready to analyze website safety</div>
        </div>
      </div>
      
      <div class="trustmeter-actions">
        <button class="action-btn primary" id="siteSafetyAnalyze">
          🔍 Analyze Site
        </button>
        <button class="action-btn secondary" id="siteSafetyDetails" style="display: none;">
          📊 Details
        </button>
      </div>
      
      <div id="siteSafetyStatus" style="margin-top: 16px; text-align: center; font-size: 12px; color: #666;"></div>
    </div>
  `;
  document.body.appendChild(panel);

  // Results modal
  const modal = document.createElement('div');
  modal.className = 'trustmeter-modal';
  modal.style.display = 'none';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h4>🔍 Security Analysis Results</h4>
        <button class="modal-close" id="modalClose">×</button>
      </div>
      <div class="modal-body">
        <div id="modalResults"></div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Close button functionality
  document.getElementById('siteSafetyClose').addEventListener('click', () => {
    try { 
      panel.remove(); 
      modal.remove();
    } catch (e) {} 
    window.__siteSafetyInjected = false;
  });

  // Modal close functionality
  document.getElementById('modalClose').addEventListener('click', () => {
    modal.style.display = 'none';
  });

  // Details button functionality
  document.getElementById('siteSafetyDetails').addEventListener('click', () => {
    modal.style.display = 'flex';
  });

  // Analyze button - ask background to run the in-page analysis
  document.getElementById('siteSafetyAnalyze').addEventListener('click', async () => {
    const status = document.getElementById('siteSafetyStatus');
    const scoreCircle = document.getElementById('scoreCircle');
    const scoreNumber = document.getElementById('scoreNumber');
    const scoreLabel = document.getElementById('scoreLabel');
    const analyzeBtn = document.getElementById('siteSafetyAnalyze');
    const detailsBtn = document.getElementById('siteSafetyDetails');
    
    // Update UI state
    status.textContent = 'Analyzing website security...';
    scoreNumber.textContent = '...';
    scoreLabel.textContent = 'Analyzing...';
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = '⏳ Analyzing...';
    detailsBtn.style.display = 'none';

    // Send a message to background; background will run runAnalysisInPage in page context and return results
    chrome.runtime.sendMessage({ type: 'REQUEST_ANALYSIS' }, (resp) => {
      // The UI will receive the results through chrome.tabs.onMessage listener below.
      // Keep this concise; actual results arrive via separate message.
      if (!resp) {
        status.textContent = 'No response from background.';
        resetUI();
      } else if (!resp.success) {
        status.textContent = 'Error requesting analysis: ' + (resp.error || 'unknown');
        resetUI();
      } else {
        status.textContent = 'Analysis in progress...';
      }
    });

    function resetUI() {
      scoreNumber.textContent = '?';
      scoreLabel.textContent = 'Click Analyze';
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = '🔍 Analyze Site';
    }
  });

  // Receive results from background
  chrome.runtime.onMessage.addListener((msg, sender) => {
    if (!msg || msg.type !== 'ANALYSIS_RESULT') return;
    const payload = msg.payload || {};
    const status = document.getElementById('siteSafetyStatus');
    const scoreCircle = document.getElementById('scoreCircle');
    const scoreNumber = document.getElementById('scoreNumber');
    const scoreLabel = document.getElementById('scoreLabel');
    const analyzeBtn = document.getElementById('siteSafetyAnalyze');
    const detailsBtn = document.getElementById('siteSafetyDetails');
    const trustIndicators = document.getElementById('trustIndicators');
    const modalResults = document.getElementById('modalResults');

    // Reset button state
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = '🔍 Analyze Site';

    if (payload.error) {
      status.textContent = 'Analysis failed: ' + payload.error;
      scoreNumber.textContent = '!';
      scoreLabel.textContent = 'Error';
      scoreCircle.className = 'score-circle low';
      return;
    }

    // Update score display based on safe_guess
    let score, label, circleClass, color, icon;
    if (payload.safe_guess === 'likely-safe') {
      score = '✓';
      label = 'Safe';
      circleClass = 'score-circle high';
      color = '#4CAF50';
      icon = '✅';
    } else if (payload.safe_guess === 'suspicious') {
      score = '⚠';
      label = 'Caution';
      circleClass = 'score-circle medium';
      color = '#FF9800';
      icon = '⚠️';
    } else if (payload.safe_guess === 'likely-malicious') {
      score = '✗';
      label = 'Danger';
      circleClass = 'score-circle low';
      color = '#F44336';
      icon = '🚨';
    } else {
      score = '?';
      label = 'Unknown';
      circleClass = 'score-circle';
      color = '#999';
      icon = '❓';
    }

    // Update score display
    scoreNumber.textContent = score;
    scoreLabel.textContent = label;
    scoreCircle.className = circleClass;
    scoreCircle.style.background = color;

    // Add animation
    scoreCircle.classList.add('updated');
    setTimeout(() => scoreCircle.classList.remove('updated'), 300);

    // Update trust indicators
    trustIndicators.innerHTML = `
      <div class="indicator">
        <div class="indicator-icon">${icon}</div>
        <div class="indicator-text">Security Status: ${label}</div>
      </div>
      <div class="indicator">
        <div class="indicator-icon">🌐</div>
        <div class="indicator-text">Domain: ${new URL(location.href).hostname}</div>
      </div>
      <div class="indicator">
        <div class="indicator-icon">🔒</div>
        <div class="indicator-text">HTTPS: ${location.protocol === 'https:' ? 'Yes' : 'No'}</div>
      </div>
    `;

    // Show details button
    detailsBtn.style.display = 'block';

    // Update status
    status.textContent = `Analysis complete - ${label}`;

    // Prepare modal results
    modalResults.innerHTML = `
      <div class="detail-item">
        <strong>Security Assessment:</strong>
        <span>${label}</span>
      </div>
      <div class="detail-item">
        <strong>Confidence Level:</strong>
        <span>${payload.confidence || 'Unknown'}</span>
      </div>
      <div class="detail-item">
        <strong>Analysis Time:</strong>
        <span>${new Date().toLocaleTimeString()}</span>
      </div>
      <div class="detail-item">
        <strong>URL:</strong>
        <span>${location.href}</span>
      </div>
      <div class="detail-item">
        <strong>Domain:</strong>
        <span>${new URL(location.href).hostname}</span>
      </div>
      <div class="detail-item">
        <strong>Protocol:</strong>
        <span>${location.protocol === 'https:' ? 'HTTPS (Secure)' : 'HTTP (Not Secure)'}</span>
      </div>
      <div class="detail-item">
        <strong>Raw Analysis Data:</strong>
        <pre>${JSON.stringify(payload, null, 2)}</pre>
      </div>
    `;
  });

  // Expose a lightweight quick beacon (optional) so other scripts can read it
  window.__siteSafetyQuick = {
    url: location.href,
    title: document.title,
    hasCookies: !!document.cookie,
    loadedAt: Date.now()
  };
}
