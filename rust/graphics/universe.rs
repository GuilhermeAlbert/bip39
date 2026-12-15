use serde::Serialize;

const HUES: [u16; 12] = [19, 202, 274, 165, 350, 40, 219, 184, 9, 245, 93, 314];

// This stream reproduces the original artwork. It must never generate wallet entropy.
fn artwork_stream(seed: u32) -> impl FnMut() -> f64 {
    let mut state = seed + 1;

    move || {
        state = state.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        f64::from(state) / 4_294_967_296.0
    }
}

#[derive(Serialize)]
pub struct Star {
    cx: f64,
    cy: f64,
}

pub fn stars() -> Vec<Star> {
    (0..2048)
        .map(|index| {
            let mut random = artwork_stream(index * 5171);

            Star {
                cx: 12.0 + random() * 876.0,
                cy: 12.0 + random() * 266.0,
            }
        })
        .collect()
}

#[derive(Serialize)]
struct Rings {
    back: Vec<f64>,
    front: Vec<f64>,
}

fn ring_opacities(random: &mut impl FnMut() -> f64) -> Vec<f64> {
    (88..145)
        .map(|radius| match radius {
            127..=130 => 0.03,
            _ => random() * 0.6,
        })
        .collect()
}

#[derive(Serialize)]
pub struct Planet {
    hue: u16,
    radius: i32,
    rotation: f64,
    rings: Option<Rings>,
    #[serde(skip)]
    pub pixels: Vec<u8>,
}

// Convert the original CSS HSL colors to opaque sRGB pixels.
fn rgba(hue: f64, saturation: f64, lightness: f64) -> [u8; 4] {
    let light = (lightness / 100.0).clamp(0.0, 1.0);
    let amplitude = (saturation / 100.0).clamp(0.0, 1.0) * light.min(1.0 - light);

    let channel = |offset: f64| {
        let k = (offset + hue / 30.0).rem_euclid(12.0);
        let value = light - amplitude * (k - 3.0).min(9.0 - k).clamp(-1.0, 1.0);

        (value * 255.0).round() as u8
    };

    [channel(0.0), channel(8.0), channel(4.0), 255]
}

fn surface(
    radius: i32,
    hue: f64,
    phase: f64,
    gas: bool,
    random: &mut impl FnMut() -> f64,
) -> Vec<u8> {
    let diameter = (2 * radius + 1) as usize;
    let mut pixels = vec![0; diameter * diameter * 4];

    for y in -radius..=radius {
        for x in -radius..=radius {
            let u = f64::from(x) / f64::from(radius);
            let v = f64::from(y) / f64::from(radius);
            let depth = 1.0 - u * u - v * v;

            if depth < 0.0 {
                continue;
            }

            // Spherical coordinates keep the bands curved at the limb.
            let z = depth.sqrt();
            let a = u.atan2(z) + phase;
            let b = v + 0.14 * z;
            let wave = (5.0 * a + (b * 9.0).sin()).sin()
                + (b * 14.0 + 3.0 * a).cos()
                + 0.5 * (16.0 * a + 24.0 * b).sin();

            let latitude = b * 45.0 + wave * if gas { 0.85 } else { 5.0 };
            let detail =
                latitude.sin() + 0.55 * (2.8 * latitude).sin() + 0.3 * (5.0 * latitude).cos();
            let terrain = if gas { detail } else { wave + detail * 0.48 };

            let light = (0.61 * z - 0.51 * u - 0.6 * v).max(0.0);
            let value = (52.0 + terrain * 13.0 + random() * 9.0) * (light + 0.13)
                + 18.0 * (1.0 - z).powi(4);
            let color = rgba(hue + terrain * 9.0, 68.0 - 12.0 * terrain, value);

            let offset = ((y + radius) as usize * diameter + (x + radius) as usize) * 4;
            pixels[offset..offset + 4].copy_from_slice(&color);
        }
    }

    pixels
}

pub fn planet(index: usize) -> Planet {
    let mut random = artwork_stream(index as u32 * 7919);
    let hue = HUES[index % HUES.len()];
    let ringed = random() < 0.32;
    let radius = if ringed { 68 } else { 84 };
    let phase = random() * 20.0;
    let gas = random() < 0.55;
    let rotation = random() * 1.3 - 0.65;

    // Consume the same stream in canvas order so existing planets keep their colors.
    let back = ringed.then(|| ring_opacities(&mut random));
    let pixels = surface(radius, hue.into(), phase, gas, &mut random);
    let rings = back.map(|back| Rings {
        back,
        front: ring_opacities(&mut random),
    });

    Planet {
        hue,
        radius,
        rotation,
        rings,
        pixels,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stars_match_the_original_word_coordinates() {
        let sky = stars();

        assert_eq!(sky.len(), 2048);
        assert_eq!(sky[0].cx, 219.1350401379168);
        assert_eq!(sky[0].cy, 110.22599920956418);
        assert_eq!(sky[2047].cx, 444.0748363053426);
        assert_eq!(sky[2047].cy, 33.16360818594694);
    }

    #[test]
    fn both_planet_types_match_the_canvas_reference() {
        for (index, radius, center) in [
            (0, 68, [198, 142, 79, 255]),
            (2047, 84, [22, 151, 148, 255]),
        ] {
            let planet = planet(index);
            let side = (2 * radius + 1) as usize;
            let offset = (side * side / 2) * 4;

            assert_eq!(planet.radius, radius);
            assert_eq!(planet.pixels.len(), side * side * 4);
            assert_eq!(&planet.pixels[..4], &[0; 4]);
            assert_eq!(&planet.pixels[offset..offset + 4], &center);

            if index == 0 {
                let rings = planet.rings.unwrap();

                assert_eq!(rings.back[0], 0.030326177179813382);
                assert_eq!(rings.front[56], 0.043805815558880565);
            } else {
                assert!(planet.rings.is_none());
            }
        }
    }
}
