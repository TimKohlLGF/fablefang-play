// A simulator-only WebKit test host for the public game. No signing team or Expo needed.
import UIKit
import WebKit

@main
final class Smoke: UIResponder, UIApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: UIWindow?
    private var web: WKWebView!
    private var tries = 0

    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey:Any]?) -> Bool {
        let config = WKWebViewConfiguration()
        let controller = config.userContentController
        controller.add(self, name: "test")
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsInlineMediaPlayback = true
        controller.addUserScript(WKUserScript(source: """
            window.ReactNativeWebView={postMessage:s=>window.webkit.messageHandlers.test.postMessage(JSON.parse(s).type)}
            window.initialProfile=JSON.stringify({xp:100,coins:40,lv:Array(18).fill(1),order:Array.from({length:18},(_,i)=>i)})
            window.FF_VOICE_PACKED=true
            window.addEventListener('error',e=>window.webkit.messageHandlers.test.postMessage('error '+e.lineno+' '+e.message))
            """, injectionTime:.atDocumentStart, forMainFrameOnly:true))
        let root = UIViewController()
        web = WKWebView(frame:.zero,configuration:config)
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        root.view.backgroundColor = UIColor(red:0.03,green:0.08,blue:0.15,alpha:1)
        root.view.addSubview(web)
        let guide = root.view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo:guide.topAnchor),
          web.bottomAnchor.constraint(equalTo:guide.bottomAnchor),web.leftAnchor.constraint(equalTo:guide.leftAnchor),web.rightAnchor.constraint(equalTo:guide.rightAnchor)])
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = root
        window?.makeKeyAndVisible()
        let game = Bundle.main.url(forResource:"index",withExtension:"html")!
        web.loadFileURL(game,allowingReadAccessTo:game.deletingLastPathComponent())
        return true
    }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let value=message.body as? String else { return }
        if value.hasPrefix("error"){print("JS_FAILURE "+value)}
        if value=="ready"{check()}
    }
    private func check(){
        tries += 1
        DispatchQueue.main.asyncAfter(deadline:.now()+0.5){ [self] in
            web.evaluateJavaScript("""
              (()=> {
                if(!window.ffMenuFits || !ffMenuFits())return 'menu'
                if(profile.xp!==100 || !native)return 'bootstrap'
                if(!window.crypto?.subtle)return 'webcrypto'
                if(!window.ffTestServer || !window.ffDuel || !window.ffClan)return 'online'
                return 'OK'
              })()
              """){[self] result,error in
                if result as? String == "OK"{
                    print("SIM_OK \(Int(web.bounds.width))x\(Int(web.bounds.height))")
                }else if tries<20{ check() }
                else{ print("SIM_FAILED \(String(describing:result)) \(String(describing:error))") }
                fflush(stdout)
            }
        }
    }
}
