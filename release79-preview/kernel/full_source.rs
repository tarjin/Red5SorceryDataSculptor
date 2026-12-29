// CP042 Build 79. The input is a source previously structurally validated by materialization.
// The analyst is responsible for keeping it unchanged. This transducer preserves exact record bytes.
// 1 MiB windows; no per-field allocation or per-record buffering.
use std::arch::wasm32::*;
const CAP: usize = 1 << 20;
static mut INPUT: [u8; CAP] = [0; CAP];
static mut MASK: [u8; 2*(CAP+1)] = [0; 2*(CAP+1)];
static mut OUT: [u8; CAP] = [0; CAP];
static mut RECORD: u64 = 0;
static mut KEPT: u64 = 0;
static mut MODE: u8 = 0; // field start, unquoted, quoted, closed quote
static mut TOKEN: bool = false;
static mut STARTED: bool = false;
static mut CR: bool = false;
static mut CR_KEEP: bool = false;
static mut LAST_KEEP: bool = true;
static mut OUT_LEN: usize = 0;
static mut ERR: u32 = 0;
static mut WIDTH: u32 = 0;
static mut FIELDS: u32 = 1;
#[no_mangle] pub extern "C" fn ds79_cap()->usize { CAP }
#[no_mangle] pub extern "C" fn ds79_input()->*mut u8 { &raw mut INPUT as *mut u8 }
#[no_mangle] pub extern "C" fn ds79_mask()->*mut u8 { &raw mut MASK as *mut u8 }
#[no_mangle] pub extern "C" fn ds79_out()->*const u8 { &raw const OUT as *const u8 }
#[no_mangle] pub extern "C" fn ds79_len()->usize { unsafe { OUT_LEN } }
#[no_mangle] pub extern "C" fn ds79_record()->u64 { unsafe { RECORD } }
#[no_mangle] pub extern "C" fn ds79_kept()->u64 { unsafe { KEPT } }
#[no_mangle] pub extern "C" fn ds79_reset(width:u32) { unsafe { RECORD=0; KEPT=0; MODE=0; TOKEN=false; STARTED=false; CR=false; CR_KEEP=false; LAST_KEEP=true; OUT_LEN=0; ERR=0; WIDTH=width; FIELDS=1; } }
unsafe fn decision(base:u64,n:usize)->bool {
    if RECORD==0 {return true;}
    let i=RECORD-1;
    if i<base || i-base>=n as u64 {ERR=1;return false;}
    let p=(&raw const MASK as *const u8).add(2*(i-base) as usize);
    let a=*p; if (a!=b'0'&&a!=b'1')||*p.add(1)!=b'\n' {ERR=2;return false;}
    a==b'1'
}
unsafe fn append(from:usize,to:usize,keep:bool) {
    if keep && to>from {
        std::ptr::copy_nonoverlapping((&raw const INPUT as *const u8).add(from),(&raw mut OUT as *mut u8).add(OUT_LEN),to-from);
        OUT_LEN+=to-from;
    }
}
unsafe fn complete(keep:bool) { if FIELDS!=WIDTH||!TOKEN {ERR=6;} FIELDS=1;MODE=0;TOKEN=false; RECORD+=1; if keep { KEPT+=1; } STARTED=false; }
#[no_mangle] pub extern "C" fn ds79_push(len:usize,base:u64,n:usize)->u32 { unsafe {
    OUT_LEN=0;
    if ERR!=0||len>CAP||n>CAP+1 {return 3;}
    let p=&raw const INPUT as *const u8;
    let mut i=0;
    if RECORD==0&&!STARTED&&len>=3&&*p==239&&*p.add(1)==187&&*p.add(2)==191 {append(0,3,true);i=3;}
    while i<len {
        if CR {
            CR=false;
            if *p.add(i)==b'\n' {append(i,i+1,CR_KEEP);i+=1;continue;} else {return 7;}
        }
        let keep=decision(base,n); if ERR!=0{return ERR;}
        LAST_KEEP=keep;STARTED=true;
        let start=i;
        // Skip ordinary spans in 16-byte SIMD groups. Quoted fields retain
        // physical line breaks; escaped quotes toggle twice, even across chunks.
        while i<len {
            if i+16<=len {
                let v=v128_load(p.add(i) as *const v128);
                let special=v128_or(i8x16_eq(v,i8x16_splat(b'"' as i8)),
                    v128_or(i8x16_eq(v,i8x16_splat(44)),v128_or(i8x16_eq(v,i8x16_splat(10)),i8x16_eq(v,i8x16_splat(13)))));
                let bits=i8x16_bitmask(special);
                let skip=if bits==0 {16}else{bits.trailing_zeros() as usize};
                if skip>0 {
                    if MODE==3{return 8;} if MODE==0{MODE=1;} TOKEN=true;
                    i+=skip; if bits==0{continue;}
                }
            }
            let b=*p.add(i); i+=1;
            if b==34 {TOKEN=true;MODE=match MODE {0=>2,2=>3,3=>2,_=>return 8};}
            else if MODE!=2 && b==44 {TOKEN=true;MODE=0;FIELDS+=1;if FIELDS>WIDTH{return 6;}}
            else if MODE!=2 && (b==b'\n'||b==b'\r') {
                append(start,i,keep);complete(keep);if ERR!=0{return ERR;}
                if b==b'\r' {CR=true;CR_KEEP=keep;}
                break;
            }else {if MODE==3{return 8;}if MODE==0{MODE=1;}TOKEN=true;}
        }
        if STARTED {append(start,i,keep);}
    }
    ERR
} }
#[no_mangle] pub extern "C" fn ds79_finish()->u32 { unsafe {
    if ERR!=0||MODE==2||CR {return 4;}
    if STARTED {complete(LAST_KEEP);}
    if RECORD==0 {return 5;} ERR
} }
