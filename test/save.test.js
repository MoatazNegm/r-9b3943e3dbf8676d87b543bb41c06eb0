import test from 'node:test';
import assert from 'node:assert/strict';
import { card, save } from './helpers.js';

test('F1: a stage stored as "st_open" and sent back as stored is no change', () => {
    const r = save(card('st_open'), { stage: 'st_open', note: 'new' });
    assert.equal(r.code, 200, r.body?.error);
    assert.equal(r.stored.stage, 'st_open');
    assert.equal(r.stored.note, 'new');
});

test('a real change back to ST_OPEN is refused for r_shelf, also from an old copy', () => {
    for (const body of [{ stage: 'ST_OPEN' }, { stage: 'st open' }, { stage: 'ST_OPEN', rev: 0 }]) {
        const r = save(card('ST_MAKE'), body);
        assert.equal(r.code, 403);
        assert.match(r.body.error, /back to ST_OPEN/);
        assert.ok(r.unchanged);
    }
});

test('r_desk may take a card back to ST_OPEN', () => {
    const r = save(card('ST_MAKE'), { stage: 'ST_OPEN' }, ['r_desk']);
    assert.equal(r.code, 200);
    assert.equal(r.stored.stage, 'ST_OPEN');
});
