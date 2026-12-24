// Extract of the save of a stored card. Only the marked region is yours; keep everything else as it is.
import { STAGE, STAGE_VALUES, canonStage, actionRoleDenied, stageRoleRefusal, linesDenied, staleRefusal, reopenStateRefusal } from './around.js';

export const saveCard = (req, res) => {
    const db = req.db;
    const index = db.cards.findIndex(c => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'card not found' });
    const oldCard = db.cards[index];
    const { rev: sentRev, ...body } = req.body; req.body = body;

    { const sr = stageRoleRefusal(req, oldCard.stage, req.body.stage); if (sr) return res.status(403).json({ error: sr }); }
    // The role refusal of taking a card back to ST_OPEN answers first: before the refusals for the lines (403) and an old copy (409).
//==== region r01 ====
    if (req.body.stage !== undefined && canonStage(req.body.stage) === STAGE.ST_OPEN && (canonStage(String(oldCard.stage ?? '')) || String(oldCard.stage ?? '')) !== STAGE.ST_OPEN) { const dL = actionRoleDenied(req, 'a_reopen'); if (dL) return res.status(403).json({ error: dL }); }
//==== end r01 ====
    if (req.body.lines !== undefined) { const lw = linesDenied(req); if (lw) return res.status(403).json({ error: lw }); }
    { const st = staleRefusal(oldCard, sentRev); if (st) return res.status(409).json(st); }

    const updated = { ...oldCard, ...req.body };
    const stOld = String(oldCard.stage ?? '');
    let stChanged = false;
    if (req.body.stage !== undefined) {
        const canonS = canonStage(req.body.stage);
        const oldCanon = canonStage(stOld) || stOld;
        if (!canonS || !(STAGE_VALUES.includes(canonS) || canonS === oldCanon)) return res.status(400).json({ error: 'refused: not a stage' });
        updated.stage = canonS === oldCanon ? oldCard.stage : canonS; // the same stage keeps its stored spelling
        stChanged = canonS !== oldCanon;
    }
    if (stChanged && updated.stage === STAGE.ST_OPEN) {
        const dL = actionRoleDenied(req, 'a_reopen'); if (dL) return res.status(403).json({ error: dL });
        const sL = reopenStateRefusal(oldCard); if (sL) return res.status(400).json({ error: sL });
    }
    updated.rev = oldCard.rev + 1;
    db.cards[index] = updated;
    return res.json(updated);
};
