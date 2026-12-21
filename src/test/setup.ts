import '@testing-library/jest-dom';

Object.defineProperty(window, 'scrollTo', { value: jest.fn(), writable: true });

Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  value() {
    this.setAttribute('open', '');
  },
  configurable: true,
});
Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  value() {
    this.removeAttribute('open');
  },
  configurable: true,
});
