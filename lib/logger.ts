export const log = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.log('[Findr]', ...args);
  }
};

export const logError = (...args: unknown[]) => {
  if (process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.error('[Findr]', ...args);
  }
};
