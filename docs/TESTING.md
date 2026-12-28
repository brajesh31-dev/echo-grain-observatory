# Verification and deployment

Run npm test using Node 20+. Eight native tests cover original array formulas and exact bounds; all 900 possible single-cell sample pair/mode/threshold classifications; 54 aggregate combinations and 3,456 cell results with independently computed exact BigInt rational mean; known default, swapped and zero-denominator examples including no valid mean; 384 keyboard arrow/row endpoint and 128 global endpoints; invalid shape, values, mode, threshold and fraction errors; and exact canonical URL, CSP and content-hash references. No package installation or external dataset is required for native tests. Run node --check on the model, adapter and both tests. All are readable multiline developer source.

HTML references style.css, grain.svg and app.mjs with a version query formed from first 12 hexadecimal SHA-256 characters of exact content. The application imports model.mjs and fetches catalogue.json using their own content-derived queries; the custom 404 references the versioned stylesheet. The native static test confirms hashes from actual bytes. After a source edit recompute leaf contents (model, catalogue, artwork, CSS), application import/fetch references, and then HTML's application reference. These are deterministic cache-version labels, not security integrity metadata.

The actual-browser fixture uses an approved existing Chrome-family executable and pinned test-only playwright@1.62.1. In a permitted environment install the test package with scripts disabled and no browser installer, set CHROMIUM_PATH to the existing executable and run npm run test:browser. Missing executable fails rather than downloading a browser. The fixture serves only static files on loopback at /echo-grain-observatory/ using an ephemeral port.

Eight journeys span 1280, 768, 390 and 320 CSS pixels in both standard and reduced motion. They assert actual 64 derived-cell DOM nodes, exact class counts, all 64 raw values per side, selected A/B/ratio/difference/class/mean receipts, keyboard focus and row/global endpoints, threshold changes, ratio mode default, zero numerator versus zero denominator, channel swap, reset, Zero pockets 0/0 unavailable, Quiet bands, document overflow and no external requests or uncaught runtime errors. A separate interception returns malformed catalogue, verifies explicit retry/recovery, then checks real fixture HTTP 404. Local static/model/HTTP verification is distinct from hosted actual browser execution; the recorded hosted checks are below.

Pinned Pages runs native tests and real browser verification before uploading only the site directory; a downstream deployment job receives necessary Pages and identity-token permissions. Separate CodeQL scans JS/TS and Actions with full commit pins. No runtime external dependency or network account, backend, credential, license/release, package registry or external-data acquisition is configured.

Troubleshooting: serve over HTTP. Retry loads only the local catalogue. If ratio is unavailable, A is zero, not a missing image or failure of a real sensor. Swap changes the denominator, while threshold changes class only and not the underlying mean. Reset returns the current tile to its original order and Difference mode. If all ratio cells are unavailable, no mean exists. These arithmetic results do not support actual SAR, environmental, security or other physical interpretation.


## Recorded hosted verification and public interaction

The exact [source baseline 3104c64](https://github.com/brajesh31-dev/echo-grain-observatory/commit/3104c64f06390446771e75d730c4b66b45ff512e) passed [Pages run 52388132602](https://github.com/brajesh31-dev/echo-grain-observatory/actions/runs/52388132602), including the native model/static and actual hosted browser matrix with local loopback fixture retry and HTTP 404, and [CodeQL run 52388132538](https://github.com/brajesh31-dev/echo-grain-observatory/actions/runs/52388132538). The independent local source HTTP fixture matched ten static paths, the root alias, its custom 404 and seven content-versioned references. Those are local/hosted fixture checks rather than direct public asset observations. A comprehensive independent public HTTP byte audit and public custom-404 byte verification are deferred because of a host access boundary; neither is claimed as completed.

The following actual visible public native browser interactions were separately confirmed. Class order is Above / Below / Between / Unavailable; means are valid-only.

| Action | Actual class counts | Valid | Exact mean and displayed decimal |
|---|---|---:|---|
| Default Woven, difference ±2 | 20 / 12 / 32 / 0 | 64 | 3/8; 0.375 |
| Ratio, 1±0.50 | 11 / 13 / 34 / 6 | 58 | 32485/29232; 1.111 |
| Swap A and B in Ratio | 8 / 13 / 35 / 8 | 56 | 147191/141120; 1.043 |
| Reset | 20 / 12 / 32 / 0 | 64 | 3/8; 0.375 |

At Row 01 Column 01, the unswapped ratio showed A=1 and B=0, active 0.00. Swapping showed A=0 and B=1, active N/A. The latter is unavailable, not a zero value or infinite estimate. Aggregate valid count and mean changed accordingly. These observed interface receipts confirm the bounded arithmetic behavior over invented arrays; they are not physical measurements, actual radar imagery, observations, scientific classifications or forecasts.

At the recorded security check, CodeQL, malware, Dependabot and secret-scanning open alert lists were all zero. The repository was observed with only main, zero open pull requests and issues, website, sixteen topics, Discussions and automatic deletion of merged branches. These are point-in-time configuration and alert observations, not comprehensive security or permanent state guarantees.

The official indexed challenge citation remains conceptual only, with its source-access limitation recorded in [provenance](PROVENANCE.md). No actual SAR data, location, people, participant materials, audio, event submission/award, affiliation, software reuse license, release or package registry is claimed. The evidence-only documentation update preserves runtime, original illustration, synthetic catalogue, tests, workflows and content-version references byte-for-byte.
