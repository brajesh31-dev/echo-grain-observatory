# Echo Grain Observatory

![Original paired abstract grain instrument plate](site/grain.svg)

**A local educational arithmetic observatory for three invented pairs of 8 × 8 integer matrices.** Switch between signed difference and ratio, select comparison thresholds, exchange the channel order and inspect every calculated cell. A real computed grid, native keyboard navigation, exact per-cell receipts, class totals and a valid-only aggregate mean make the comparison reproducible.

The values are invented integers 0–9 without physical units. They are not satellite images, radar observations, reflectance, intensity, weather, geography, signals or any measured product. This is not SAR processing, Earth observation, detection, forecasting, physical analysis, field guidance or a scientific classifier. It does not contain real sites, people, targets, infrastructure or images.

## Open the classroom plate

Node 20+ runs native model tests without a third-party dependency. Serve the static site over ordinary HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the fixed catalogue is fetched locally. No outside runtime service, account or upload is implemented. The stylesheet, artwork, runtime, model and catalogue references carry deterministic content-derived version queries; see [testing](docs/TESTING.md).

## Inspect a difference

The default Woven contrast tile includes two original 64-cell arrays. The two small input plates display the exact integers in A and B. The larger derived plate shows one computed value and class symbol in each cell.

1. Difference B − A at threshold 2 classifies values ≥ +2 as Above, values ≤ −2 as Below, and the strict interior as Between. The default plate contains 20 Above, 12 Below, 32 Between and zero unavailable values. The arithmetic mean is exactly 3/8 = 0.375 across all 64 cells.
2. Select the first cell, Row 01 Column 01. A=1 and B=0, so difference is −1 and the class is Between. The selected receipt also reports the exact ratio separately, although Difference mode is active.
3. Move the selection with the arrow keys; Home/End move within a row and Ctrl+Home/End reach the plate endpoints. All selected coordinates refer only to the invented array, not geographic locations. The input plates emphasize the corresponding cell.
4. Set threshold 3. Counts become 9 Above, 4 Below, 51 Between and zero unavailable. The mean stays 0.375 because threshold changes classification only and not underlying values.

## Inspect a ratio and zero rule

Ratio B/A uses thresholds symmetric around one in this toy arithmetic presentation. For example, 1 ± 0.50 declares values ≥1.50 Above and values ≤0.50 Below, with the strict interior Between. Comparisons are exact integer cross-products, not conditions applied to rounded decimal display.

Switching the default Woven plate to Ratio mode chooses threshold 1 ± 0.50. There are 11 Above, 13 Below, 34 Between and 6 unavailable. The mean includes 58 valid cells, not the unavailable six; exact mean is 32485/29232, displayed 1.111 to three places. The first cell has A=1 and B=0, so zero is a valid ratio in that specific case and lies Below the lower boundary.

Now Swap A and B. The first cell becomes A=0 and B=1. The ratio is explicitly unavailable, not zero or infinity. Difference remains defined. Aggregate valid count becomes 56 and the exact mean is 147191/141120 (display 1.043). This demonstrates why changing the denominator can alter the valid set. The Zero pockets plate includes both 0/0 and positive B with A=0; both are unavailable. In the model, if every ratio is unavailable, the mean itself is unavailable rather than zero.

The Quiet bands plate has only small synthetic changes: Difference at threshold 2 gives 64 Between, no Above or Below and mean zero. These are specific deterministic exercise results, not scientific evidence. A threshold is a user-chosen arithmetic boundary, not a statistical or physical finding.

## Model and source

```text
invented paired integer arrays
            |
     choose A/B order
            |
   difference or ratio with zero rule
            |
   exact arithmetic threshold class
       /                  \
 selectable cells         class totals / valid mean
       |
 A/B / difference / ratio / reason receipt
```

Ratio classification uses four times (B−A) compared to the threshold numerator times A. The mean is derived from exact rational values, with unavailable entries excluded. The native model test uses a separately expressed comparison and independent BigInt rational mean; the UI tests assert actual DOM cell class counts and exact selected values. See [model](docs/MODEL.md) and [provenance](docs/PROVENANCE.md).

The official [NASA Space Apps 2025 Through the Radar Looking Glass: Revealing Earth Processes with SAR](https://www.spaceappschallenge.org/2025/challenges/through-the-radar-looking-glass-revealing-earth-processes-with-sar/) challenge provides broad conceptual inspiration for comparing two channels. The official indexed challenge result confirms that concept. This project is not an actual challenge submission, participation, award, endorsed tool or participant adaptation; no actual radar product, NASA asset, event data, source code or entrant work is incorporated. There is no attempt to derive scientific conclusions or investigate real sites.

## Verified hosted source preview

The [live arithmetic plate](https://brajesh31-dev.github.io/echo-grain-observatory/) was checked at the exact [source baseline 3104c64](https://github.com/brajesh31-dev/echo-grain-observatory/commit/3104c64f06390446771e75d730c4b66b45ff512e). [Pages run 52388132602](https://github.com/brajesh31-dev/echo-grain-observatory/actions/runs/52388132602) and [CodeQL run 52388132538](https://github.com/brajesh31-dev/echo-grain-observatory/actions/runs/52388132538) passed. Actual public native browser interactions were verified; a comprehensive independent public byte audit and public custom-404 byte verification remain deferred due to a host access boundary. The local HTTP and hosted fixture checks are separate.

The actual public Woven default showed 20 Above, 12 Below, 32 Between, zero unavailable, 64 valid and exact mean 3/8 (0.375). Ratio mode at 1±0.50 showed 11/13/34/6, 58 valid, exact mean 32485/29232 (1.111), with Row 01 Column 01 A=1, B=0 and active value 0.00. Swap made that cell A=0, B=1 and N/A, with 8/13/35/8, 56 valid, exact mean 147191/141120 (1.043). Reset restored the exact default.

The recorded security review showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. These checks describe finite synthetic arithmetic and point-in-time workflow and interface observations, not scientific SAR processing, actual observation or a comprehensive security certification. See [verification](docs/TESTING.md).

## Documentation and maintenance

- [Exact bounded arithmetic model](docs/MODEL.md)
- [Original synthetic plate provenance](docs/PROVENANCE.md)
- [Accessible cell navigation](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No runtime dependency, account, storage, telemetry, real data, external computation, arbitrary uploads, accessible sensors, or audio. Source preview only; no separate reuse license, release or registry action.
