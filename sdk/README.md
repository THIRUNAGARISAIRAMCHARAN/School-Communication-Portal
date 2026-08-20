# XYZ AI — Embeddable SDK

Two SDKs for integrating XYZ AI into any application:

---

## 1. React SDK (`@xyz-ai/react-widget`)

### Installation
```bash
npm install @xyz-ai/react-widget
```

### Quick Start
```jsx
import { XYZAIWidget } from '@xyz-ai/react-widget';

function App() {
  return (
    <XYZAIWidget
      serverUrl="http://localhost:5000"
      token="your-jwt-token"
      userId="user-123"
      role="student"
      language="en"
      position="bottom-right"
      theme="dark"
      onEscalate={(data) => console.log('Escalated:', data)}
    />
  );
}
```

### Using the Hook
```jsx
import { useXYZAI } from '@xyz-ai/react-widget';

function ChatComponent() {
  const { messages, sendMessage, isTyping, isConnected } = useXYZAI({
    serverUrl: 'http://localhost:5000',
    token: 'your-jwt-token',
    language: 'en',
  });

  return (
    <div>
      {messages.map(m => <p key={m.id}>{m.content}</p>)}
      <button onClick={() => sendMessage('Hello!')}>Send</button>
    </div>
  );
}
```

---

## 2. Vanilla JS SDK

### Via Script Tag
```html
<script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
<script src="xyz-ai.js"></script>
<link rel="stylesheet" href="xyz-ai.css" />

<script>
  XYZAI.init({
    serverUrl: 'http://localhost:5000',
    token: 'your-jwt-token',
    language: 'en',
    position: 'bottom-right',
    theme: 'dark',
    onMessage: (msg) => console.log(msg),
    onEscalate: (data) => console.log(data),
  });
</script>
```

### Via Data Attributes
```html
<div id="xyz-ai-widget"
     data-server="http://localhost:5000"
     data-token="jwt-token"
     data-language="en"
     data-position="bottom-right"
     data-theme="dark">
</div>
```

### Public API
```js
XYZAI.sendMessage('Hello!');
XYZAI.open();
XYZAI.close();
XYZAI.toggle();
XYZAI.getMessages();
XYZAI.destroy();
```
