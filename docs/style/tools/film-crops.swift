// What a page's frame shows of the menus' films, from their beginning to their end. macOS reads the films itself: no browser, a few seconds.
//   [COUNT=14] swift docs/style/tools/film-crops.swift <films folder> <out.jpg, outside the repository> <frame's width> <height> <object-position x, %> [<x>…]
// One row for each film and place, with COUNT pictures (14), the second written on each. Before new films go in, look at two frames:
//   690 1080 100 0   behind "Your surfer": of an hour's first film the right third (100), of its second the left (0). No surfer may be in it.
//   300 810 50       the strip beside Settings, Logbook, Surf School: the surfer should be in it, and whole, most of the time.
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 6, let frameW = Double(args[3]), let frameH = Double(args[4]) else { print("film-crops.swift <films folder> <out.jpg> <width> <height> <x, %> [<x>…]"); exit(1) }
let folder = args[1], out = args[2], places = args[5...].compactMap(Double.init), count = Int(ProcessInfo.processInfo.environment["COUNT"] ?? "") ?? 14
let films = try! FileManager.default.contentsOfDirectory(atPath: folder).filter { $0.hasSuffix(".mp4") }.sorted()
// The part of the film's width that a frame of this shape shows (`object-fit: cover`).
let part = min(1, frameW / frameH * 1080 / 1920), tileH = 190.0, tileW = (tileH * 1920 * part / 1080).rounded(), gap = 6.0, label = 170.0
let width = label + Double(count) * (tileW + gap), height = Double(films.count * places.count) * (tileH + gap)
let sheet = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(width), pixelsHigh: Int(height), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: sheet)
NSColor(white: 0.92, alpha: 1).setFill(); NSRect(x: 0, y: 0, width: width, height: height).fill()

for (f, file) in films.enumerated() {
  let film = AVURLAsset(url: URL(fileURLWithPath: "\(folder)/\(file)")), length = CMTimeGetSeconds(film.duration), pictures = AVAssetImageGenerator(asset: film)
  pictures.requestedTimeToleranceBefore = .zero; pictures.requestedTimeToleranceAfter = .zero
  for k in 0..<count {
    var at = CMTime.zero
    guard let whole = try? pictures.copyCGImage(at: CMTime(seconds: length * (Double(k) + 0.5) / Double(count), preferredTimescale: 600), actualTime: &at) else { print("\(file): no picture \(k)"); continue }
    let w = Double(whole.width), h = Double(whole.height)
    for (p, place) in places.enumerated() {
      let y = height - Double(f * places.count + p + 1) * (tileH + gap), tile = NSRect(x: label + Double(k) * (tileW + gap), y: y, width: tileW, height: tileH)
      NSGraphicsContext.current!.cgContext.draw(whole.cropping(to: CGRect(x: w * (1 - part) * place / 100, y: 0, width: w * part, height: h))!, in: tile)
      (String(format: "%.1f", CMTimeGetSeconds(at)) as NSString).draw(at: NSPoint(x: tile.minX + 4, y: tile.minY + 3), withAttributes: [.font: NSFont.boldSystemFont(ofSize: 13), .foregroundColor: NSColor.white])
      if k == 0 { ("\(file.dropLast(4))\nat \(Int(place)) %\n\(String(format: "%.1f", length)) s" as NSString).draw(in: NSRect(x: 6, y: y, width: label - 10, height: tileH - 8), withAttributes: [.font: NSFont.systemFont(ofSize: 15), .foregroundColor: NSColor.black]) }
    }
  }
}
try! sheet.representation(using: .jpeg, properties: [.compressionFactor: 0.86])!.write(to: URL(fileURLWithPath: out))
print("\(films.count) films, \(count) pictures each: \(out)")
