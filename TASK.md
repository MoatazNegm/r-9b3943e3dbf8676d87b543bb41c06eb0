# Task: the same stage in another spelling is not a change back to ST_OPEN

`save.js` saves a stored card. A role without the right `a_reopen` may not take a card back to the stage `ST_OPEN`.
Two places check this: an early one (region r01) and a later one, after the new values are merged.

## The fault
Old cards can hold their stage in another spelling, for example `st_open`. When such a card is saved by a role without the right
(for example `r_shelf`) and the request sends the stage back just as it is stored, without `lines`, the early check answers 403
"no permission to take the card back to ST_OPEN". Nothing is being taken back: the save must be accepted (200).
Test F1 in `test/save.test.js` shows it; it fails now.

## What to do
In region r01 of `save.js`, decide whether the stored stage already is `ST_OPEN` by its canonical spelling, giving the same answer
as the later check in the same function does (`oldCanon`, including how it reads a stored value that is missing or not text).

- Stored stage is `ST_OPEN` in any spelling (`st_open`, ` ST_OPEN `, `St-Open`, `st open`) and the request sends `ST_OPEN` in any
  spelling: no refusal from r01, for any role. The stored spelling stays as it is (the later code does that already).
- A stored value that is not text is read as the later check reads it, through `String()`: the list `["st_open"]` reads as `st_open`,
  the number 5 as `5`.
- Stored stage is anything else, or missing, `null` or blank, and the request sends `ST_OPEN` in any spelling: as now, 403 with the
  same text for a role without the right, before the refusals for `lines` (403) and for an old copy (409).
- No stage in the request: r01 does nothing, as now.

## Rules
- Change only the lines between the markers of region r01, and add tests in `test/save.test.js`. Keep the markers.
- Use only names that `save.js` already has. No new imports, no other behaviour change, no rewriting of stored data.

## Success
`node --test` passes, with tests added for: the four spellings above, each sent back as stored and as `ST_OPEN`; missing, `null` and
blank stored stages still refused; a stored `st_make` still refused, with `lines` and with an old `rev` too; an old `rev` on a card
stored as `st_open` answers 409.
