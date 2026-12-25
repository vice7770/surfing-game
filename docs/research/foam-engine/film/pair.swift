// pair <out.mp4> <fps> <label above> <label below> <from y> <height> then for each part: <folder above> <prefix> <folder below> <prefix>
// Two films over each other, the same strip of each picture (1280 wide), part after part with a clean cut.
import AVFoundation; import CoreGraphics; import CoreText; import ImageIO; import Foundation
let a = CommandLine.arguments, out = URL(fileURLWithPath: a[1]), fps = Int32(a[2])!, labels = [a[3], a[4]], top = Int(a[5])!, high = Int(a[6])!, w = 1280, h = 2 * high
try? FileManager.default.removeItem(at: out)
func files(_ dir: String, _ prefix: String) -> [URL] { (try! FileManager.default.contentsOfDirectory(atPath: dir)).filter { $0.hasPrefix(prefix) && $0.hasSuffix(".jpg") }.sorted().map { URL(fileURLWithPath: dir + "/" + $0) } }
func load(_ u: URL) -> CGImage { CGImageSourceCreateImageAtIndex(CGImageSourceCreateWithURL(u as CFURL, nil)!, 0, nil)!.cropping(to: CGRect(x: 0, y: top, width: w, height: high))! }
var frames: [(URL, URL)] = []; var k = 7
while k + 3 < a.count { let x = files(a[k], a[k + 1]), y = files(a[k + 2], a[k + 3]); let step = { (u: URL) in String(u.lastPathComponent.split(separator: "-").last!) }, below = Dictionary(uniqueKeysWithValues: y.map { (step($0), $0) })
  // The same step above and below; a moment that one of the two lacks is left out of both.
  for u in x { if let v = below[step(u)] { frames.append((u, v)) } else { print("left out of both:", step(u)) } }; k += 4 }
let writer = try! AVAssetWriter(outputURL: out, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 24_000_000]])
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: w, kCVPixelBufferHeightKey as String: h])
writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)
func write(_ c: CGContext, _ text: String, _ y: Int) {
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [kCTFontAttributeName as NSAttributedString.Key: CTFontCreateWithName("Helvetica" as CFString, 26, nil), kCTForegroundColorAttributeName as NSAttributedString.Key: CGColor(red: 1, green: 1, blue: 1, alpha: 1)]))
  let wide = CTLineGetTypographicBounds(line, nil, nil, nil); c.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 0.55)); c.fill(CGRect(x: 12, y: CGFloat(y), width: CGFloat(wide) + 20, height: 40)); c.textPosition = CGPoint(x: 22, y: CGFloat(y + 12)); CTLineDraw(line, c)
}
for (n, f) in frames.enumerated() { autoreleasepool {
  while !input.isReadyForMoreMediaData { usleep(2000) }
  var b: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &b); CVPixelBufferLockBaseAddress(b!, [])
  let c = CGContext(data: CVPixelBufferGetBaseAddress(b!), width: w, height: h, bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(b!), space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
  c.draw(load(f.0), in: CGRect(x: 0, y: high, width: w, height: high)); c.draw(load(f.1), in: CGRect(x: 0, y: 0, width: w, height: high))
  c.setFillColor(CGColor(red: 0, green: 0, blue: 0, alpha: 1)); c.fill(CGRect(x: 0, y: high - 1, width: w, height: 3)); write(c, labels[0], h - 52); write(c, labels[1], high - 54)
  CVPixelBufferUnlockBaseAddress(b!, []); adaptor.append(b!, withPresentationTime: CMTime(value: CMTimeValue(n), timescale: fps))
} }
input.markAsFinished(); let done = DispatchSemaphore(value: 0); writer.finishWriting { done.signal() }; done.wait(); print(frames.count, "pictures", writer.status == .completed ? "written" : "FAILED \(String(describing: writer.error))")
