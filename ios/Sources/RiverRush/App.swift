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

final class GameController: UIViewController, WKNavigationDelegate, WKUIDelegate {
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

        config.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.04, green: 0.06, blue: 0.1, alpha: 1)
        // Keep the entire canvas below the notch. WebKit still owns bottom safe-area insets.
        let container = UIView()
        container.backgroundColor = web.backgroundColor
        web.translatesAutoresizingMaskIntoConstraints = false
        container.addSubview(web)
        let safe = container.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            web.bottomAnchor.constraint(equalTo: container.bottomAnchor)
        ])
        view = container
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
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        guard presentedViewController == nil else { completionHandler(false); return }
        let dialog = UIAlertController(title: "River Rush", message: message, preferredStyle: .alert)
        dialog.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        dialog.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(dialog, animated: true)
    }
    #if targetEnvironment(simulator)
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard ProcessInfo.processInfo.arguments.contains("-RRSmoke") else { return }
        probe(false)
    }
    private func probe(_ battle: Bool) {
        let dir = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let selector = battle ? ".board canvas" : ".riverLobby #rrStart"
        let js = """
        (() => {
          const root=document.getElementById('ffTacticsHost')?.shadowRoot;
          if (!root?.querySelector('\(selector)')) return false;
          if (!\(battle ? "true" : "false") && !window.privacyChecked) {
            root.querySelector('#rrInfo').click();
            const d=document.querySelector('dialog[open]');
            d.querySelector('a').click();
            const ok=d.querySelector('article').textContent.includes('privacy@timsapp.nl');
            d.close();
            if (!ok) return false;
            window.privacyChecked=true;
          }
          return true;
        })()
        """
        web.evaluateJavaScript(js) { [weak self] result, _ in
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
