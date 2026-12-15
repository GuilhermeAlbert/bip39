pub mod encoding;
pub mod graphics;
pub mod phrase;
pub mod wallet;

use bip39::Mnemonic;

pub fn encode(entropy: &[u8]) -> String {
    let phrase = Mnemonic::from_entropy(entropy).expect("valid entropy length");
    let mut output = String::new();
    for (word, index) in phrase.words().zip(phrase.word_indices()) {
        use std::fmt::Write;
        writeln!(output, "{index} {word}").unwrap();
    }
    output
}

#[cfg(target_arch = "wasm32")]
mod web {
    use std::cell::RefCell;

    #[link(wasm_import_module = "browser")]
    extern "C" {
        fn random_u32() -> u32;
    }

    thread_local! {
        static RESULT: RefCell<String> = const { RefCell::new(String::new()) };
    }

    // The caller copies the UTF-8 rows before the next call replaces them.
    #[no_mangle]
    pub extern "C" fn generate(count: u32) -> *const u8 {
        assert!(matches!(count, 12 | 15 | 18 | 21 | 24));
        let mut entropy = [0u8; 32];
        let bytes = &mut entropy[..(count / 3 * 4) as usize];
        for chunk in bytes.chunks_exact_mut(4) {
            // The host import takes no pointers and returns a single integer.
            chunk.copy_from_slice(&unsafe { random_u32() }.to_le_bytes());
        }
        RESULT.with(|result| {
            result.replace(super::encode(bytes));
            result.borrow().as_ptr()
        })
    }

    #[no_mangle]
    pub extern "C" fn result_len() -> usize {
        RESULT.with(|result| result.borrow().len())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn english_zero_entropy_vectors() {
        for (size, last) in [(16, "3 about"), (24, "39 agent"), (32, "102 art")] {
            let expected = "0 abandon\n".repeat(size * 3 / 4 - 1) + last + "\n";
            assert_eq!(encode(&vec![0; size]), expected);
        }
    }

    #[test]
    fn every_supported_length_preserves_entropy() {
        for size in (16..=32).step_by(4) {
            let bytes: Vec<u8> = (0..size).collect();
            let data = encode(&bytes);
            let bits: String = data
                .lines()
                .map(|line| {
                    let (index, _) = line.split_once(' ').unwrap();
                    format!("{:011b}", index.parse::<u16>().unwrap())
                })
                .collect();
            assert_eq!(bits.len(), bytes.len() * 33 / 4);
            assert!(bits.starts_with(&bytes.iter().map(|b| format!("{b:08b}")).collect::<String>()));
        }
    }
}
