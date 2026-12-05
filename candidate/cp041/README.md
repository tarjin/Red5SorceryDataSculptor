# CP041 — Suitcase context usability candidate

Build derived from CP040, with existing application and candidate preserved.

## Accepted scope
- New certifications require at least 10 characters after trimming; retain the 8,000-character input limit and reject NUL. Live counter and disabled certification until valid.
- Existing certificates remain readable, including prior short purpose values and legacy certificates. New certificates with an attached ZIP record its original portable filename alongside its governed PURP identity, byte count and SHA-256. Existing files remain immutable.
- Verified ZIPs display their original name when recorded; Download ZIP rechecks the same File snapshot (structure, length, SHA-256) and requests a local browser download using that name. Old records fall back to governed names. Reattaching identical bytes can add original-name metadata without creating a duplicate PURP. New files must have portable ZIP filenames.
- Technical storage details retain the governed filename. No remote transfer or extraction.
- Directory HTML includes recorded purpose, session certificate identity/time, ZIP names, size and verification checked at export. Unsaved edits are excluded. Directory inventory is still the last completed scan.

## Validation
Actual CP040-derived patch pipeline executed against the CP036 base, with generated executable script syntax checked. Pure helper checks passed: 9/10-character boundary, whitespace-only, valid and traversal filenames. Certificate generation/parsing round trips passed using a mock DOM for legacy/no ZIP/CP040/CP041 cases and unsafe original filename rejection. These are not browser integration tests.

## Acceptance pending
Desktop Edge: try 9 and 10 characters; attach an original ZIP; certify; reopen; download under original name; compare SHA-256; recertify without edits and confirm PURP count unchanged; export Directory and inspect context; remove or alter a referenced archive and confirm verification/download refusal. Reattaching the original CP040 ZIP should preserve the existing PURP when bytes match.
