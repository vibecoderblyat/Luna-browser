package org.lunabrowser.mobile;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.view.inputmethod.*;
import android.widget.*;
import org.mozilla.geckoview.*;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
 static GeckoRuntime runtime;
 static String blocker="загрузка…";
 static class Tab {
  GeckoSession s; String url="",title="Новая вкладка"; boolean incognito,back,forward;
  Tab(boolean p){incognito=p;}
 }
 ArrayList<Tab> tabs=new ArrayList<>();
 Tab current;
 GeckoView web;
 LinearLayout root,home;
 EditText bar;
 TextView count,back,forward,caption;
 ProgressBar progress;
 SharedPreferences prefs;
 int dp(int v){return Math.round(v*getResources().getDisplayMetrics().density);}
 LinearLayout line(boolean vertical){
  LinearLayout l=new LinearLayout(this);
  l.setOrientation(vertical?LinearLayout.VERTICAL:LinearLayout.HORIZONTAL);
  l.setGravity(Gravity.CENTER);return l;
 }
 TextView label(String t,int size,int color){
  TextView v=new TextView(this);v.setText(t);v.setTextSize(size);v.setGravity(Gravity.CENTER);v.setTextColor(color);return v;
 }
 TextView action(LinearLayout row,String t,String name,Runnable r){
  TextView v=label(t,23,0xffded8ff);v.setContentDescription(name);v.setOnClickListener(x->r.run());
  row.addView(v,new LinearLayout.LayoutParams(0,dp(52),1));return v;
 }
 boolean opt(String name){return prefs.getBoolean(name,!name.equals("https")&&!name.equals("nojs"));}
 void privacy(){
  runtime.getSettings().setGlobalPrivacyControl(opt("gpc")).setFingerprintingProtection(opt("fp"))
    .setAllowInsecureConnections(opt("https")?GeckoRuntimeSettings.HTTPS_ONLY:GeckoRuntimeSettings.HTTPS_ONLY_PRIVATE);
  for(Tab t:tabs)if(t.s!=null){
    t.s.getSettings().setUseTrackingProtection(opt("track"));
    t.s.getSettings().setAllowJavascript(!opt("nojs"));
  }
 }
 @Override public void onCreate(Bundle state){
  super.onCreate(state);prefs=getSharedPreferences("luna",0);
  if(runtime==null){
   runtime=GeckoRuntime.create(getApplicationContext());
   runtime.getSettings().setPreferredColorScheme(GeckoRuntimeSettings.COLOR_SCHEME_DARK);
   runtime.getWebExtensionController().ensureBuiltIn("resource://android/assets/ubo/","uBlock0@raymondhill.net")
    .accept(ext->blocker="установлен",err->blocker="ошибка установки");
  }
  privacy();
  root=line(true);root.setBackgroundColor(0xff141528);
  root.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;
  });
  setContentView(root);
  FrameLayout frame=new FrameLayout(this);root.addView(frame,new LinearLayout.LayoutParams(-1,0,1));
  web=new GeckoView(this);frame.addView(web);
  home=line(true);home.setBackgroundColor(0xff141528);
  ImageView icon=new ImageView(this);icon.setImageResource(R.drawable.luna);home.addView(icon,dp(100),dp(100));
  TextView name=label("Luna",42,0xffeeeaff);name.setTypeface(Typeface.DEFAULT_BOLD);home.addView(name);
  caption=label("",15,0xffc2b9ef);caption.setPadding(0,dp(15),0,dp(40));home.addView(caption);
  frame.addView(home);
  progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
  root.addView(progress,-1,dp(3));
  bar=new EditText(this);bar.setSingleLine();bar.setSelectAllOnFocus(true);bar.setHint("Поиск DuckDuckGo или адрес");
  bar.setTextColor(Color.WHITE);bar.setHintTextColor(0xffbbb6ce);bar.setTextSize(16);
  bar.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_URI);
  GradientDrawable bg=new GradientDrawable();bg.setColor(0xff2a2a46);bg.setCornerRadius(dp(22));bar.setBackground(bg);
  bar.setPadding(dp(18),0,dp(18),0);bar.setImeOptions(EditorInfo.IME_ACTION_GO|EditorInfo.IME_FLAG_NO_PERSONALIZED_LEARNING);
  LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,dp(46));lp.setMargins(dp(12),dp(6),dp(12),0);root.addView(bar,lp);
  bar.setOnFocusChangeListener((v,focus)->{if(!focus&&current!=null)bar.setText(current.url);});
  bar.setOnEditorActionListener((v,id,e)->{
   if(id!=EditorInfo.IME_ACTION_GO&&(e==null||e.getKeyCode()!=KeyEvent.KEYCODE_ENTER))return false;
   String q=v.getText().toString().trim();if(q.isEmpty())return true;
   String u=q.matches("(?i)https?://\\S+")?q:q.matches("[^\\s/:]+\\.[^\\s]+")?"https://"+q:"https://duckduckgo.com/?q="+Uri.encode(q);
   open(u);return true;
  });
  LinearLayout row=line(false);root.addView(row,-1,dp(54));
  back=action(row,"←","Назад",()->{if(current.back)current.s.goBack();});
  forward=action(row,"→","Вперёд",()->{if(current.forward)current.s.goForward();});
  action(row,"↻","Обновить",()->{if(!current.url.isEmpty())current.s.reload();});
  action(row,"＋","Новая вкладка",()->add(current.incognito));
  count=action(row,"1","Вкладки",this::list);
  action(row,"⋮","Настройки Luna",this::settings);
  add(false);
  if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::goBack);
 }
 void goBack(){if(current.back)current.s.goBack();else if(tabs.size()>1)closeTab();else moveTaskToBack(true);}
 @Override public void onBackPressed(){goBack();}
 void add(boolean p){Tab t=new Tab(p);tabs.add(t);select(t);}
 void open(String u){
  ((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(bar.getWindowToken(),0);
  bar.clearFocus();current.url=u;home.setVisibility(View.GONE);web.requestFocus();bar.setText(u);current.s.loadUri(u);
 }
 void select(Tab t){
  if(current==t)return;
  if(current!=null&&current.s!=null){web.releaseSession();current.s.setActive(false);}
  current=t;bar.clearFocus();
  if(t.incognito)getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
  else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
  boolean fresh=t.s==null;
  if(fresh){
   t.s=new GeckoSession(new GeckoSessionSettings.Builder().usePrivateMode(t.incognito)
     .useTrackingProtection(opt("track")).allowJavascript(!opt("nojs")).suspendMediaWhenInactive(true).build());
   t.s.setNavigationDelegate(new GeckoSession.NavigationDelegate(){
    public void onLocationChange(GeckoSession s,String url,List<GeckoSession.PermissionDelegate.ContentPermission> perms,Boolean gesture){
     if(t.s!=s||url==null||url.equals("about:blank"))return;t.url=url;
     if(current==t&&!bar.hasFocus())bar.setText(url);
    }
    public void onCanGoBack(GeckoSession s,boolean b){if(t.s==s){t.back=b;update();}}
    public void onCanGoForward(GeckoSession s,boolean b){if(t.s==s){t.forward=b;update();}}
    public GeckoResult<GeckoSession> onNewSession(GeckoSession s,String uri){
     if(s==current.s&&uri!=null&&uri.matches("(?i)https?://.*"))root.post(()->{if(!isDestroyed()&&current.s==s){add(t.incognito);open(uri);}});
     return null;
    }
   });
   t.s.setContentDelegate(new GeckoSession.ContentDelegate(){
    public void onTitleChange(GeckoSession s,String title){if(s==t.s&&title!=null)t.title=title;}
   });
   t.s.setProgressDelegate(new GeckoSession.ProgressDelegate(){
    public void onProgressChange(GeckoSession s,int p){if(current.s==s)progress.setProgress(p==100?0:p);}
    public void onPageStop(GeckoSession s,boolean ok){if(current.s==s){progress.setProgress(0);if(!ok)toast("Не удалось загрузить страницу");}}
   });
   t.s.open(runtime);
  }
  web.setSession(t.s);t.s.setActive(true);progress.setProgress(0);
  home.setVisibility(t.url.isEmpty()?View.VISIBLE:View.GONE);
  caption.setText(t.incognito?"Приватная вкладка":"Введите адрес внизу экрана");
  bar.setText(t.url);bar.setTextColor(t.incognito?0xffefb5ff:Color.WHITE);update();if(fresh&&!t.url.isEmpty())open(t.url);
 }
 void update(){
  count.setText((current.incognito?"◐ ":"")+tabs.size());back.setAlpha(current.back?1f:.4f);forward.setAlpha(current.forward?1f:.4f);
 }
 void closeTab(){
  Tab old=current;int i=tabs.indexOf(old);tabs.remove(old);
  if(tabs.isEmpty())add(false);else select(tabs.get(Math.min(i,tabs.size()-1)));
  old.s.close();old.s=null;
 }
 void list(){
  String[] names=new String[tabs.size()];
  for(int i=0;i<names.length;i++){Tab t=tabs.get(i);names[i]=(t==current?"● ":"")+(t.incognito?"Приватно · ":"")+(t.s==null?"Сон · ":"")+(t.incognito&&!current.incognito?"Вкладка "+(i+1):t.title);}
  new AlertDialog.Builder(this).setTitle("Вкладки").setItems(names,(d,i)->select(tabs.get(i)))
   .setNegativeButton("Закрыть текущую",(d,i)->closeTab()).setPositiveButton("Новая",(d,i)->add(current.incognito)).show();
 }
 void toast(String msg){Toast.makeText(this,msg,Toast.LENGTH_SHORT).show();}
 void settings(){
  String[] labels={"Защита от трекеров","Защита от отпечатка","Global Privacy Control","Только HTTPS","Отключить JavaScript"};
  String[] keys={"track","fp","gpc","https","nojs"};
  boolean[] checked=new boolean[keys.length];for(int i=0;i<keys.length;i++)checked[i]=opt(keys[i]);
  new AlertDialog.Builder(this).setTitle("Luna 3.1.1\nuBlock Origin · "+blocker)
   .setMultiChoiceItems(labels,checked,(d,i,b)->{prefs.edit().putBoolean(keys[i],b).apply();privacy();})
   .setPositiveButton("Готово",null).setNeutralButton("Приватная",(d,i)->add(true))
   .setNegativeButton("Память",(d,i)->sleepTabs()).show();
 }
 void sleepTabs(){
  new AlertDialog.Builder(this).setTitle("Выгрузить фоновые вкладки?").setMessage("Останутся только адреса. История переходов и несохранённые данные вкладок будут потеряны.")
   .setNegativeButton("Отмена",null).setPositiveButton("Выгрузить",(d,i)->{
    int n=0;for(Tab t:tabs)if(t!=current&&t.s!=null&&t.url.matches("(?i)https?://.*")){
      t.s.close();t.s=null;t.forward=t.back=false;n++;
    }toast("Выгружено вкладок: "+n);
   }).show();
 }
 @Override protected void onDestroy(){if(web!=null)web.releaseSession();for(Tab t:tabs)if(t.s!=null)t.s.close();super.onDestroy();}
}
