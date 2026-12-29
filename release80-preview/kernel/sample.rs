// DS_SAMPLE_V1: partial Fisher-Yates, zero-based original SRID positions.
// SplitMix64, seed = first eight SHA-256 bytes of the exact UTF-8 seed (LE).
// Rejection avoids modulo bias. Sorted chosen positions produce a normal MASK.
use std::cell::RefCell;
const CHUNK: usize = 65536;
struct Sampler { chosen: Vec<u32>, n: u32, pos: u32, next: usize, out: Box<[u8; CHUNK*2]> }
thread_local! { static STATE: RefCell<Option<Sampler>> = const { RefCell::new(None) }; }
fn next(state: &mut u64) -> u64 {
    *state = state.wrapping_add(0x9e3779b97f4a7c15);
    let mut z = *state;
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
    z ^ (z >> 31)
}
fn bounded(state: &mut u64, bound: u64) -> u64 {
    let threshold = bound.wrapping_neg() % bound;
    loop { let x = next(state); if x >= threshold { return x % bound; } }
}
#[no_mangle] pub extern "C" fn sample_init(n: u32, k: u32, mut seed: u64) -> i32 {
    if k == 0 || k > n || n > 0x3fff_ffff { return -1; }
    STATE.with(|s| *s.borrow_mut() = None);
    let mut chosen = Vec::new();
    if chosen.try_reserve_exact(n as usize).is_err() { return -2; }
    chosen.extend(0..n);
    for i in 0..k as usize {
        let j = i + bounded(&mut seed, n as u64 - i as u64) as usize;
        chosen.swap(i,j);
    }
    chosen.truncate(k as usize);
    chosen.sort_unstable();
    STATE.with(|s| *s.borrow_mut() = Some(Sampler { chosen, n, pos: 0, next: 0, out: Box::new([0; CHUNK*2]) }));
    1
}
#[no_mangle] pub extern "C" fn sample_chunk() -> u32 {
    STATE.with(|s| {
        let mut binding = s.borrow_mut();
        let Some(s) = binding.as_mut() else { return 0; };
        let count = (s.n - s.pos).min(CHUNK as u32);
        for i in 0..count as usize {
            let selected = s.chosen.get(s.next) == Some(&(s.pos + i as u32));
            if selected { s.next += 1; }
            s.out[i*2] = if selected { b'1' } else { b'0' };
            s.out[i*2+1] = b'\n';
        }
        s.pos += count; count * 2
    })
}
#[no_mangle] pub extern "C" fn sample_ptr() -> *const u8 {
    STATE.with(|s| s.borrow().as_ref().map_or(std::ptr::null(), |s| s.out.as_ptr()))
}
#[no_mangle] pub extern "C" fn sample_rows() -> u32 { STATE.with(|s| s.borrow().as_ref().map_or(0, |s| s.pos)) }
#[no_mangle] pub extern "C" fn sample_matches() -> u32 { STATE.with(|s| s.borrow().as_ref().map_or(0, |s| s.next as u32)) }
#[no_mangle] pub extern "C" fn sample_clear() { STATE.with(|s| *s.borrow_mut() = None); }
