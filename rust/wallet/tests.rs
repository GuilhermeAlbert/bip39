use bitcoin::{
    base58,
    bip32::{Xpriv, Xpub},
    secp256k1::Secp256k1,
    NetworkKind,
};

use super::{account, keys, validate, Source, MAINNET};

fn words(passphrase: &str) -> Source {
    Source::Words {
        mnemonic: "abandon ".repeat(11) + "about",
        passphrase: passphrase.into(),
    }
}

#[test]
fn mainnet_receiving_vectors_and_zpub() {
    for (purpose, first) in [
        (44, "1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA"),
        (49, "37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf"),
        (84, "bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu"),
        (
            86,
            "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
        ),
    ] {
        let result = account(&words(""), purpose, 0, 2).unwrap();

        assert_eq!(result.path, format!("m/{purpose}'/0'/0'"));
        assert_eq!(result.rows[0].address, first);

        if purpose == 84 {
            assert_eq!(result.zpub.unwrap(), "zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs");
            assert_eq!(result.rows[1].path, "m/84'/0'/0'/0/1");
            assert_eq!(
                result.rows[1].address,
                "bc1qnjg0jd8228aq7egyzacy8cys3knf9xvrerkf9g"
            );
        } else {
            assert!(result.zpub.is_none());
        }
    }
}

#[test]
fn mnemonic_seed_and_root_recover_identical_accounts() {
    let source = words("TREZOR");
    let exported = keys(&source).unwrap();
    let seed = concat!(
        "c55257c360c07c72029aebc1b53c05ed0362ada38ead3e3e9efa3708e5349553",
        "1f09a6987599d18264c1e1c92f2cf141630c7a3c4ab7c81b2f001698e7463b04"
    );

    assert_eq!(exported.seed.as_deref(), Some(seed));

    let from_seed = Source::Seed {
        seed: seed.to_uppercase(),
    };
    let from_root = Source::Root {
        xprv: exported.xprv.clone(),
    };

    assert_eq!(keys(&from_seed).unwrap().xprv, exported.xprv);
    assert_eq!(keys(&from_root).unwrap().xprv, exported.xprv);
    assert!(keys(&from_root).unwrap().seed.is_none());

    for purpose in [44, 49, 84, 86] {
        let expected = account(&source, purpose, 5, 3).unwrap();

        for input in [&from_seed, &from_root] {
            let restored = account(input, purpose, 5, 3).unwrap();

            assert_eq!(restored.zpub, expected.zpub);
            assert_eq!(restored.rows[2].address, expected.rows[2].address);
            assert_eq!(restored.rows[2].path, format!("m/{purpose}'/0'/0'/0/7"));
        }
    }
}

#[test]
fn normalizes_unicode_but_preserves_spaces() {
    let seed = keys(&words("café")).unwrap();

    assert_eq!(seed.seed, keys(&words("cafe\u{301}")).unwrap().seed);
    assert_ne!(seed.seed, keys(&words("café ")).unwrap().seed);
}

#[test]
fn rejects_non_master_keys_and_invalid_sources() {
    let secp = Secp256k1::new();
    let root = Xpriv::new_master(MAINNET, &[0; 64]).unwrap();

    let invalid = |xprv| assert!(validate(&Source::Root { xprv }).is_err());

    invalid(Xpub::from_priv(&secp, &root).to_string());
    invalid(
        Xpriv::new_master(NetworkKind::Test, &[0; 64])
            .unwrap()
            .to_string(),
    );

    for field in [4, 5, 12, 45] {
        let mut malformed = root.encode();
        malformed[field] = 1;

        invalid(base58::encode_check(&malformed));
    }

    for seed in ["ff".repeat(63), "zz".repeat(64)] {
        assert!(validate(&Source::Seed { seed }).is_err());
    }

    assert!(serde_json::from_str::<Source>(r#"{"seed":"ff","xprv":"bad"}"#).is_err());
    assert!(serde_json::from_str::<Source>(r#"{"seed":"ff","passphrase":"extra"}"#).is_err());
}

#[test]
fn bounds_receiving_pages_to_normal_child_keys() {
    let source = Source::Seed {
        seed: "00".repeat(64),
    };

    assert!(account(&source, 84, (1 << 31) - 1, 1).is_ok());
    assert!(account(&source, 84, (1 << 31) - 1, 2).is_err());
    assert!(account(&source, 84, u32::MAX, 1).is_err());
    assert!(account(&source, 84, 0, 0).is_err());
    assert!(account(&source, 84, 0, 101).is_err());
    assert!(account(&source, 45, 0, 1).is_err());
}
