#![windows_subsystem="windows"]
use std::{env,fs,io,path::PathBuf,process::Command};

fn check_ui(engine:&std::path::Path)->io::Result<()>{
 use std::io::{Read,Seek,SeekFrom};
 let mut file=fs::File::open(engine.join("browser").join("omni.ja"))?;
 let tag=b"Luna-3.1.1-linux64-ui";
 let mut tail=[0u8;21];
 file.seek(SeekFrom::End(-(tail.len() as i64)))?;
 file.read_exact(&mut tail)?;
 if &tail!=tag{return Err(io::Error::new(io::ErrorKind::InvalidData,
 "Другая версия интерфейса. Распакуйте весь архив Luna 3.1.1 в новую папку."))}
 Ok(())
}
fn start()->io::Result<()>{
 let path=env::current_exe()?;
 let root=path.parent().unwrap();
 let engine=root.join("engine");
 check_ui(&engine)?;
 let data=env::var_os(if cfg!(windows){"LOCALAPPDATA"}else{"HOME"}).ok_or(io::ErrorKind::NotFound)?;
 let mut name="Personal";
 let mut private=false;
 for a in env::args().skip(1){match a.as_str(){
 "--work"=>name="Work","--private"=>private=true,_=>()
 }}
 let profile=PathBuf::from(data).join(".luna3").join(name);
 fs::create_dir_all(&profile)?;
 let prefs=profile.join("prefs.js");
 if !prefs.exists(){fs::write(&prefs,include_str!("initial.js"))?}
 let mut child=Command::new(engine.join(if cfg!(windows){"firefox.exe"}else{"firefox"}));
 let ready=fs::read_to_string(&prefs).unwrap_or_default().lines().any(|line|line.trim()==r#"user_pref("luna.loadedUI", "3.1.1");"#);
 if !ready {child.env("MOZ_PURGE_CACHES","1");}
 child.arg("-no-remote").arg("-profile").arg(profile);
 if private{child.arg("-private-window");}
 if !cfg!(windows) && env::var_os("LUNA_TEST").is_some(){child.arg("-headless");}
 child.spawn()?;
 Ok(())
}
#[cfg(windows)]
fn show_error(msg:&str){
 #[link(name="user32")] extern "system" {fn MessageBoxW(hwnd:usize,msg:*const u16,title:*const u16,flags:u32)->i32;}
 let text:Vec<_>=msg.encode_utf16().chain([0]).collect();
 let title:Vec<_>="Luna".encode_utf16().chain([0]).collect();
 unsafe{MessageBoxW(0,text.as_ptr(),title.as_ptr(),16);}
}
fn main(){
 if let Err(e)=start(){
 let msg=format!("Не удалось открыть Luna. Распакуйте весь архив в доступную для записи папку.\n{}",e);
 #[cfg(windows)] show_error(&msg);
 #[cfg(not(windows))] eprintln!("{}",msg);
 std::process::exit(1)
 }
}
