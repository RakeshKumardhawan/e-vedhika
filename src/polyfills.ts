if (typeof window !== 'undefined' && typeof (window as any).process === 'undefined') {
  (window as any).process = {
    env: {},
    browser: true,
    version: '',
    platform: 'browser',
    nextTick: (fn: (...args: any[]) => void, ...args: any[]) => {
      Promise.resolve().then(() => fn(...args));
    },
  };
}

// Polyfill crypto.randomUUID for non-secure contexts (HTTP) and older browsers
if (typeof window !== 'undefined') {
  if (!window.crypto) {
    (window as any).crypto = {};
  }
  if (typeof window.crypto.randomUUID !== 'function') {
    (window.crypto as any).randomUUID = function () {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };
  }
}
if (typeof globalThis !== 'undefined') {
  if (!globalThis.crypto) {
    (globalThis as any).crypto = {};
  }
  if (typeof globalThis.crypto.randomUUID !== 'function') {
    (globalThis.crypto as any).randomUUID = function () {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };
  }
}

// Polyfills for Windows 7 / 8 / 8.1 browsers (Chrome 87-109, Edge 88-109, Firefox 78-115 ESR)
if (typeof (Object as any).hasOwn !== 'function') {
  (Object as any).hasOwn = function (obj: object, prop: PropertyKey) {
    return obj != null && Object.prototype.hasOwnProperty.call(obj, prop);
  };
}

if (typeof (Array.prototype as any).at !== 'function') {
  (Array.prototype as any).at = function (n: number) {
    n = Math.trunc(n) || 0;
    if (n < 0) n += this.length;
    if (n < 0 || n >= this.length) return undefined;
    return this[n];
  };
}

if (typeof (String.prototype as any).at !== 'function') {
  (String.prototype as any).at = function (n: number) {
    n = Math.trunc(n) || 0;
    if (n < 0) n += this.length;
    if (n < 0 || n >= this.length) return undefined;
    return String(this).charAt(n);
  };
}

if (typeof (Array.prototype as any).findLast !== 'function') {
  (Array.prototype as any).findLast = function (predicate: (v: any, i: number, a: any[]) => boolean, thisArg?: any) {
    for (let i = this.length - 1; i >= 0; i--) {
      if (predicate.call(thisArg, this[i], i, this)) return this[i];
    }
    return undefined;
  };
}

if (typeof (Array.prototype as any).findLastIndex !== 'function') {
  (Array.prototype as any).findLastIndex = function (predicate: (v: any, i: number, a: any[]) => boolean, thisArg?: any) {
    for (let i = this.length - 1; i >= 0; i--) {
      if (predicate.call(thisArg, this[i], i, this)) return i;
    }
    return -1;
  };
}

if (typeof (globalThis as any).structuredClone !== 'function') {
  (globalThis as any).structuredClone = function (val: any) {
    return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
  };
}

if (typeof AbortSignal !== 'undefined' && typeof (AbortSignal as any).timeout !== 'function') {
  (AbortSignal as any).timeout = function (ms: number) {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(new DOMException('TimeoutError', 'TimeoutError')), ms);
    return ctrl.signal;
  };
}
