use bitcoin::hashes::{sha256, Hash, HashEngine};
use serde::Serialize;

#[derive(Debug, PartialEq, Serialize)]
pub struct Point {
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct Layout {
    pub width: f64,
    pub height: f64,
    pub points: Vec<Point>,
    pub size: f64,
}

fn digest(prefix: &[u8], suffix: &[u8]) -> [u8; 32] {
    let mut engine = sha256::Hash::engine();
    engine.input(prefix);
    engine.input(suffix);
    sha256::Hash::from_engine(engine).to_byte_array()
}

fn coordinate(bytes: [u8; 2], span: f64) -> f64 {
    let unit = f64::from(u16::from_be_bytes(bytes)) / f64::from(u16::MAX);
    64.0 + unit * (span - 128.0)
}

fn distance(a: &Point, b: &Point) -> f64 {
    // Match the scaled Math.hypot used by the original browser layout.
    let dx = (a.x - b.x).abs();
    let dy = (a.y - b.y).abs();
    let scale = dx.max(dy);

    if scale == 0.0 {
        return 0.0;
    }

    let ratio = dx.min(dy) / scale;
    scale * (1.0 + ratio * ratio).sqrt()
}

pub fn layout(entropy: &str) -> Layout {
    let count = entropy.len() / 32 * 3;
    let width = 1000.0;
    let height = 480.0 + (count as f64 - 12.0) * 24.0;
    let seed = digest(b"farm-v1/", entropy.as_bytes());
    let mut points = Vec::with_capacity(count);
    let mut spacing: f64 = 160.0;

    for position in 0..count {
        let mut best = Point { x: 0.0, y: 0.0 };
        let mut best_distance = -1.0;

        // Rank 64 candidates by clearance. Keep the first one on ties.
        for batch in 0..8 {
            let bytes = digest(&seed, &[position as u8, batch]);

            for &[a, b, c, d] in bytes.as_chunks::<4>().0 {
                let candidate = Point {
                    x: coordinate([a, b], width),
                    y: coordinate([c, d], height),
                };

                let clearance = points
                    .iter()
                    .map(|p| distance(p, &candidate))
                    .fold(220.0, f64::min);

                if clearance > best_distance {
                    best = candidate;
                    best_distance = clearance;
                }
            }
        }

        spacing = spacing.min(best_distance);
        points.push(best);
    }

    Layout {
        width,
        height,
        points,
        size: (spacing * 0.65).min(106.0),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reproduces_the_original_farm() {
        let entropy = "0".repeat(128);
        let farm = layout(&entropy);

        assert_eq!(farm, layout(&entropy));
        assert_eq!(farm.points[0].x, 538.7932555123216);
        assert_eq!(farm.points[11].y, 200.44934767681391);
        assert_eq!(farm.size, 96.56322631937309);
        assert_ne!(farm.points, layout(&format!("{:0128b}", 1)).points);
    }

    #[test]
    fn animals_stay_inside_the_field_and_apart() {
        for bits in [128, 160, 192, 224, 256] {
            for i in 0..16 {
                let farm = layout(&format!("{i:0bits$b}"));
                assert_eq!(farm.points.len(), bits / 32 * 3);

                for (position, p) in farm.points.iter().enumerate() {
                    let x_margin = p.x.min(farm.width - p.x);
                    let y_margin = p.y.min(farm.height - p.y);
                    assert!(x_margin.min(y_margin) > farm.size / 2.0);

                    for q in &farm.points[..position] {
                        assert!((p.x - q.x).abs().max((p.y - q.y).abs()) > farm.size);
                    }
                }
            }
        }
    }
}
