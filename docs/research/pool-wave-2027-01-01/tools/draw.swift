// swift draw.swift <list.json> <out.jpg>: rectangles, lines and words on a picture (the stand-in for Pillow's drawing)
import AppKit
let d = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [String: Any]
let w = d["w"] as! Int, h = d["h"] as! Int
func colour(_ v: Any?) -> NSColor { let c = v as! [NSNumber]; return NSColor(srgbRed: c[0].doubleValue / 255, green: c[1].doubleValue / 255, blue: c[2].doubleValue / 255, alpha: 1) }
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
colour(d["fill"]).setFill(); NSRect(x: 0, y: 0, width: w, height: h).fill()
for item in d["items"] as! [[String: Any]] {
  let p = (item["p"] as! [NSNumber]).map { $0.doubleValue }
  switch item["kind"] as! String {
  case "rect": colour(item["fill"]).setFill(); NSRect(x: p[0], y: Double(h) - p[3], width: p[2] - p[0], height: p[3] - p[1]).fill()
  case "line": let path = NSBezierPath(); path.lineWidth = (item["width"] as! NSNumber).doubleValue; path.lineJoinStyle = .round; for i in stride(from: 0, to: p.count, by: 2) { let at = NSPoint(x: p[i], y: Double(h) - p[i + 1]); if i == 0 { path.move(to: at) } else { path.line(to: at) } }; colour(item["fill"]).setStroke(); path.stroke()
  default: let size = (item["size"] as! NSNumber).doubleValue; (item["text"] as! NSString).draw(at: NSPoint(x: p[0], y: Double(h) - p[1] - size * 1.25), withAttributes: [.font: NSFont(name: "Helvetica Neue", size: size) ?? NSFont.systemFont(ofSize: size), .foregroundColor: colour(item["fill"])])
  }
}
NSGraphicsContext.current!.flushGraphics()
try! rep.representation(using: .jpeg, properties: [.compressionFactor: 0.9])!.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
