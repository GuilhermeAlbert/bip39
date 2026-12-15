use bip39::{Language, Mnemonic};
use bitcoin::{
    base58,
    bip32::{ChildNumber, Xpriv, Xpub},
    hex::{DisplayHex, FromHex},
    secp256k1::{Secp256k1, Signing},
    NetworkKind,
};
use serde::{Deserialize, Serialize};
use zeroize::{Zeroize, Zeroizing};

use super::{INVALID_CHILD, MAINNET};

const INVALID_ROOT: &str = "Expected a Bitcoin mainnet master xprv";

#[derive(Deserialize)]
#[serde(untagged, deny_unknown_fields)]
pub enum Source {
    Words {
        mnemonic: String,
        passphrase: String,
    },
    Seed {
        seed: String,
    },
    Root {
        xprv: String,
    },
}

impl Drop for Source {
    fn drop(&mut self) {
        match self {
            Self::Words {
                mnemonic,
                passphrase,
            } => {
                mnemonic.zeroize();
                passphrase.zeroize();
            }
            Self::Seed { seed } => seed.zeroize(),
            Self::Root { xprv } => xprv.zeroize(),
        }
    }
}

#[derive(Serialize)]
pub struct Keys {
    pub seed: Option<String>,
    pub xprv: String,
}

impl Drop for Keys {
    fn drop(&mut self) {
        self.seed.zeroize();
        self.xprv.zeroize();
    }
}

type Seed = Zeroizing<[u8; 64]>;

struct PrivateKey(Xpriv);

impl Drop for PrivateKey {
    fn drop(&mut self) {
        self.0.private_key.non_secure_erase();
        AsMut::<[u8]>::as_mut(&mut self.0.chain_code).zeroize();
    }
}

fn import_root(encoded: &str) -> Result<PrivateKey, &'static str> {
    if encoded.len() != 111 {
        return Err(INVALID_ROOT);
    }

    let bytes = Zeroizing::new(base58::decode_check(encoded).map_err(|_| INVALID_ROOT)?);
    let root = PrivateKey(Xpriv::decode(&bytes).map_err(|_| INVALID_ROOT)?);

    // Xpriv::decode checks the payload length and version, but not the private
    // key marker at byte 45 or the metadata required for a depth-zero key.
    if root.0.network != NetworkKind::Main
        || root.0.depth != 0
        || root.0.parent_fingerprint != Default::default()
        || u32::from(root.0.child_number) != 0
        || bytes[45] != 0
    {
        return Err(INVALID_ROOT);
    }

    Ok(root)
}

fn master(source: &Source) -> Result<(PrivateKey, Option<Seed>), &'static str> {
    let seed = match source {
        Source::Root { xprv } => return Ok((import_root(xprv)?, None)),
        Source::Seed { seed } => {
            Seed::new(<[u8; 64]>::from_hex(seed).map_err(|_| "Expected a 64-byte hex seed")?)
        }
        Source::Words {
            mnemonic,
            passphrase,
        } => {
            let words = Mnemonic::parse_in_normalized(Language::English, mnemonic)
                .map_err(|_| "Invalid BIP39 mnemonic")?;

            Seed::new(words.to_seed(passphrase.as_str()))
        }
    };

    let key = Xpriv::new_master(MAINNET, &seed[..]).map_err(|_| "Invalid master key")?;

    Ok((PrivateKey(key), Some(seed)))
}

pub fn validate(source: &Source) -> Result<(), &'static str> {
    master(source).map(drop)
}

pub fn keys(source: &Source) -> Result<Keys, &'static str> {
    let (root, seed) = master(source)?;

    Ok(Keys {
        seed: seed.map(|bytes| bytes[..].to_lower_hex_string()),
        xprv: root.0.to_string(),
    })
}

// The external chain and receiving addresses only need the public account key.
pub(super) fn account_key(
    source: &Source,
    purpose: u32,
    secp: &Secp256k1<impl Signing>,
) -> Result<Xpub, &'static str> {
    let (root, _) = master(source)?;
    let path = [purpose, 0, 0].map(|index| ChildNumber::Hardened { index });
    let private = PrivateKey(root.0.derive_priv(secp, &path).map_err(|_| INVALID_CHILD)?);

    Ok(Xpub::from_priv(secp, &private.0))
}
