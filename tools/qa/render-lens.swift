// Runs a script in an offscreen WebKit view and prints what it returns. Safari's engine draws on the graphics card
// even on machines where Chrome falls back to software, so this is how to see and to time the lens on real hardware
// without opening a window. Used by render-lens.mjs --gpu.
//
//   render-lens <script.js> <address the script belongs to> <width> <height> <seconds to wait at most>
import AppKit
import WebKit

let args = CommandLine.arguments
let script = try! String(contentsOfFile: args[1], encoding: .utf8)
let size = NSRect(x: 0, y: 0, width: Double(args[3])!, height: Double(args[4])!)

final class Desk: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    let text = message.body as? String ?? ""
    if message.name == "note" { return FileHandle.standardError.write((text + "\n").data(using: .utf8)!) }
    print(text)
    exit(0)
  }
  func webView(_ view: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
    FileHandle.standardError.write("\(error.localizedDescription)\n".data(using: .utf8)!)
    exit(2)
  }
}

let desk = Desk()
let config = WKWebViewConfiguration()
config.websiteDataStore = .nonPersistent()
config.userContentController.add(desk, name: "answer")
config.userContentController.add(desk, name: "note")
config.userContentController.addUserScript(WKUserScript(source: """
  const note = (kind) => (...words) => webkit.messageHandlers.note.postMessage(kind + ': ' + words.map(String).join(' ').slice(0, 1500));
  console.error = note('error');
  console.warn = note('warning');
  addEventListener('error', (e) => note('exception')(e.message));
  addEventListener('unhandledrejection', (e) => note('exception')(e.reason?.stack || e.reason));
  """, injectionTime: .atDocumentStart, forMainFrameOnly: true))

NSApplication.shared.setActivationPolicy(.prohibited)
let view = WKWebView(frame: size, configuration: config)
view.navigationDelegate = desk
let window = NSWindow(contentRect: size.offsetBy(dx: -9000, dy: -9000), styleMask: [.borderless], backing: .buffered, defer: false)
window.contentView = view
view.loadHTMLString("<!doctype html><meta charset=utf-8><script type=module>\(script)</script>", baseURL: URL(string: args[2]))
DispatchQueue.main.asyncAfter(deadline: .now() + Double(args[5])!) {
  FileHandle.standardError.write("no answer in time\n".data(using: .utf8)!)
  exit(3)
}
NSApplication.shared.run()
