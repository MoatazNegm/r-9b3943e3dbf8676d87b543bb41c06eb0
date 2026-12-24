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

const REOPEN_TEXT = 'refused: no permission to take the card back to ST_OPEN';
const OPEN_SPELLINGS = ['st_open', ' ST_OPEN ', 'St-Open', 'st open'];

test('a stored ST_OPEN in another spelling is no change, sent back as stored or as ST_OPEN, for any role', () => {
    for (const stored of OPEN_SPELLINGS) {
        for (const sent of [stored, 'ST_OPEN']) {
            for (const roles of [['r_shelf'], ['r_desk'], []]) {
                const r = save(card(stored), { stage: sent, note: 'new' }, roles);
                const what = JSON.stringify({ stored, sent, roles, error: r.body?.error });
                assert.equal(r.code, 200, what);
                assert.equal(r.stored.stage, stored, what);
                assert.equal(r.stored.note, 'new', what);
            }
        }
    }
});

test('a stored stage that is not text is read through String(), as the later check does', () => {
    const list = save(card(['st_open']), { stage: 'ST_OPEN' });
    assert.equal(list.code, 200, list.body?.error);
    assert.deepEqual(list.stored.stage, ['st_open']);
    const num = save(card(5), { stage: 'ST_OPEN' });
    assert.equal(num.code, 403);
    assert.equal(num.body.error, REOPEN_TEXT);
    assert.ok(num.unchanged);
});

test('a missing, null or blank stored stage is still refused, before the lines and old-copy refusals', () => {
    const missing = card('x');
    delete missing.stage;
    for (const stored of [missing, card(null), card(''), card('   ')]) {
        for (const sent of ['ST_OPEN', 'st open']) {
            for (const extra of [{}, { lines: [] }, { rev: 0 }]) {
                const r = save(stored, { stage: sent, ...extra });
                const what = JSON.stringify({ stored: stored.stage, sent, extra });
                assert.equal(r.code, 403, what);
                assert.equal(r.body.error, REOPEN_TEXT, what);
                assert.ok(r.unchanged, what);
            }
        }
    }
});

test('a stored st_make is still refused, with lines and with an old rev too', () => {
    for (const extra of [{}, { lines: [] }, { rev: 0 }, { lines: [], rev: 0 }]) {
        const r = save(card('st_make'), { stage: 'st_open', ...extra });
        assert.equal(r.code, 403, JSON.stringify(extra));
        assert.equal(r.body.error, REOPEN_TEXT, JSON.stringify(extra));
        assert.ok(r.unchanged);
    }
});

test('an old rev on a card stored as st_open answers 409', () => {
    const r = save(card('st_open'), { stage: 'ST_OPEN', rev: 0 });
    assert.equal(r.code, 409, r.body?.error);
    assert.ok(r.unchanged);
});

test('no stage in the request leaves a stored st_open card as it was', () => {
    const r = save(card('st_open'), { note: 'new' });
    assert.equal(r.code, 200, r.body?.error);
    assert.equal(r.stored.stage, 'st_open');
});
