// Species order and variant numbering are part of the recovery format.
const SPECIES: [&str; 32] = [
    "fox",
    "cow",
    "dog",
    "worm",
    "cat",
    "pig",
    "horse",
    "sheep",
    "goat",
    "duck",
    "goose",
    "rabbit",
    "hen",
    "chick",
    "donkey",
    "turkey",
    "bee",
    "frog",
    "snail",
    "turtle",
    "mouse",
    "bat",
    "owl",
    "deer",
    "bird",
    "squirrel",
    "butterfly",
    "ladybug",
    "hedgehog",
    "wolf",
    "fish",
    "boar",
];
const ALTERNATE_START: usize = 100;
const WORDS: usize = 2048;

pub(super) fn decode(codes: &[&str]) -> Result<Vec<usize>, &'static str> {
    // Older phrases can repeat species, but never contain three-digit variants.
    let legacy = codes.iter().all(|code| {
        code.split_once('-')
            .is_some_and(|(_, digits)| digits.len() == 2)
    });

    let mut remaining = SPECIES.to_vec();
    let mut indices = Vec::with_capacity(codes.len());

    for code in codes {
        let (name, digits) = code.split_once('-').ok_or("Invalid animal code")?;

        if !digits.bytes().all(|b| b.is_ascii_digit()) {
            return Err("Invalid animal code");
        }

        let species_index = SPECIES
            .iter()
            .position(|s| s.eq_ignore_ascii_case(name))
            .ok_or("Unknown animal")?;
        let slot = remaining.iter().position(|&s| s == SPECIES[species_index]);

        let index = match (digits.len(), digits.parse::<usize>()) {
            (2, Ok(variant @ 1..=64)) => (variant - 1) * SPECIES.len() + species_index,
            (3, Ok(variant @ ALTERNATE_START..)) => {
                let index = (variant - ALTERNATE_START) * remaining.len()
                    + slot.ok_or("Repeated animal")?;

                if index >= WORDS || remaining.contains(&SPECIES[index % SPECIES.len()]) {
                    return Err("Invalid alternate animal");
                }

                index
            }
            _ => return Err("Invalid animal variant"),
        };

        if let Some(slot) = slot {
            remaining.remove(slot);
        } else if !legacy {
            return Err("Repeated animal");
        }

        indices.push(index);
    }

    Ok(indices)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn preserves_published_codes_for_collisions_and_repeated_words() {
        let indices = [21, 53, 21, 24, 56, 7, 39, 20, 52, 2, 34, 25];
        let expected = [
            "bat-01",
            "deer-101",
            "owl-100",
            "bird-01",
            "fox-102",
            "sheep-01",
            "turkey-101",
            "mouse-01",
            "pig-102",
            "dog-01",
            "frog-101",
            "squirrel-01",
        ];

        assert_eq!(decode(&expected).unwrap(), indices);
    }

    #[test]
    fn accepts_legacy_repeats_and_mixed_case() {
        let codes = ["Bat-01", "bat-02", "BAT-01", "boar-64"];
        assert_eq!(decode(&codes).unwrap(), [21, 53, 21, 2047]);
    }

    #[test]
    fn rejects_unknown_species_bad_variants_and_inconsistent_sequences() {
        for invalid in [
            "worm-00",
            "bear-12",
            "fox-65",
            "dog-1",
            "cow-01-extra",
            "cow-001",
            "fox-100",
            "cow-999",
            "fox-+1",
            "fox-1a",
            "fox-1000",
        ] {
            assert!(decode(&[invalid]).is_err(), "{invalid}");
        }

        assert!(decode(&["fox-01", "fox-100"]).is_err());
        assert!(decode(&["fox-01", "dog-100"]).is_err());
        assert!(decode(&["fox-01", "cow-100", "fox-01"]).is_err());
        assert!(decode(&["fox-01", "cow-999"]).is_err());
    }
}
