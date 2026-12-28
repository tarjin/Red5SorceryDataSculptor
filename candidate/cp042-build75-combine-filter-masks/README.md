# CP042 Build 75 — Combine Filter Masks candidate

Build 74 remains Production. Do not use this candidate for sensitive or irreplaceable data until qualified. No new analytical WASM is introduced.

## Candidate contract

- Two to five ordered operands, four binary operators maximum; unary NOT selects exactly one mask. The limit counts operand positions, including any repeated mask aliases.
- Same current Store and SRID lineage. AND, OR, AND_NOT, XOR. Each binary operation consumes the previous result and the next mask. Only explicit left-nested grouping is supported; NOT is unary only.
- GUI: editable name and output alias, add/remove/reorder (operator slots stay in position), expression preview, alias version warning, optional comments, independent workflow view/copy/export, measured progress and exact result preview. Preview refuses stale physical input versions rather than substituting newer ones.
- Read each operand in bounded aligned windows and pass bits through the existing Rust/WASM Boolean kernel; only the final output is written and verified. No intermediate MASK artifacts.
- Historical unary/binary workflows and physical Work Orders retain their grammar and behavior. For three to five operands, the Work Order binds a physical ordered chain; the Receipt records ordered logical aliases and every physical input. The original CREATE FILTER MASK operation identifier is retained for governance compatibility.

Example DS-WORKFLOW step (candidate only):

```
BEGIN
    USE STORE 'Fixture.csv';
    COMBINE MASKS (((('A_Mask' AND 'B_Mask') OR 'C_Mask') AND_NOT 'D_Mask') XOR 'E_Mask') AS 'Ordered_Result';
END;
```

The complete portable file also requires the usual REQUIRES and MASTER WORK ORDER declarations. Build 74 cannot import the expanded grammar. The h12 Production Handbook remains unchanged until this candidate is reviewed and accepted.

## Validation

Run `node release75-preview/verify-candidate.cjs` and `node release75-preview/chain-contract.cjs`. Browser acceptance uses the supplied Playwright suite against the candidate at 1440 and 1024 widths in disposable synthetic Suitcases. Native Windows/Edge, the N100 and full StatsCan-scale qualification remain separate.
