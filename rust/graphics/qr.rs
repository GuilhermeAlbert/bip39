use qrcodegen::{QrCode, QrCodeEcc};
use serde::Serialize;
use std::fmt::Write;

#[derive(Serialize)]
pub struct Qr {
    pub size: i32,
    pub path: String,
}

pub fn encode(value: &str) -> Result<Qr, &'static str> {
    let matrix = QrCode::encode_text(value, QrCodeEcc::Low).map_err(|_| "QR data too long")?;
    let size = matrix.size();
    let mut path = String::new();

    // A horizontal run of dark modules needs just one SVG rectangle.
    for y in 0..size {
        let mut x = 0;
        while x < size {
            if !matrix.get_module(x, y) {
                x += 1;
                continue;
            }

            let start = x;
            while x < size && matrix.get_module(x, y) {
                x += 1;
            }

            let width = x - start;
            write!(path, "M{start} {y}h{width}v1h-{width}z").unwrap();
        }
    }

    Ok(Qr { size, path })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finder_patterns_reach_both_edges() {
        let qr = encode("bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu").unwrap();

        assert!(qr.path.starts_with("M0 0h7v1h-7z"));
        assert!(qr.path.contains(&format!("M{} 0h7v1h-7z", qr.size - 7)));
        assert!(qr.path.contains(&format!("M0 {}h7v1h-7z", qr.size - 1)));
    }
}
