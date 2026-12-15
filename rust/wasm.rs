use serde::{Deserialize, Serialize};
use std::cell::RefCell;
use zeroize::{Zeroize, Zeroizing};

use crate::{
    encoding,
    graphics::{qr, universe},
    phrase,
    wallet::{self, Source},
};

#[link(wasm_import_module = "browser")]
extern "C" {
    fn random_u32() -> u32;
}

fn generate(count: usize) -> Result<phrase::Phrase, &'static str> {
    if !matches!(count, 12 | 15 | 18 | 21 | 24) {
        return Err("Invalid word count");
    }

    let mut entropy = Zeroizing::new([0u8; 32]);
    let bytes = &mut entropy[..count / 3 * 4];

    for chunk in bytes.as_chunks_mut::<4>().0 {
        // The only host import returns one Web Crypto random integer, never a pointer.
        chunk.copy_from_slice(&unsafe { random_u32() }.to_le_bytes());
    }

    phrase::from_entropy(bytes)
}

#[derive(Deserialize)]
#[serde(tag = "operation", content = "input", rename_all = "camelCase")]
enum Request {
    Generate(usize),
    Words(String),
    Codes(String),
    Validate(Source),
    Keys(Source),
    Account {
        source: Source,
        purpose: u32,
        start: u32,
        count: u32,
    },
    Stars(()),
    Planet(usize),
    Qr(String),
}

#[derive(Default)]
struct Buffers {
    input: Vec<u8>,
    result: Vec<u8>,
    pixels: Vec<u8>,
}

impl Buffers {
    fn respond(&mut self, value: impl Serialize) -> Result<(), String> {
        serde_json::to_writer(&mut self.result, &value).map_err(|_| "Serialization failed".into())
    }

    fn dispatch(&mut self) -> Result<(), String> {
        let parsed = serde_json::from_slice::<Request>(&self.input);
        self.input.zeroize();

        match parsed.map_err(|_| "Invalid command")? {
            Request::Generate(n) => self.respond(generate(n)?),
            Request::Words(text) => self.respond(phrase::from_words(&Zeroizing::new(text))?),
            Request::Codes(text) => self.respond(encoding::restore(&Zeroizing::new(text))?),
            Request::Validate(source) => {
                wallet::validate(&source)?;
                self.respond(())
            }
            Request::Keys(source) => self.respond(wallet::keys(&source)?),
            Request::Account {
                source,
                purpose,
                start,
                count,
            } => self.respond(wallet::account(&source, purpose, start, count)?),
            Request::Stars(()) => self.respond(universe::stars()),
            Request::Planet(index) if index < 2048 => {
                let mut planet = universe::planet(index);
                self.pixels = std::mem::take(&mut planet.pixels);
                self.respond(planet)
            }
            Request::Planet(_) => Err("Invalid planet index".into()),
            Request::Qr(text) => self.respond(qr::encode(&text)?),
        }
    }
}

// Calls are synchronous. JS writes to a Rust-owned slice, then copies the reply.
// Keeping the pixels separate avoids JSON encoding a large RGBA array.
thread_local! {
    static BUFFERS: RefCell<Buffers> = RefCell::new(Buffers::default());
}

#[no_mangle]
pub extern "C" fn prepare(length: usize) -> *mut u8 {
    BUFFERS.with_borrow_mut(|buffers| {
        buffers.input.zeroize();
        buffers.result.zeroize();
        buffers.pixels.clear();
        buffers.input.resize(length, 0);
        buffers.input.as_mut_ptr()
    })
}

#[no_mangle]
pub extern "C" fn execute() -> *const u8 {
    BUFFERS.with_borrow_mut(|buffers| {
        if let Err(error) = buffers.dispatch() {
            buffers.result.zeroize();
            let _ = buffers.respond(serde_json::json!({ "error": error }));
        }
        buffers.result.as_ptr()
    })
}

#[no_mangle]
pub extern "C" fn result_len() -> usize {
    BUFFERS.with_borrow(|buffers| buffers.result.len())
}

#[no_mangle]
pub extern "C" fn clear_result() {
    BUFFERS.with_borrow_mut(|buffers| buffers.result.zeroize());
}

#[no_mangle]
pub extern "C" fn pixels() -> *const u8 {
    BUFFERS.with_borrow(|buffers| buffers.pixels.as_ptr())
}

#[no_mangle]
pub extern "C" fn pixels_len() -> usize {
    BUFFERS.with_borrow(|buffers| buffers.pixels.len())
}
