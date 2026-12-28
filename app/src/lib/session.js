// The signed-in user, kept across refreshes.
export const session = {
  get: () => JSON.parse(localStorage.getItem('session') || 'null'),
  set: (value) => localStorage.setItem('session', JSON.stringify(value)),
  clear: () => localStorage.removeItem('session'),
};
