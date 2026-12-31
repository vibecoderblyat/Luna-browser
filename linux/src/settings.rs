#![no_std]
#[panic_handler] fn panic(_: &core::panic::PanicInfo)->!{loop{}}
// The bits below are the persisted format of luna.layout.
const ACCENT:i32=3;
const COMPACT:i32=4;
const SQUARE:i32=8;
const FOCUS:i32=16;
const QUIET:i32=32;
const DOUBLE:i32=64;
const AFTER:i32=128;
const LIMIT:i32=256;
const VALID:i32=511;
#[no_mangle] pub extern "C" fn change(old:i32,command:i32)->i32{
 let s=old & VALID;
 match command {
  0..=3=>(s & !ACCENT)|command,
  4=>s^COMPACT,5=>s^SQUARE,6=>s^FOCUS,7=>s^QUIET,
  8=>s^DOUBLE,9=>s^AFTER,10=>s^LIMIT,
  11=>0,12=>1|COMPACT|AFTER|LIMIT,13=>2|FOCUS|QUIET|SQUARE,
  _=>s
 }
}
#[no_mangle] pub extern "C" fn enabled(s:i32,c:i32)->i32{
 match c {0..=3=>((s&ACCENT)==c) as i32,4..=10=>(s>>(c-2))&1,_=>0}
}
#[no_mangle] pub extern "C" fn radius(s:i32)->i32{
 if s&SQUARE!=0 {4} else if s&COMPACT!=0{10}else{16}
}
#[no_mangle] pub extern "C" fn height(s:i32)->i32{if s&COMPACT!=0{30}else{40}}
#[no_mangle] pub extern "C" fn tab_action(s:i32,flags:i32)->i32{
 // current, pinned, audible, muted, muted by Luna, already discarded, recent
 let background=flags&1==0;
 let quiet=s&QUIET!=0 && background;
 if flags&16!=0 && !quiet{return 2}
 if quiet && flags&4!=0 && flags&8==0{return 1}
 0
}

// Seconds of inactivity. Manual mode skips only the timer.
#[no_mangle] pub extern "C" fn sleep_ready(age:i32,minutes:i32,protected:i32,manual:i32)->i32{
 (protected==0 && (manual==1 || (minutes>0 && age>=minutes.saturating_mul(60)))) as i32
}
