use bitcoin::{
    base58,
    bip32::{ChildNumber, Xpub},
    secp256k1::{All, Secp256k1},
    Address,
};
use serde::Serialize;

use super::{keys::account_key, Source, INVALID_CHILD, MAINNET};

#[derive(Serialize)]
pub struct Account {
    pub path: String,
    pub zpub: Option<String>,
    pub rows: Vec<Row>,
}

#[derive(Serialize)]
pub struct Row {
    pub path: String,
    pub address: String,
}

fn zpub(key: Xpub) -> String {
    // SLIP-0132 mainnet native SegWit public version.
    let mut encoded = key.encode();

    encoded[..4].copy_from_slice(&0x04b24746_u32.to_be_bytes());
    base58::encode_check(&encoded)
}

pub fn account(
    source: &Source,
    purpose: u32,
    start: u32,
    count: u32,
) -> Result<Account, &'static str> {
    let to_address: fn(Xpub, &Secp256k1<All>) -> Address = match purpose {
        44 => |key, _| Address::p2pkh(key.to_pub().pubkey_hash(), MAINNET),
        49 => |key, _| Address::p2shwpkh(&key.to_pub(), MAINNET),
        84 => |key, _| Address::p2wpkh(&key.to_pub(), MAINNET),
        86 => |key, secp| Address::p2tr(secp, key.to_x_only_pub(), None, MAINNET),
        _ => return Err("Unsupported address format"),
    };

    if !(1..=100).contains(&count) || start > (1 << 31) - count {
        return Err("Invalid receiving range");
    }

    let secp = Secp256k1::new();
    let public = account_key(source, purpose, &secp)?;
    let external = public
        .ckd_pub(&secp, ChildNumber::Normal { index: 0 })
        .map_err(|_| INVALID_CHILD)?;

    let path = format!("m/{purpose}'/0'/0'");
    let mut rows = Vec::with_capacity(count as usize);

    for index in start..start + count {
        let key = external
            .ckd_pub(&secp, ChildNumber::Normal { index })
            .map_err(|_| INVALID_CHILD)?;

        rows.push(Row {
            path: format!("{path}/0/{index}"),
            address: to_address(key, &secp).to_string(),
        });
    }

    Ok(Account {
        path,
        zpub: (purpose == 84).then(|| zpub(public)),
        rows,
    })
}
