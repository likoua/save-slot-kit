import test from 'node:test';
import assert from 'node:assert/strict';
import {createSlots} from './slots.mjs';

function setup() {
  const data = new Map();
  const storage = {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v)};
  const opts = {name:'demo', storage, validate:s => Number.isInteger(s.level)};
  return {storage, opts, slots:createSlots(opts)};
}

test('snapshot, empty slots and isolation', () => {
  const {slots, opts} = setup();
  const state = {level:1};
  slots.save(1, state);
  state.level++;
  assert.equal(slots.load(1).level, 1);
  assert.equal(slots.load(2), null);
  assert.equal(createSlots({...opts, name:'another'}).load(1), null);
  assert.throws(() => slots.load(4), RangeError);
});

test('corrupt content is protected', () => {
  const {storage, slots} = setup();
  storage.setItem('slots:demo:2', '{');
  assert.equal(slots.list()[1].status, 'invalid');
  assert.throws(() => slots.save(2, {level:2}), /Protected/);
  assert.equal(storage.getItem('slots:demo:2'), '{');
});

test('older schema stays intact', () => {
  const {slots, opts} = setup();
  slots.save(1, {level:1});
  const next = createSlots({...opts, version:2});
  assert.equal(next.inspect(1).status, 'incompatible');
  assert.throws(() => next.load(1));
  assert.throws(() => next.save(1, {level:2}));
  assert.equal(slots.load(1).level, 1);
});

test('validation and quota errors', () => {
  const {slots, storage} = setup();
  slots.save(1, {level:3});
  assert.throws(() => slots.save(1, {level:'bad'}), TypeError);
  storage.setItem = () => { throw new Error('Quota'); };
  assert.throws(() => slots.save(1, {level:4}), /Quota/);
  assert.equal(slots.load(1).level, 3);
});

test('silent adapter failure is detected', () => {
  const {slots, storage} = setup();
  storage.setItem = () => {};
  assert.throws(() => slots.save(1, {level:2}), /verification/);
});
