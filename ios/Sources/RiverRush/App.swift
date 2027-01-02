import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = GameController()
        window = w
        w.makeKeyAndVisible()
        return true
    }
    func applicationWillResignActive(_ application: UIApplication) {
        (window?.rootViewController as? GameController)?.pause()
    }
}

final class GameController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    private var web: WKWebView!
    override var prefersStatusBarHidden: Bool { true }
    private var game: URL {
        #if SWIFT_PACKAGE
        return Bundle.module.url(forResource: "game", withExtension: "html")!
        #else
        return Bundle.main.url(forResource: "game", withExtension: "html")!
        #endif
    }
    override func loadView() {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "support")
        config.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.04, green: 0.06, blue: 0.1, alpha: 1)
        view = web
        loadGame()
    }
    private func loadGame() {
        web.loadFileURL(game, allowingReadAccessTo: game.deletingLastPathComponent())
    }
    func pause() {
        web?.evaluateJavaScript("window.rrInactive=true;document.dispatchEvent(new Event('visibilitychange'));window.rrInactive=false", completionHandler: nil)
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadGame() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.standardizedFileURL == game.standardizedFileURL ? .allow : .cancel)
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, presentedViewController == nil else { return }
        let info = UIAlertController(title: "River Rush · Timsapp", message: "Deze offline versie bewaart je spelvoortgang en instellingen op dit apparaat. De game verstuurt ze niet naar Timsapp.\n\nSupport\nsupport@timsapp.nl\nhelp@timsapp.nl\n\nPrivacy\nprivacy@timsapp.nl", preferredStyle: .alert)
        info.addAction(UIAlertAction(title: "Sluiten", style: .cancel))
        info.addAction(UIAlertAction(title: "Spelgegevens wissen…", style: .destructive) { [weak self] _ in
            let check = UIAlertController(title: "Alle voortgang, decks en instellingen definitief wissen?", message: nil, preferredStyle: .alert)
            check.addAction(UIAlertAction(title: "Annuleren", style: .cancel))
            check.addAction(UIAlertAction(title: "Wissen", style: .destructive) { _ in
                self?.web.evaluateJavaScript("localStorage.clear();location.reload()", completionHandler: nil)
            })
            self?.present(check, animated: true)
        })
        present(info, animated: true)
    }
    #if targetEnvironment(simulator)
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard ProcessInfo.processInfo.arguments.contains("-RRSmoke") else { return }
        probe(false)
    }
    private func probe(_ battle: Bool) {
        let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let selector = battle ? ".board canvas" : ".riverLobby #rrStart"
        web.evaluateJavaScript("!!document.getElementById('ffTacticsHost')?.shadowRoot?.querySelector('\(selector)')") { [weak self] result, _ in
            guard let self else { return }
            if result as? Bool == true {
                try? Data("ok".utf8).write(to: dir.appendingPathComponent(battle ? "battle" : "lobby"))
                if battle { return }
                if FileManager.default.fileExists(atPath: dir.appendingPathComponent("begin").path) {
                    self.web.evaluateJavaScript("document.getElementById('ffTacticsHost').shadowRoot.querySelector('#rrStart').click()", completionHandler: nil)
                    self.probe(true)
                    return
                }
            }
            DispatchQueue.main.asyncAfter(deadline: .now()+0.5) { self.probe(battle) }
        }
    }
    #endif
}
