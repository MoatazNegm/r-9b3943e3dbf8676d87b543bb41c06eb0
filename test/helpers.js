// Made-up data and one call of the save.
import { saveCard } from '../save.js';
export const card = (stage, over = {}) => ({ id: 'c1', stage, note: 'old', rev: 1, lines: [{ id: 'l1', qty: 2 }], ...over });
// -> { code, body, stored, unchanged }
export const save = (stored, body, roles = ['r_shelf']) => {
    const db = { cards: [structuredClone(stored)] }, out = { code: 200, body: undefined };
    const res = { status: (c) => { out.code = c; return res; }, json: (b) => { out.body = b; return res; } };
    saveCard({ db, params: { id: stored.id }, roles, body: structuredClone(body) }, res);
    return { ...out, stored: db.cards[0], unchanged: JSON.stringify(db.cards[0]) === JSON.stringify(stored) };
};
