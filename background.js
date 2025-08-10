// background.js
// Manifest v3 service worker

// When the extension icon is clicked, inject content.js into the active tab (so we don't need any HTML popup)
chrome.action.onClicked.addListener(async (tab) => {
    try {
      if (!tab || !tab.id) return;
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
      // Optionally focus the tab so the injected UI is obvious
      try { chrome.tabs.update(tab.id, { active: true }); } catch (e) {}
    } catch (err) {
      console.error('Injection failed:', err);
    }
  });
  
  // Listen for content script requests to run analysis
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !sender || !sender.tab) return;
    const tabId = sender.tab.id;
  
    if (msg.type === 'REQUEST_ANALYSIS') {
      // Run the analysis function in the page context (so we can access window, document, performance as the page sees them)
      chrome.scripting.executeScript({
        target: { tabId },
        func: runAnalysisInPage
      }).then((results) => {
        const payload = (results && results[0] && results[0].result) ? results[0].result : { error: 'no-result' };
        // send the result back to the content script to display in the injected UI
        chrome.tabs.sendMessage(tabId, { type: 'ANALYSIS_RESULT', payload });
        sendResponse({ success: true });
      }).catch((err) => {
        console.error('executeScript error', err);
        chrome.tabs.sendMessage(tabId, { type: 'ANALYSIS_RESULT', payload: { error: err.message || String(err) } });
        sendResponse({ success: false, error: String(err) });
      });
      // Keep channel open for async response
      return true;
    }
  });
  
  // This function is serialized and executed inside the page context by chrome.scripting.executeScript.
  // It must be self-contained and cannot refer to outer-scope variables.
  function runAnalysisInPage() {
    const result = {
      url: location.href,
      title: document.title,
      cookies_document: document.cookie || null,
      suspicious_forms: [],
      suspicious_scripts: [],
      mixed_content: false,
      heavy_redirects: false,
      external_iframes: [],
      heuristic_score: 0,
      notes: [],
      safe_guess: 'unknown'
    };
  
    try {
      // Cookies (first-party accessible via document.cookie)
      if (result.cookies_document) result.heuristic_score += 1;
  
      // Mixed content check (page loaded over HTTPS but loads http resources)
      if (location.protocol === 'https:') {
        const tags = Array.from(document.querySelectorAll('img[src^="http:"] , script[src^="http:"] , iframe[src^="http:"] , link[href^="http:"]'));
        if (tags.length) {
          result.mixed_content = true;
          result.heuristic_score += 2;
          result.notes.push('Mixed (insecure) resource requests found.');
        }
      }
  
      // Find suspicious forms (e.g., asking for credit card / password on non-https)
      const forms = Array.from(document.forms || []);
      forms.forEach((f) => {
        const inputs = Array.from(f.querySelectorAll('input, textarea, select'));
        const sensitive = inputs.filter(i => /password|cc-number|card-number|credit|cvc|cvv|ssn|social-security/i.test((i.name || '') + ' ' + (i.id || '') + ' ' + (i.placeholder || '') + ' ' + (i.type || '')));
        if (sensitive.length) {
          result.suspicious_forms.push({
            action: f.action || null,
            sensitive_fields: sensitive.map(i => i.name || i.id || i.placeholder || i.type || 'unnamed')
          });
          result.heuristic_score += 3;
        }
      });
  
      // Suspicious script sources (eval, remote inline, long encoded strings)
      const scripts = Array.from(document.scripts || []);
      scripts.forEach((s) => {
        const src = s.src || '';
        if (src && /eval\(|base64|data:text\/javascript|blob:/i.test(src)) {
          result.suspicious_scripts.push({ src });
          result.heuristic_score += 2;
        }
        if (!src && s.textContent && /eval\(|new Function|document.write\(/i.test(s.textContent)) {
          result.suspicious_scripts.push({ inline: true });
          result.heuristic_score += 2;
        }
      });
  
      // Iframes to other domains
      const iframes = Array.from(document.querySelectorAll('iframe'));
      iframes.forEach((ifr) => {
        try {
          const src = ifr.src || '';
          if (src) {
            const resolved = new URL(src, location.href);
            if (resolved.origin !== location.origin) {
              result.external_iframes.push(src);
              result.heuristic_score += 1;
            }
          }
        } catch (_) {}
      });
  
      // Redirects (detect meta refresh or JS redirects)
      const metaRefresh = Array.from(document.querySelectorAll('meta[http-equiv="refresh"]'));
      if (metaRefresh.length) {
        result.heavy_redirects = true;
        result.heuristic_score += 2;
        result.notes.push('Meta refresh found.');
      }
  
      // Large number of external resource domains (simple indicator of ad/malware networks)
      let resources = [];
      try { resources = performance.getEntriesByType('resource') || []; } catch (e) { resources = []; }
      const externalDomains = new Set();
      resources.forEach(r => {
        try {
          const u = new URL(r.name);
          if (u.origin !== location.origin) externalDomains.add(u.hostname);
        } catch (e) {}
      });
      if (externalDomains.size > 10) {
        result.heuristic_score += 1;
        result.notes.push('Loads resources from many 3rd-party domains.');
      }
  
      // Final heuristic category
      result.safe_guess = result.heuristic_score <= 2 ? 'likely-safe' : (result.heuristic_score <= 5 ? 'suspicious' : 'likely-malicious');
  
    } catch (e) {
      result.error = String(e && e.message ? e.message : e);
    }
    return result;
  }
  