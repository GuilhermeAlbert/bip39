use serde::Serialize;
use std::sync::LazyLock;
use zeroize::{Zeroize, Zeroizing};

// These lines and the image atlas use the same order. Changing it breaks recovery.
static SPECIES: LazyLock<Vec<&str>> =
    LazyLock::new(|| include_str!("species.txt").lines().collect());

const WORDS: usize = 2048;
const MAX_PHRASE: usize = 24;

// This odd stride visits every image before cycling back to the original.
const STRIDE: usize = 7919;
const INVALID: &str = "Invalid animal code";

#[derive(Serialize)]
pub struct AnimalCode {
    pub animal: &'static str,
    pub image: usize,
    pub code: String,
}

impl Drop for AnimalCode {
    fn drop(&mut self) {
        self.code.zeroize();
        self.image.zeroize();
    }
}

pub fn encode(indices: &[usize]) -> Result<Vec<AnimalCode>, &'static str> {
    if indices.is_empty() || indices.len() > MAX_PHRASE || indices.iter().any(|&i| i >= WORDS) {
        return Err(INVALID);
    }

    let mut cards: Vec<AnimalCode> = Vec::with_capacity(indices.len());

    for (position, &index) in indices.iter().enumerate() {
        let first = indices[..position].iter().position(|&word| word == index);
        let mut image = index;

        if first.is_some() {
            // Reserve every original word, including those later in the phrase.
            while indices.contains(&image) || cards.iter().any(|card| card.image == image) {
                image = (image + STRIDE) % WORDS;
            }
        }

        let animal = *SPECIES.get(image).ok_or(INVALID)?;
        let mut code = animal.replace(' ', "-");
        code.make_ascii_lowercase();

        if let Some(first) = first {
            code.push_str(&format!("~{:02}", first + 1));
        }

        cards.push(AnimalCode {
            animal,
            image,
            code,
        });
    }

    Ok(cards)
}

fn lookup(code: &str) -> Result<usize, &'static str> {
    let mut name = Zeroizing::new(code.replace('-', " "));
    name.make_ascii_lowercase();
    name.get_mut(..1).ok_or(INVALID)?.make_ascii_uppercase();

    SPECIES.binary_search(&name.as_str()).map_err(|_| INVALID)
}

pub fn decode(codes: &[&str]) -> Result<Vec<usize>, &'static str> {
    if codes.is_empty() || codes.len() > MAX_PHRASE {
        return Err(INVALID);
    }

    let mut indices = Zeroizing::new(Vec::with_capacity(codes.len()));

    for code in codes {
        let index = match code.split_once('~') {
            Some((_, digits)) => {
                if digits.len() != 2 || !digits.bytes().all(|b| b.is_ascii_digit()) {
                    return Err(INVALID);
                }

                let first = digits.parse::<usize>().map_err(|_| INVALID)?;
                *indices
                    .get(first.checked_sub(1).ok_or(INVALID)?)
                    .ok_or(INVALID)?
            }
            None => lookup(code)?,
        };

        indices.push(index);
    }

    // Only the complete phrase tells us which images were available for repeats.
    let cards = encode(&indices)?;

    if cards
        .iter()
        .zip(codes)
        .any(|(card, code)| !card.code.eq_ignore_ascii_case(code))
    {
        return Err(INVALID);
    }

    Ok(std::mem::take(&mut *indices))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    fn codes(cards: &[AnimalCode]) -> Vec<&str> {
        cards.iter().map(|card| card.code.as_str()).collect()
    }

    #[test]
    fn each_word_has_one_unique_species_and_image() {
        assert_eq!(SPECIES.len(), WORDS);
        assert!(SPECIES.windows(2).all(|pair| pair[0] < pair[1]));

        let mut seen = HashSet::new();

        for index in 0..WORDS {
            let name = SPECIES[index];
            let (genus, species) = name.split_once(' ').unwrap();
            assert!(genus.starts_with(|c: char| c.is_ascii_uppercase()));
            assert!(genus[1..].bytes().all(|b| b.is_ascii_lowercase()));
            assert!(!species.is_empty() && species.bytes().all(|b| b.is_ascii_lowercase()));

            let cards = encode(&[index]).unwrap();
            let card = &cards[0];

            assert_eq!(card.image, index);
            assert_eq!(card.animal, name);
            assert!(seen.insert(card.code.clone()));
            assert_eq!(decode(&[&card.code.to_ascii_uppercase()]).unwrap(), [index]);
        }
    }

    #[test]
    fn repeated_words_preserve_future_assignments_and_link_to_the_first_position() {
        let next = 1775;
        let indices = [0, 0, next, next, next, 0];

        let cards = encode(&indices).unwrap();
        let images: HashSet<_> = cards.iter().map(|c| c.image).collect();

        assert_eq!(images.len(), indices.len());
        assert_eq!(cards[0].image, 0);
        assert_eq!(cards[1].image, 1502);
        assert_eq!(cards[2].image, next);
        assert!(cards[1].code.ends_with("~01"));
        assert!(cards[3].code.ends_with("~03"));
        assert!(cards[4].code.ends_with("~03"));
        assert!(cards[5].code.ends_with("~01"));
        assert_eq!(decode(&codes(&cards)).unwrap(), indices);
    }

    #[test]
    fn two_digit_references_survive_the_last_position() {
        let mut indices: Vec<_> = (0..23).collect();
        indices.push(22);

        let cards = encode(&indices).unwrap();

        assert!(cards[23].code.ends_with("~23"));
        assert_eq!(decode(&codes(&cards)).unwrap(), indices);
    }

    #[test]
    fn all_twenty_four_drawings_are_distinct_even_for_a_single_repeated_word() {
        let cards = encode(&[2047; 24]).unwrap();
        let images: HashSet<_> = cards.iter().map(|c| c.image).collect();

        assert_eq!(images.len(), 24);
        assert_eq!(decode(&codes(&cards)).unwrap(), [2047; 24]);
    }

    #[test]
    fn rejects_noncanonical_codes_bad_suffixes_and_invalid_indices() {
        assert!(encode(&[2048]).is_err());
        assert!(encode(&[0; 25]).is_err());
        assert!(decode(&[]).is_err());
        assert!(decode(&["unknown-species"]).is_err());
        assert!(decode(&["🌿"]).is_err());

        let cards = encode(&[3, 3, 3]).unwrap();
        let first = &cards[0].code;
        let second = &cards[1].code;

        assert!(decode(&[first, first]).is_err());
        assert!(decode(&[second]).is_err());
        assert!(decode(&[first, &cards[2].code]).is_err());
        assert!(decode(&[first, second, &cards[2].code.replace("~01", "~02")]).is_err());

        for invalid in ["~", "~00", "~1", "~02", "~+1", "~99", "~001", "~01~01"] {
            assert!(decode(&[first, &second.replace("~01", invalid)]).is_err());
        }
    }
}
