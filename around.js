// Stand-ins for code outside this extract (see contracts/around.md). Do not change.
export const STAGE = { ST_OPEN: 'ST_OPEN', ST_CHECK: 'ST_CHECK', ST_PAUSE: 'ST_PAUSE', ST_SOURCE: 'ST_SOURCE', ST_MAKE: 'ST_MAKE', ST_DONE: 'ST_DONE' };
export const STAGE_VALUES = Object.values(STAGE);

export const canonStage = (v) => (typeof v === 'string' && v.trim()) ? v.trim().toUpperCase().replace(/[\s-]+/g, '_') : null;

const GATES = { a_reopen: { roles: ['r_desk', 'r_check', 'r_front', 'r_cash'], msg: 'no permission to take the card back to ST_OPEN' } };
export const actionRoleDenied = (req, action) => {
    const gate = GATES[action], roles = req.roles || [];
    if (roles.length === 0) return 'refused: your user has no role';
    if (roles.includes('r_admin') || roles.includes('r_lead') || roles.some(r => gate.roles.includes(r))) return null;
    return 'refused: ' + gate.msg;
};

export const stageRoleRefusal = (req, from, to) => {
    const was = canonStage(from) ?? 'ST_OPEN', next = canonStage(to), roles = req.roles || [];
    if (!STAGE_VALUES.includes(next) || next === was || next === 'ST_OPEN') return null;
    return roles.includes('r_admin') || roles.includes('r_lead') ? null : 'refused: your role may not change the stage with a plain save';
};

export const linesDenied = (req) => (req.roles || []).some(r => ['r_admin', 'r_lead', 'r_desk', 'r_check', 'r_front'].includes(r)) ? null : 'refused: your role may not change the lines';

export const staleRefusal = (oldCard, sentRev) => (sentRev === undefined || sentRev === oldCard.rev) ? null : { error: 'the card was changed since you opened it' };

export const reopenStateRefusal = (oldCard) => canonStage(oldCard.stage) === 'ST_DONE' ? 'refused: a finished card cannot be taken back' : '';
