use bip39::{Language, Mnemonic};
use serde::Serialize;
use zeroize::{Zeroize, Zeroizing};

use crate::{encoding::animals, graphics::farm};

#[derive(Serialize)]
pub struct Word {
    pub word: &'static str,
    pub index: usize,
    pub bits: String,
    pub universe: String,
}

#[derive(Serialize)]
pub struct Phrase {
    pub words: Vec<Word>,
    pub entropy: String,
    pub checksum: String,
    pub animals: Vec<animals::AnimalCode>,
    pub farm: farm::Layout,
}

impl Drop for Phrase {
    fn drop(&mut self) {
        self.entropy.zeroize();
        self.checksum.zeroize();

        for word in &mut self.words {
            word.index.zeroize();
            word.bits.zeroize();
            word.universe.zeroize();
        }
    }
}

fn describe(mnemonic: &Mnemonic) -> Result<Phrase, &'static str> {
    let indices = Zeroizing::new(mnemonic.word_indices().collect::<Vec<_>>());
    let mut entropy = String::with_capacity(indices.len() * 11);

    let words = mnemonic
        .words()
        .zip(indices.iter())
        .map(|(word, &index)| {
            let bits = format!("{index:011b}");
            entropy.push_str(&bits);

            Word {
                word,
                index,
                bits,
                universe: format!("U-{index:04}"),
            }
        })
        .collect();

    let checksum = entropy.split_off(entropy.len() - indices.len() / 3);

    Ok(Phrase {
        words,
        animals: animals::encode(&indices)?,
        farm: farm::layout(&entropy),
        entropy,
        checksum,
    })
}

pub fn from_entropy(bytes: &[u8]) -> Result<Phrase, &'static str> {
    let mnemonic = Mnemonic::from_entropy(bytes).map_err(|_| "Invalid entropy length")?;

    describe(&mnemonic)
}

pub fn from_words(input: &str) -> Result<Phrase, String> {
    let mut text = Zeroizing::new(input.replace(',', " "));
    text.make_ascii_lowercase();

    let mnemonic =
        Mnemonic::parse_in_normalized(Language::English, &text).map_err(|err| match err {
            bip39::Error::BadWordCount(_) => {
                "Enter 12, 15, 18, 21 or 24 words in order.".to_owned()
            }
            bip39::Error::UnknownWord(i) => {
                format!("Word {} is missing from the English BIP39 list.", i + 1)
            }
            _ => "The BIP39 checksum failed. Check the words and their order.".to_owned(),
        })?;

    describe(&mnemonic).map_err(String::from)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn english_zero_entropy_vectors() {
        for (size, index, last) in [(16, 3, "about"), (24, 39, "agent"), (32, 102, "art")] {
            let phrase = from_entropy(&vec![0; size]).unwrap();
            let count = size * 3 / 4;

            assert_eq!(phrase.words.len(), count);
            assert!(phrase.words[..count - 1]
                .iter()
                .all(|w| w.word == "abandon" && w.index == 0));
            assert_eq!(phrase.words[count - 1].word, last);
            assert_eq!(phrase.words[count - 1].index, index);
            assert_eq!(phrase.entropy, "0".repeat(size * 8));
        }
    }

    #[test]
    fn every_supported_length_preserves_bits_and_checksum() {
        for size in (16..=32).step_by(4) {
            let bytes: Vec<u8> = (0..size).collect();
            let phrase = from_entropy(&bytes).unwrap();
            let expected: String = bytes.iter().map(|byte| format!("{byte:08b}")).collect();
            let bits: String = phrase.words.iter().map(|w| w.bits.as_str()).collect();

            assert_eq!(phrase.entropy, expected);
            assert_eq!(phrase.checksum.len(), bytes.len() / 4);
            assert_eq!(bits, expected + &phrase.checksum);
        }
    }

    #[test]
    fn validates_words_and_reports_positions() {
        let phrase = from_words(&("ABANDON, \n".repeat(11) + "about")).unwrap();
        assert_eq!(phrase.checksum, "0011");
        assert_eq!(phrase.words[11].bits, "00000000011");
        assert!(from_words(&"abandon ".repeat(12)).is_err());
        assert!(from_words(&"abandon ".repeat(11)).is_err());
        assert!(from_words(&("abandon ".repeat(11) + "unknownword"))
            .err()
            .unwrap()
            .contains("Word 12"));
        assert!(from_entropy(&[0; 17]).is_err());
    }
}
