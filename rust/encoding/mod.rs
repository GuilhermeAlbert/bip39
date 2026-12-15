use bip39::Language;
use serde::Serialize;
use zeroize::Zeroizing;

use crate::phrase::{self, Phrase};

pub mod animals;
mod legacy;

#[derive(Serialize)]
pub struct Restored {
    pub phrase: Phrase,
    pub animals: bool,
}

const INVALID: &str =
    "Check the full codes, their order and the checksum. Use only one code format.";

fn numeric(code: &str, prefix: &str) -> Result<usize, &'static str> {
    let digits = code.strip_prefix(prefix).ok_or(INVALID)?;

    if digits.len() != 4 || !digits.bytes().all(|b| b.is_ascii_digit()) {
        return Err(INVALID);
    }

    digits.parse().map_err(|_| INVALID)
}

pub fn restore(input: &str) -> Result<Restored, &'static str> {
    let text = Zeroizing::new(input.to_ascii_lowercase());
    let tokens: Vec<_> = text
        .trim()
        .split(|c: char| c.is_whitespace() || c == ',')
        .filter(|token| !token.is_empty())
        .take(25)
        .collect();

    if !matches!(tokens.len(), 12 | 15 | 18 | 21 | 24) {
        return Err("Enter 12, 15, 18, 21 or 24 codes in order.");
    }

    let prefix = ["u-", "c-"].into_iter().find(|s| tokens[0].starts_with(s));
    let indices = Zeroizing::new(match prefix {
        Some(prefix) => tokens
            .iter()
            .map(|code| numeric(code, prefix))
            .collect::<Result<Vec<_>, _>>()?,
        None => animals::decode(&tokens)
            .or_else(|_| legacy::decode(&tokens))
            .map_err(|_| INVALID)?,
    });

    let list = Language::English.word_list();
    let mut words = Zeroizing::new(String::with_capacity(9 * indices.len()));

    for &index in indices.iter() {
        words.push_str(list.get(index).ok_or(INVALID)?);
        words.push(' ');
    }

    Ok(Restored {
        phrase: phrase::from_words(&words).map_err(|_| INVALID)?,
        animals: prefix != Some("u-"),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn both_encodings_preserve_every_length_and_repeated_words() {
        for size in (16..=32).step_by(4) {
            let phrase = phrase::from_entropy(&vec![0; size]).unwrap();
            let planets = phrase
                .words
                .iter()
                .map(|w| w.universe.as_str())
                .collect::<Vec<_>>();
            let animals = phrase
                .animals
                .iter()
                .map(|a| a.code.as_str())
                .collect::<Vec<_>>();

            for (codes, is_animal) in [(planets, false), (animals, true)] {
                let result = restore(&codes.join(",\n")).unwrap();

                assert_eq!(result.animals, is_animal);
                assert_eq!(result.phrase.entropy, phrase.entropy);
                assert_eq!(result.phrase.checksum, phrase.checksum);
            }
        }
    }

    #[test]
    fn supports_older_formats_and_rejects_mixed_or_invalid_inputs() {
        for (first, last) in [("C-0000 ", "C-0003"), ("fox-01 ", "Worm-01")] {
            let restored = restore(&(first.repeat(11) + last)).unwrap();

            assert!(restored.animals);
            assert_eq!(restored.phrase.entropy, "0".repeat(128));
        }

        for end in [
            "", "C-0003", "U-2048", "U-0000", "U-NaN", "U-+003", "worm-01",
        ] {
            assert!(restore(&("U-0000 ".repeat(11) + end)).is_err());
        }
    }
}
