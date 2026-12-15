package studio.shopbook;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.database.sqlite.SQLiteDatabase;
import android.database.Cursor;
import android.print.PrintManager;
import android.content.Intent;
import java.io.*;

public class Main extends Activity {
    WebView web;
    SQLiteDatabase db;
    public class Book {
        @JavascriptInterface public String read(){
            try(Cursor rows=db.rawQuery("SELECT data FROM book WHERE id=1",null)){
                return rows.moveToFirst()?rows.getString(0):"";
            }
        }
        @JavascriptInterface public boolean write(String value){
            if(value.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>1500000)return false;
            try{
                db.execSQL("INSERT OR REPLACE INTO book VALUES(1,?)",new Object[]{value});
                return true;
            }catch(RuntimeException ex){return false;}
        }
        @JavascriptInterface public void print(){
            runOnUiThread(()->((PrintManager)getSystemService(PRINT_SERVICE)).print(
                "ShopBook receipt",web.createPrintDocumentAdapter("ShopBook receipt"),null));
        }
        @JavascriptInterface public void share(String message){
            runOnUiThread(()->startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND)
                .setType("text/plain").putExtra(Intent.EXTRA_TEXT,message),"Share via")));
        }
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff094c40);
        db=openOrCreateDatabase("shop.db",MODE_PRIVATE,null);
        db.execSQL("CREATE TABLE IF NOT EXISTS book(id INTEGER PRIMARY KEY,data TEXT NOT NULL)");
        web=new WebView(this);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Book(),"LocalBook");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String name=r.getUrl().getLastPathSegment();
                if(("https://shopbook.invalid/"+name).equals(r.getUrl().toString()) &&
                     ("index.html".equals(name)||"book.js".equals(name)||"style.css".equals(name))){
                    try{return new WebResourceResponse(name.endsWith("html")?"text/html":
                        name.endsWith("js")?"text/javascript":"text/css","UTF-8",getAssets().open(name));}
                    catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        setContentView(web);
        web.loadUrl("https://shopbook.invalid/index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.dismissSheet && dismissSheet()",result->{
            if(!"true".equals(result))finish();
        });
    }
    @Override protected void onDestroy(){web.destroy();db.close();super.onDestroy();}
}
