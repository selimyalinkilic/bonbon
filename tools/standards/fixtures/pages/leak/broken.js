const style = globalThis.document.createElement('style');
style.textContent = 'h1, p, button { margin: 0; color: red; }';
globalThis.document.head.append(style);
