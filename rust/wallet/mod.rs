mod addresses;
mod keys;

#[cfg(test)]
mod tests;

pub use addresses::{account, Account, Row};
pub use keys::{keys, validate, Keys, Source};

const MAINNET: bitcoin::Network = bitcoin::Network::Bitcoin;
const INVALID_CHILD: &str = "Could not derive the requested child key";
