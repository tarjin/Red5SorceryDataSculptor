# CP041 Build 2 — usability review candidate

Review URL: https://red5sorcerydatasculptor.com/candidate/cp041-build2/
Public launcher commit: cf60725edd4b9884ae602d4fc7209be4ab75931b
Identical launcher blob: efd1f24e77cd4fb1fc3ba70a0425b776676f7302

## Approved changes
- All native application details/summary disclosures use larger right/down chevrons, full summary click affordance, hover and focus-visible styling. Existing nested Work Order selection controls remain unchanged.
- Remove the technical storage details disclosure and related runtime references from the Suitcase context panel. Governed storage metadata remains in the CERT and Directory HTML.
- CP041 already records original ZIP names for newly attached or reattached archives. Build 2 adds an explicit older-certificate explanation and retains the governed download fallback. Choose Replace ZIP with the original archive and certify; identical verified content reuses the existing PURP and records the original name in the new CERT. Old certificates remain immutable.
- No changes to analytical engine, storage conventions, purpose length bounds, ZIP verification or certification algorithm. CP041 Build 1 and production unchanged.

## Verification
All existing patch anchors passed against the CP036 base. Launcher and generated application executable JavaScript compiled successfully. Static checks confirmed removed panel, legacy note, original-name download, same-content reuse and retained Directory technical metadata. Source and public launcher blob identical. These are static and patch-pipeline checks, not browser acceptance.

## Browser acceptance
1. Open candidate in desktop Edge; verify collapsed and expanded chevrons across Announcements, Suitcase Purpose, ZIP contents, diagnostic consoles, Directory and Work Order tree, including keyboard focus and nested disclosures.
2. Open older Suitcase with original filename missing; confirm fallback explanation and verified governed-name download.
3. Replace ZIP with the original archive, certify, reopen and verify original name is displayed and used for download. Check SHA-256 and ensure PURP count does not increase for identical bytes.
4. Re-certify without changes; verify no duplicate PURP. Export Directory HTML and confirm original and governed names and verification status.
5. Confirm new attachment, replacement with different content, removal, and missing or altered ZIP refusal still work.

Not banked; production not promoted. Live deployment and browser integration acceptance pending.
