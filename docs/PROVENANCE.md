# Original pair definitions and conceptual reference

All three 8 × 8 pairs are invented integer samples, explicitly authored as deterministic mathematical fixtures. They are not synthetic-aperture radar data, a simulation of a radar instrument, real reflectance, Earth observation, image reconstruction, terrain, target or sensor data. Coordinates are only abstract array indexes. No real location, people, infrastructure, weather, signals, security or environmental information is represented. The original cover is a stylized geometric instrument folio, not source imagery, satellite art or a scientific diagram.

The sole conceptual inspiration is the official [NASA Space Apps 2025 Through the Radar Looking Glass challenge](https://www.spaceappschallenge.org/2025/challenges/through-the-radar-looking-glass-revealing-earth-processes-with-sar/). Its official indexed page describes the broad idea of comparing radar data channels. A direct text reader could not open the dynamic page, so no claim of reading its inaccessible sections is made. The project takes only a general comparison idea and implements an independent arithmetic exercise. It neither uses the required real SAR products nor fulfills the event's science task. No participant pages, code, images, results, datasets, event assets, marks or official endorsement are used. No submission, participation, award or affiliation is claimed.

## Reproduce the invented arrays

For zero-based r,c from zero through seven, let clamp(x) = min(9,max(0,x)). The fixtures contain the explicit resulting arrays, so runtime never needs to generate external data.

**Woven contrast**: A=(3r+2c+1) mod 10. Let d=[−3,−2,−1,0,1,2,3,4][(c−r) mod 8], using a nonnegative modulo index. B=clamp(A+d). This deterministic diagonal-offset pattern creates both signed changes and zeros in the bounded numbers.

**Quiet bands**: A=2+(r+c) mod 6. B=clamp(A+((r+c) mod 3)−1). This chooses small alternating offsets, useful to demonstrate that a threshold of two leaves all difference cells between the boundaries.

**Zero pockets**: A=0 when c<2 or (r+c) mod 5=0, otherwise A=1+(2r+c) mod 9. B=0 when r<2 or (r+c) mod 4=0, otherwise B=1+(r+2c) mod 9. This intentionally creates denominator-zero cases and valid zero numerators. It is not meant to represent a real missingness pattern or measurement distribution.

Each formula was independently conceived for this classroom plate. The model suite independently recreates both arrays at every index, and the browser consumes the explicit JSON. The cover illustration is purely decorative; the 64-cell calculated plate is generated from the actual fixture and current settings, not derived from that artwork.

These are dimensionless integers. The threshold is an arbitrary arithmetic parameter, not a data-derived or physical benchmark. No real inference can be drawn from the mean, count or colored class. External references are links only; no runtime network call outside the source origin occurs. No underlying dataset license or protected materials are incorporated and no separate software reuse license is granted by the preview.
