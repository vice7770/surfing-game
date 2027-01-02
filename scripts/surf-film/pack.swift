// Packs the pictures menu.mjs has drawn into one film file, with the encoders every Mac has (AVAssetWriter, in several passes where the encoder can). Nothing is downloaded.
//   swiftc -O scripts/surf-film/pack.swift -o dist/scripts/pack-film
//   dist/scripts/pack-film <pictures folder> <out.mp4> codec=hevc|hevc10|h264 size=3840x2160 megabits=10 count=360 [fade=12] [start=0] [fps=30] [key=<pictures between whole ones>] [encoder=<id>]
// `fade`: so many pictures of the ride's end are blended into its beginning (0: none). `start`: the file begins that many pictures into the loop and runs round to just before them.
//   dist/scripts/pack-film <film.mp4> <out.png>: the film's first picture, for its sharp still (still.py).
// The colours are written as sRGB (primaries and matrix of BT.709), so a browser shows a film's first picture exactly as it shows the still of it.
import Accelerate
import AVFoundation
import ImageIO
import VideoToolbox

func fail(_ why: String) -> Never { FileHandle.standardError.write((why + "\n").data(using: .utf8)!); exit(1) }
/// The film's first picture, in the film's own colours.
func firstPicture(_ film: String, _ png: String) {
  let gate = DispatchSemaphore(value: 0)
  Task {
    let asset = AVURLAsset(url: URL(fileURLWithPath: film))
    guard let track = try? await asset.loadTracks(withMediaType: .video).first, let reader = try? AVAssetReader(asset: asset) else { fail("no film \(film)") }
    let out = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
    reader.add(out)
    guard reader.startReading(), let first = out.copyNextSampleBuffer().flatMap(CMSampleBufferGetImageBuffer) else { fail("no picture in \(film)") }
    CVPixelBufferLockBaseAddress(first, .readOnly)
    let drawn = CGContext(data: CVPixelBufferGetBaseAddress(first), width: CVPixelBufferGetWidth(first), height: CVPixelBufferGetHeight(first), bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(first),
      space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!.makeImage()!
    let to = CGImageDestinationCreateWithURL(URL(fileURLWithPath: png) as CFURL, "public.png" as CFString, 1, nil)!
    CGImageDestinationAddImage(to, drawn, nil)
    guard CGImageDestinationFinalize(to) else { fail("no \(png)") }
    gate.signal()
  }
  gate.wait()
}

let args = CommandLine.arguments
if args.count == 3 && args[2].hasSuffix(".png") { firstPicture(args[1], args[2]); exit(0) }
guard args.count > 3 else { fail("pack-film <pictures> <out.mp4> codec= size= megabits= count=") }
let said = Dictionary(uniqueKeysWithValues: args[3...].map { word -> (String, String) in let p = word.split(separator: "=", maxSplits: 1).map(String.init); return (p[0], p.count > 1 ? p[1] : "") })
func number(_ key: String, _ or: Double) -> Double { said[key].flatMap(Double.init) ?? or }
let size = (said["size"] ?? "3840x2160").split(separator: "x").map { Int($0)! }, W = size[0], H = size[1]
let fade = Int(number("fade", 12)), start = Int(number("start", 0)), fps = Int32(number("fps", 30)), codec = said["codec"] ?? "hevc"
let folder = URL(fileURLWithPath: args[1]), out = URL(fileURLWithPath: args[2])
let files = try! FileManager.default.contentsOfDirectory(atPath: folder.path).filter { $0.hasSuffix(".jpg") }.sorted().map { folder.appendingPathComponent($0) }
let count = Int(number("count", Double(files.count - fade)))
guard files.count >= count + fade else { fail("\(files.count) of \(count + fade) pictures") }
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!, layout = CGImageAlphaInfo.noneSkipFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue

/// One picture at the film's size, made smaller with a Lanczos filter.
func picture(_ i: Int) -> [UInt8] {
  guard let source = CGImageSourceCreateWithURL(files[i] as CFURL, nil), let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else { fail("no picture \(files[i].lastPathComponent)") }
  let w = image.width, h = image.height
  var whole = [UInt8](repeating: 0, count: w * h * 4)
  CGContext(data: &whole, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: sRGB, bitmapInfo: layout)!.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
  if w == W && h == H { return whole }
  var small = [UInt8](repeating: 0, count: W * H * 4)
  whole.withUnsafeMutableBytes { a in small.withUnsafeMutableBytes { b in
    var from = vImage_Buffer(data: a.baseAddress!, height: UInt(h), width: UInt(w), rowBytes: w * 4), to = vImage_Buffer(data: b.baseAddress!, height: UInt(H), width: UInt(W), rowBytes: W * 4)
    vImageScale_ARGB8888(&from, &to, nil, vImage_Flags(kvImageHighQualityResampling | kvImageDoNotTile))
  } }
  return small
}

/// The i-th picture of the film, with the ride's end blended into its beginning.
func frame(_ i: Int) -> [UInt8] {
  let j = (i + start) % count, k = j - (count - fade)
  var now = picture(fade + j)
  if k >= 0 {
    let next = picture(k), share = Int((Double(k + 1) / Double(fade) * 256).rounded())
    now.withUnsafeMutableBufferPointer { a in next.withUnsafeBufferPointer { b in for n in 0 ..< a.count { a[n] = UInt8((Int(a[n]) * (256 - share) + Int(b[n]) * share + 128) >> 8) } } }
  }
  return now
}

try? FileManager.default.removeItem(at: out)
let writer = try! AVAssetWriter(outputURL: out, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
var compression: [String: Any] = [
  AVVideoAverageBitRateKey: Int(number("megabits", 10) * 1e6), AVVideoMaxKeyFrameIntervalKey: Int(number("key", 120)), AVVideoAllowFrameReorderingKey: true, AVVideoExpectedSourceFrameRateKey: fps,
  AVVideoProfileLevelKey: codec == "h264" ? AVVideoProfileLevelH264HighAutoLevel : (codec == "hevc10" ? kVTProfileLevel_HEVC_Main10_AutoLevel : kVTProfileLevel_HEVC_Main_AutoLevel) as String,
]
if codec == "h264" { compression[AVVideoH264EntropyModeKey] = AVVideoH264EntropyModeCABAC }
var settings: [String: Any] = [
  AVVideoCodecKey: codec == "h264" ? AVVideoCodecType.h264 : AVVideoCodecType.hevc, AVVideoWidthKey: W, AVVideoHeightKey: H, AVVideoCompressionPropertiesKey: compression,
  AVVideoColorPropertiesKey: [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: kCVImageBufferTransferFunction_sRGB as String, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2],
]
if let encoder = said["encoder"] { settings[AVVideoEncoderSpecificationKey] = [kVTVideoEncoderSpecification_EncoderID as String: encoder] }
let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
input.expectsMediaDataInRealTime = false
input.performsMultiPassEncodingIfSupported = said["passes"] != "1"
input.mediaTimeScale = fps
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H, kCVPixelBufferIOSurfacePropertiesKey as String: [:] as [String: Any]])
writer.add(input)
guard writer.startWriting() else { fail("\(writer.error!)") }
writer.startSession(atSourceTime: .zero)
func add(_ i: Int) {
  var buffer: CVPixelBuffer?
  CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &buffer)
  let to = buffer!, made = frame(i)
  CVPixelBufferLockBaseAddress(to, [])
  let row = CVPixelBufferGetBytesPerRow(to), base = CVPixelBufferGetBaseAddress(to)!
  made.withUnsafeBytes { from in for y in 0 ..< H { memcpy(base + y * row, from.baseAddress! + y * W * 4, W * 4) } }
  CVPixelBufferUnlockBaseAddress(to, [])
  for (key, value) in [(kCVImageBufferColorPrimariesKey, kCVImageBufferColorPrimaries_ITU_R_709_2), (kCVImageBufferTransferFunctionKey, kCVImageBufferTransferFunction_sRGB), (kCVImageBufferYCbCrMatrixKey, kCVImageBufferYCbCrMatrix_ITU_R_709_2)] { CVBufferSetAttachment(to, key, value, .shouldPropagate) }
  if !adaptor.append(to, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: fps)) { fail("picture \(i): \(String(describing: writer.error))") }
}
let queue = DispatchQueue(label: "pack"), done = DispatchSemaphore(value: 0)
var passes = 0
input.respondToEachPassDescription(on: queue) {
  guard let pass = input.currentPassDescription else { input.markAsFinished(); done.signal(); return }
  passes += 1
  var wanted: [Int] = []
  for range in pass.sourceTimeRanges { let r = range.timeRangeValue; for i in 0 ..< count { let t = CMTime(value: CMTimeValue(i), timescale: fps); if r.containsTime(t) { wanted.append(i) } } }
  var at = 0
  input.requestMediaDataWhenReady(on: queue) {
    while input.isReadyForMoreMediaData {
      if at == wanted.count { at += 1; input.markCurrentPassAsFinished(); return }
      if at > wanted.count { return }
      autoreleasepool { add(wanted[at]) }
      at += 1
    }
  }
}
done.wait()
let written = DispatchSemaphore(value: 0)
writer.finishWriting { written.signal() }
written.wait()
guard writer.status == .completed else { fail("\(String(describing: writer.error))") }
// The passes leave their own files beside the film.
let beside = out.deletingLastPathComponent()
for name in try! FileManager.default.contentsOfDirectory(atPath: beside.path) where name.hasPrefix(out.lastPathComponent + ".sb-") { try? FileManager.default.removeItem(at: beside.appendingPathComponent(name)) }
let bytes = try! FileManager.default.attributesOfItem(atPath: out.path)[.size] as! Int
print("\(out.lastPathComponent) \(codec) \(W)x\(H) \(count) pictures, \(passes) pass(es), \(bytes) bytes, \(String(format: "%.2f", Double(bytes) * 8 * Double(fps) / Double(count) / 1e6)) Mbit/s")
