/** Synchronous, versioned slots backed by a Web Storage compatible adapter. */
export function createSlots({ storage = globalThis.localStorage, name, count = 3,
                              version = 1, validate = () => true } = {}) {
  if (typeof name !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(name) ||
      !Number.isInteger(count) || count < 1 || count > 100 ||
      !Number.isSafeInteger(version) || version < 1 || typeof validate !== 'function') {
    throw new TypeError('Invalid slot configuration');
  }
  function key(slot) {
    if (!Number.isInteger(slot) || slot < 1 || slot > count) throw new RangeError('Invalid slot');
    return 'slots:' + name + ':' + slot;
  }
  function inspect(slot) {
    const raw = storage.getItem(key(slot));
    if (raw === null) return {slot, status: 'empty'};
    try {
      const record = JSON.parse(raw);
      if (record.version !== version) return {slot, status: 'incompatible'};
      if (Number.isSafeInteger(record.time) && record.state != null &&
          validate(record.state) === true) {
        return {slot, status: 'ready', time: record.time, state: record.state};
      }
    } catch {
      // Keep unreadable records intact.
    }
    return {slot, status: 'invalid'};
  }
  function save(slot, state) {
    const id = key(slot);
    const before = inspect(slot);
    if (!['empty', 'ready'].includes(before.status)) throw new Error('Protected slot');
    const raw = JSON.stringify({version, time: Date.now(), state});
    const copy = JSON.parse(raw).state;
    if (copy == null || validate(copy) !== true) throw new TypeError('Invalid state');
    storage.setItem(id, raw);
    if (storage.getItem(id) !== raw) throw new Error('Write verification failed');
    return inspect(slot);
  }
  function load(slot) {
    const entry = inspect(slot);
    if (entry.status === 'empty') return null;
    if (entry.status !== 'ready') throw new Error('Protected slot');
    return entry.state;
  }
  const list = () => Array.from({length: count}, (_, i) => inspect(i + 1));
  return {save, load, inspect, list};
}
