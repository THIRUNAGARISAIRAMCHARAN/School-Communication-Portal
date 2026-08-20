/**
 * XYZ AI School Assistant - Vanilla JS SDK
 * 
 * Usage:
 * <script 
 *   src="https://your-domain.com/sdk/vanilla/xyz-ai.js"
 *   data-user-id="student123"
 *   data-role="student"
 *   data-token="jwt_token_here"
 *   data-server-url="http://localhost:3000"
 *   id="xyz-ai-script"
 * ></script>
 */

(function() {
  // Prevent multiple initializations
  if (window.XYZAIWidgetInitialized) return;
  window.XYZAIWidgetInitialized = true;

  // Extract config from script tag data attributes
  const scriptTag = document.getElementById('xyz-ai-script') || document.currentScript;
  
  if (!scriptTag) {
    console.error('XYZ AI Widget: Could not find script tag configuration.');
    return;
  }

  const config = {
    userId: scriptTag.getAttribute('data-user-id') || '',
    role: scriptTag.getAttribute('data-role') || 'student',
    token: scriptTag.getAttribute('data-token') || '',
    serverUrl: scriptTag.getAttribute('data-server-url') || 'http://localhost:3000',
    theme: scriptTag.getAttribute('data-theme') || 'light'
  };

  // Create Shadow DOM host container to isolate styles
  const container = document.createElement('div');
  container.id = 'xyz-ai-widget-container';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style.right = '20px';
  container.style.zIndex = '9999';
  document.body.appendChild(container);

  // Attach shadow root
  const shadow = container.attachShadow({ mode: 'open' });

  // Add styles
  const style = document.createElement('style');
  style.textContent = `
    .fab {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      border: none;
      box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      transition: transform 0.2s ease;
      position: absolute;
      bottom: 0;
      right: 0;
      z-index: 2;
    }
    .fab:hover {
      transform: scale(1.05);
    }
    .iframe-container {
      width: 360px;
      height: 600px;
      max-height: calc(100vh - 100px);
      background: ${config.theme === 'dark' ? '#1e293b' : '#ffffff'};
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      overflow: hidden;
      position: absolute;
      bottom: 80px;
      right: 0;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      transform-origin: bottom right;
      transform: scale(0);
      opacity: 0;
      pointer-events: none;
      z-index: 1;
      border: 1px solid ${config.theme === 'dark' ? '#334155' : '#e2e8f0'};
    }
    .iframe-container.open {
      transform: scale(1);
      opacity: 1;
      pointer-events: all;
    }
    iframe {
      width: 100%;
      height: 100%;
      border: none;
    }
  `;
  shadow.appendChild(style);

  // Iframe container
  const iframeContainer = document.createElement('div');
  iframeContainer.className = 'iframe-container';
  
  // Construct URL with query parameters for the Next.js frontend embedded route
  // Assuming frontend handles /embed route
  const queryParams = new URLSearchParams({
    embed: 'true',
    userId: config.userId,
    role: config.role,
    token: config.token,
    theme: config.theme
  });
  
  const iframe = document.createElement('iframe');
  iframe.src = `${config.serverUrl}?${queryParams.toString()}`;
  iframe.title = "XYZ AI Assistant";
  iframe.allow = "microphone"; // Allow voice features
  
  iframeContainer.appendChild(iframe);
  shadow.appendChild(iframeContainer);

  // FAB button
  let isOpen = false;
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.innerHTML = '💬';
  
  fab.onclick = function() {
    isOpen = !isOpen;
    if (isOpen) {
      iframeContainer.classList.add('open');
      fab.innerHTML = '✕';
    } else {
      iframeContainer.classList.remove('open');
      fab.innerHTML = '💬';
    }
  };
  
  shadow.appendChild(fab);

  // Expose API to window
  window.XYZAI = {
    open: () => {
      if (!isOpen) fab.click();
    },
    close: () => {
      if (isOpen) fab.click();
    },
    setConfig: (newConfig) => {
      Object.assign(config, newConfig);
      const newParams = new URLSearchParams({
        embed: 'true',
        userId: config.userId,
        role: config.role,
        token: config.token,
        theme: config.theme
      });
      iframe.src = `${config.serverUrl}?${newParams.toString()}`;
    }
  };

})();
