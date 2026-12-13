// A tiny shared store for the app shell. No framework, no backend.
// The 3D stadium keeps its own local seat list; it reports that list here,
// so My Tickets and the account page can read the current booking.

const listeners = new Set();

const state = {
  route: { name: 'home', params: {}, path: '/' },
  matches: [],
  selectedMatchId: null,
  booking: { matchId: null, seats: [], total: 0, active: false },
  // Mock only. Nothing here is checked against a server.
  session: { status: 'guest', name: null, email: null },
  notices: [],
  tickets: [],
};

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(reason) {
  for (const fn of listeners) fn(state, reason);
}

export function set(patch, reason = 'set') {
  Object.assign(state, patch);
  emit(reason);
}

export function setBooking(patch) {
  state.booking = { ...state.booking, ...patch };
  emit('booking');
}

export function setSeats(seats) {
  state.booking = {
    ...state.booking,
    seats,
    total: seats.reduce((sum, s) => sum + s.price, 0),
    active: seats.length > 0,
  };
  emit('booking');
}

export function signInMock() {
  state.session = { status: 'member', name: 'أحمد المالح', email: 'ahmed@example.com' };
  emit('session');
}

export function signOut() {
  state.session = { status: 'guest', name: null, email: null };
  emit('session');
}

export function markNoticeRead(id) {
  state.notices = state.notices.map(n => (n.id === id ? { ...n, read: true } : n));
  emit('notices');
}

export function markAllNoticesRead() {
  state.notices = state.notices.map(n => ({ ...n, read: true }));
  emit('notices');
}

export function unreadCount() {
  return state.notices.filter(n => !n.read).length;
}
