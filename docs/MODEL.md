# Integer plate model and exact arithmetic

Every plate contains two 8 × 8 arrays of nonnegative integers from zero to nine inclusive. Each element is invented and unitless. The model validates exact array shape, integer type, range and bounded metadata; it does not accept arbitrary files, real images, spatial metadata or observed signals. The index of a cell is 8r+c, with zero-based row and column. Visible labels add one. There is no coordinate transform, geolocation or physical spacing.

The original A and B arrays are stored in local JSON. Swap exchanges their roles for the arithmetic, preserving original fixture bytes. Ratio's denominator is always the current A value. Reset restores original order, Difference mode, its default threshold of two, and the first cell. Changing tile begins a fresh exercise; changing mode resets its threshold while preserving the selected cell and current channel order.

## Difference

Difference value d = B−A is an integer from −9 through +9. A threshold t is selected from {1,2,3,4,5}. The class is Above for d≥t, Below for d≤−t, and Between otherwise. Boundary inclusion is intentional and explicit. Every difference value is defined, even when A and B are both zero. No division, normalization or calibration is involved.

## Ratio

Ratio value q = B/A is exact for integer B and positive integer A. Its range is zero through nine in the fixed input domain. If A=0, the value is unavailable regardless of B, including both 0/0 and positive numerator divided by zero. No epsilon, pseudocount, clipping, zero substitution or infinity is used. If B=0 and A is positive, q is genuinely zero. These cases are distinguished in the cell receipt.

Choose an integer k from {1,2,3,4}, representing the threshold k/4 around one. Upper boundary is 1+k/4 and lower is 1−k/4. Above means q≥upper, Below means q≤lower and Between means strict interior. For valid A, compare 4(B−A) with ±kA using integers. This is mathematically equivalent to comparing q with the two exact boundaries, but avoids decimal-rounding ambiguity. It is not a distribution, probability or symmetric logarithmic ratio model. The displayed two decimal values are rounded presentations only; the exact selected ratio is a reduced fraction.

## Exact aggregate receipt

The four class counts sum to all 64 cells. Valid count is exactly 64 minus unavailable count. Difference values sum as integers. For valid ratios use the common exact denominator 2520, divisible by every positive allowed A (1–9), so each ratio contributes B×2520/A, an integer. Accumulate those integers, then divide by 2520 times the valid count. Difference mean is sum divided by its valid count. Reduce the mean fraction by integer greatest common divisor and display its decimal rounded to three places. No mean exists when valid count is zero; use null and an explicit unavailable message. It is not a mean of rounded cell displays or a weighted physical measure. Threshold choices change the classes, not the active values or mean; swapping or changing the tile can change the mean or valid count.

| Invented tile / mode / threshold | Above | Below | Between | Unavailable | Exact mean |
|---|---:|---:|---:|---:|---|
| Woven / difference / 2 | 20 | 12 | 32 | 0 | 3/8 |
| Woven / difference / 3 | 9 | 4 | 51 | 0 | 3/8 |
| Woven / ratio / 1±0.50 | 11 | 13 | 34 | 6 | 32485/29232 |
| Woven swapped / ratio / 1±0.50 | 8 | 13 | 35 | 8 | 147191/141120 |
| Zero pockets / ratio / 1±0.50 | 7 | 23 | 9 | 25 | 20071/24570 |
| Quiet bands / difference / 2 | 0 | 0 | 64 | 0 | 0 |

These are deterministic outputs of the fixture, not environmental or physical conclusions. Ratio mean and arithmetic difference are not interchangeable.

## Selected cell and native focus

One selected index is always in 0–63. The visual table shows class symbol and display value, and the native button accessible name lists row/column, both input values, active result and classification. Selected cell receipt provides raw A/B, exact difference and ratio, active value, class and reason. A cell selection does not modify formula, threshold, counts or other cells.

Arrow left/right and up/down move to an adjacent index with a clamped boundary, not wrap. Home and End reach first/last column of the current row, Ctrl+Home/End reach index 0/63. Exactly one matrix button has tabindex zero and pressed state true; selection restores focus to the matching native button after rerender. Keyboard activation and pointer selection are both available.

## Independent verification

The test oracle uses difference comparisons directly and ratio comparisons expressed as 4B versus (4±k)A rather than implementation's delta cross-products. It covers all 100 sample pairs times nine valid mode/threshold combinations (900). For three tiles, two channel orders and nine mode/threshold combinations, 54 aggregates and 3,456 cell results are independently checked. Exact mean is independently reproduced through BigInt rational sum and reduction with no fixed 2520 denominator in the oracle. All array elements are reproduced from the original deterministic formulas. The test suite also checks known receipts, denominator-zero cases including an all-zero synthetic tile with no valid mean, inclusive boundaries, invalid structure/threshold, all 384 arrow/row endpoint cases plus 128 global endpoint checks, and exact versioned asset references.

The model has no electromagnetic signal generation, radar acquisition, real SAR calibration or imagery analysis, noise correction, imaging geometry, polarization/frequency processing, mapping, interpretation, forecasting or physical classification. It is simply bounded arithmetic over invented integers.
