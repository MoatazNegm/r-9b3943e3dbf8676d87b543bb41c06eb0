# Contract: what surrounds the extract
`around.js` holds small stand-ins; their signatures and answers are fixed.

| name | input -> output | sample |
|---|---|---|
| `canonStage(v)` | any -> canonical spelling: trimmed, upper case, spaces and hyphens as `_`; `null` for blank or non-text | `' st-open '` -> `'ST_OPEN'`; `''`, `undefined`, `5` -> `null` |
| `actionRoleDenied(req, action)` | request, `'a_reopen'` -> `null` (allowed) or a refusal text | roles `['r_shelf']` -> `'refused: no permission to take the card back to ST_OPEN'`; `['r_desk']` -> `null` |
| `stageRoleRefusal(req, from, to)` | stored and sent stage -> `null` or a text; never answers for a target of ST_OPEN | |
| `linesDenied(req)` | request -> `null` or a text | |
| `staleRefusal(oldCard, sentRev)` | stored card, `rev` in the request -> `null` or `{ error }` | `rev` 0 against stored 1 -> `{ error }` |
| `reopenStateRefusal(oldCard)` | stored card -> `''` or a text | |

`saveCard(req, res)` in `save.js`: `req = { db: { cards }, params: { id }, roles, body }`; answers with `res.status(code).json(body)`
or `res.json(card)` (200). A refusal is `{ error }` and leaves the stored card unchanged.
`test/helpers.js`: `save(storedCard, body, roles)` -> `{ code, body, stored, unchanged }`.
