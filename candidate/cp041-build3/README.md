# CP041 Build 3 — explicit context acceptance and header simplification

Review URL: https://red5sorcerydatasculptor.com/candidate/cp041-build3/

## Approved changes
- Remove disabled, unimplemented Save to Browser and Recover Session controls, in-app tagline and header divider.
- Opening a Suitcase retrieves previous context but requires explicit certification in the current session. Explain review, acceptance, or revision.
- Disable Certify Suitcase after successful certification when context is unchanged; re-enable for valid changes, disable again on revert. Enforce handler guard too. Reopening always requires acceptance.
- Compare trimmed purpose as written to CERT; verified identical ZIP content with identical original name is a no-op. Missing original name, changed name, changed bytes, or removal remains a change. Old CERT/PURP artifacts preserved.
- No analytical engine change. Production and prior candidates remain unchanged.

## Verification
Patch pipeline executed against fetched base with simulated browser shell and mocked fingerprint response (pinned fingerprint check remains). Launcher and generated inline JavaScript syntax compiled. Five dirty-state cases passed; header removals and handler/UI guards checked. Real browser/filesystem integration not tested.

## Acceptance
Open existing Suitcase, review prior context, certify unchanged once; reopen panel and verify button disabled. Edit purpose, revert, edit again and certify; check one new CERT per acceptance. Try identical ZIP, same bytes under different original name, different ZIP, remove/undo, invalid purpose. Reopen Suitcase and verify certification enabled. Verify header, Directory export and existing ZIP warnings/download. Not banked.
