import AVFoundation; import ImageIO; import Foundation
let a = CommandLine.arguments, g = AVAssetImageGenerator(asset: AVURLAsset(url: URL(fileURLWithPath: a[1]))); g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = .zero
for t in a[3...] { let i = try! g.copyCGImage(at: CMTime(seconds: Double(t)!, preferredTimescale: 600), actualTime: nil); let d = CGImageDestinationCreateWithURL(URL(fileURLWithPath: "\(a[2])-\(t).jpg") as CFURL, "public.jpeg" as CFString, 1, nil)!; CGImageDestinationAddImage(d, i, nil); CGImageDestinationFinalize(d) }
print("length", CMTimeGetSeconds(AVURLAsset(url: URL(fileURLWithPath: a[1])).duration))
