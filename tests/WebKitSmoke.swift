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
            window.ReactNativeWebView={postMessage:s=>{
              const m=JSON.parse(s)
              if(m.type==='publicInfo'){window.ffCheckedLink=m.data;return}
              window.webkit.messageHandlers.test.postMessage(m.type)
            }}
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
                if(window.ffProbe)return window.ffProbe
                window.ffProbe='privacy'
                ;(async()=>{
                  ffHelp()
                  const tap=async text=>{
                    const button=[...document.querySelectorAll('#ffCloud button')].find(b=>b.textContent===text)
                    button.click()
                    // Let the previous action release its duplicate-tap guard before the next tap.
                    await new Promise(resolve=>requestAnimationFrame(resolve))
                  }
                  await tap('Privacy in Fablefang')
                  if(!document.querySelector('#ffCloud').textContent.includes('privacy@timsapp.nl'))throw Error()
                  await tap('Open de webpagina')
                  if(window.ffCheckedLink!=='privacy')throw Error()
                  await tap('Mail over privacy')
                  if(window.ffCheckedLink!=='privacyMail')throw Error()
                  dlg.close()
                  window.ffProbe='audio'
                  const line=[...document.scripts].find(s=>s.textContent.includes('const menuTracks=')).textContent.split('const menuTracks=')[1].split('\\n')[0]
                  const tracks=JSON.parse(line)
                  if(tracks.length!==3)throw Error()
                  const audio=new OfflineAudioContext(2,1024,24000)
                  for(const song of tracks){
                    const bytes=Uint8Array.from(atob(song),c=>c.charCodeAt(0))
                    const sound=await audio.decodeAudioData(bytes.buffer)
                    if(sound.numberOfChannels!==2||sound.duration<2)throw Error()
                  }
                  window.ffProbe='cloud'
                  const server=await fetch('https://fablefang-test.tim-kohl.workers.dev/health',{credentials:'omit',cache:'no-store',redirect:'error'})
                  if(!server.ok||(await server.json()).database!=='ok')throw Error()
                  window.ffProbe='OK'
                })().catch(e=>{window.ffProbe='failed in '+window.ffProbe+' '+e.name})
                return window.ffProbe
              })()
              """){[self] result,error in
                if result as? String == "OK"{
                    print("SIM_OK privacy-bridge stereo-3 cloud-health \(Int(web.bounds.width))x\(Int(web.bounds.height))")
                }else if tries<80 && !(result as? String ?? "").hasPrefix("failed"){ check() }
                else{ print("SIM_FAILED \(String(describing:result)) \(String(describing:error))") }
                fflush(stdout)
            }
        }
    }
}
