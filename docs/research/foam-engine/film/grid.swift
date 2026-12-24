// grid <out.jpg> <columns> <cell width> <x,y,w,h of each picture> label=path ...
import CoreGraphics; import CoreText; import ImageIO; import Foundation
let a = CommandLine.arguments, cols = Int(a[2])!, cw = Int(a[3])!, r = a[4].split(separator: ",").map { Int($0)! }, items = Array(a[5...]), ch = cw * r[3] / r[2], rows = (items.count + cols - 1) / cols
let c = CGContext(data: nil, width: cols * cw, height: rows * ch, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
c.interpolationQuality = .high
for (n, item) in items.enumerated() {
  let i = item.firstIndex(of: "=")!, label = String(item[..<i]), path = String(item[item.index(after: i)...])
  guard let s = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil), let p = CGImageSourceCreateImageAtIndex(s, 0, nil)?.cropping(to: CGRect(x: r[0], y: r[1], width: r[2], height: r[3])) else { print("no picture", path); continue }
  let x = (n % cols) * cw, y = (rows - 1 - n / cols) * ch
  c.draw(p, in: CGRect(x: x, y: y, width: cw, height: ch))
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: label, attributes: [kCTFontAttributeName as NSAttributedString.Key: CTFontCreateWithName("Helvetica" as CFString, 18, nil), kCTForegroundColorAttributeName as NSAttributedString.Key: CGColor(red: 1, green: 1, blue: 1, alpha: 1)]))
  c.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 0.6)); c.fill(CGRect(x: CGFloat(x), y: CGFloat(y), width: CTLineGetTypographicBounds(line, nil, nil, nil) + 12, height: 26)); c.textPosition = CGPoint(x: x + 6, y: y + 7); CTLineDraw(line, c)
}
let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, "public.jpeg" as CFString, 1, nil)!
CGImageDestinationAddImage(d, c.makeImage()!, [kCGImageDestinationLossyCompressionQuality: 0.9] as CFDictionary); print(CGImageDestinationFinalize(d) ? "written \(cols * cw) x \(rows * ch)" : "FAILED")
