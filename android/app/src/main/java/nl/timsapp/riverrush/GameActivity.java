package nl.timsapp.riverrush;

import android.app.Activity;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;

public final class GameActivity extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/game.html";
    private WebView web;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        openGame();
        if(Build.VERSION.SDK_INT>=33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
    }
    private void openGame(){
        web = new WebView(this);
        web.setBackgroundColor(0xff090e18);
        FrameLayout surface=new FrameLayout(this);
        surface.setBackgroundColor(0xff090e18);
        surface.addView(web, new FrameLayout.LayoutParams(-1,-1));
        if(Build.VERSION.SDK_INT>=30) {
            getWindow().setDecorFitsSystemWindows(false);
            surface.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                v.setPadding(a.left,a.top,a.right,a.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(surface);
        surface.requestApplyInsets();
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setBlockNetworkLoads(true);
        CookieManager.getInstance().setAcceptCookie(false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req){
                return !HOME.equals(req.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest req){
                if(HOME.equals(req.getUrl().toString()))try{
                    return new WebResourceResponse("text/html","UTF-8",getAssets().open("game.html"));
                }catch(IOException ignored){}
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
                ((ViewGroup)view.getParent()).removeView(view);
                view.destroy();
                if(!isFinishing())openGame();
                return true;
            }
            @Override public void onPageFinished(WebView w,String url){
                if(BuildConfig.DEBUG && getIntent().getBooleanExtra("smoke",false))probe(w,0);
            }
        });
        web.loadUrl(HOME);
    }
    private void probe(WebView w,int phase){
        if(w!=web||isFinishing())return;
        String js="(()=>{let r=document.getElementById('ffTacticsHost')?.shadowRoot;"+
          (phase==0?"return !!r?.querySelector('#rrStart')":phase==1?"r.querySelector('#rrStart').click();return true":"return !!r?.querySelector('.board canvas')")+"})()";
        w.evaluateJavascript(js,result->{
            if("true".equals(result)){
                w.postVisualStateCallback(phase,new WebView.VisualStateCallback(){
                    @Override public void onComplete(long id){
                        w.postOnAnimationDelayed(()->{
                            android.util.Log.i("RRTest","phase="+phase);
                            if(phase==0)awaitStart(w);
                            if(phase==1)probe(w,2);
                        },1500);
                    }
                });
            }else w.postDelayed(()->probe(w,phase),500);
        });
    }
    private void awaitStart(WebView w){
        if(w!=web||isFinishing())return;
        if(new File(getFilesDir(),"startBattle").isFile())probe(w,1);
        else w.postDelayed(()->awaitStart(w),500);
    }
    private void back(){
        web.evaluateJavascript("window.rrBack?.()",result->{if(!"true".equals(result))moveTaskToBack(true);});
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onPause(){
        web.evaluateJavascript("window.rrInactive=true;document.dispatchEvent(new Event('visibilitychange'));window.rrInactive=false",null);
        web.onPause();
        super.onPause();
    }
    @Override protected void onResume(){super.onResume();web.onResume();}
    @Override protected void onDestroy(){
        WebView old=web;web=null;
        if(old!=null){((ViewGroup)old.getParent()).removeView(old);old.destroy();}
        super.onDestroy();
    }
}
