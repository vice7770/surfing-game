// join <cut.json> <out.mp4>: joins stretches of filmed rides into one film, 60 pictures a second, H.264. No text, no sound.
// `over`: this part comes in over the last so many seconds of the one before it (a dissolve; both run on).
// cut.json: {"size":[1920,1080],"bitrate":28000000,"parts":[{"file":"…mp4","from":0,"to":12.5,"over":0.5,"fadeOut":0.6}]}
import AVFoundation
import CoreImage

struct Part: Decodable { let file: String; let from: Double; let to: Double; let fadeIn: Double?; let fadeOut: Double?; let over: Double? }
struct Cut: Decodable { let size: [Int]; let bitrate: Int?; let parts: [Part] }
let cut = try JSONDecoder().decode(Cut.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
let out = URL(fileURLWithPath: CommandLine.arguments[2]); try? FileManager.default.removeItem(at: out)
let (w, h) = (cut.size[0], cut.size[1]), context = CIContext(options: [.workingColorSpace: NSNull()])
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4); writer.shouldOptimizeForNetworkUse = true
let color: [String: Any] = [AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2, AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2, AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h, AVVideoColorPropertiesKey: color,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: cut.bitrate ?? 28_000_000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoExpectedSourceFrameRateKey: 60, AVVideoMaxKeyFrameIntervalKey: 60]])
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: w, kCVPixelBufferHeightKey as String: h])
writer.add(input); writer.startWriting(); writer.startSession(atSourceTime: .zero)
func put(_ buffer: CVPixelBuffer) {
  while !input.isReadyForMoreMediaData { usleep(2000) }
  adaptor.append(buffer, withPresentationTime: CMTime(value: CMTimeValue(written), timescale: 60)); written += 1
}
var written = 0, held: [CVPixelBuffer] = []
for (n, part) in cut.parts.enumerated() {
  let keep = n + 1 < cut.parts.count ? Int((cut.parts[n + 1].over ?? 0) * 60) : 0, before = held; held = []; var here = 0
  let asset = AVURLAsset(url: URL(fileURLWithPath: part.file)), track = try await asset.loadTracks(withMediaType: .video)[0], reader = try AVAssetReader(asset: asset)
  let source = AVAssetReaderTrackOutput(track: track, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
  reader.timeRange = CMTimeRange(start: CMTime(seconds: part.from, preferredTimescale: 600), end: CMTime(seconds: part.to, preferredTimescale: 600)); reader.add(source); reader.startReading()
  while let sample = source.copyNextSampleBuffer() { autoreleasepool {
    guard let image = CMSampleBufferGetImageBuffer(sample) else { return }
    let t = CMSampleBufferGetPresentationTimeStamp(sample).seconds
    if t < part.from - 0.001 || t > part.to { return }
    let light = min(1, part.fadeIn.map { (t - part.from) / $0 } ?? 1, part.fadeOut.map { (part.to - t) / $0 } ?? 1)
    var buffer: CVPixelBuffer = image
    let wide = CVPixelBufferGetWidth(image)
    if light < 1 || wide != w || here < before.count || keep > 0 {
      var made: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &made)
      var picture = CIImage(cvPixelBuffer: image, options: [.colorSpace: NSNull()])
      if wide != w { picture = picture.transformed(by: CGAffineTransform(scaleX: Double(w) / Double(wide), y: Double(w) / Double(wide)), highQualityDownsample: true) }
      let l = max(0, light); picture = picture.applyingFilter("CIColorMatrix", parameters: ["inputRVector": CIVector(x: l, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 0, y: l, z: 0, w: 0), "inputBVector": CIVector(x: 0, y: 0, z: l, w: 0)])
      if here < before.count { picture = CIImage(cvPixelBuffer: before[here], options: [.colorSpace: NSNull()]).applyingFilter("CIDissolveTransition", parameters: ["inputTargetImage": picture, "inputTime": Double(here + 1) / Double(before.count + 1)]) }
      context.render(picture, to: made!, bounds: CGRect(x: 0, y: 0, width: w, height: h), colorSpace: nil); buffer = made!
    }
    here += 1; held.append(buffer)
    if held.count > keep { put(held.removeFirst()) }
  } }
}
input.markAsFinished(); await writer.finishWriting()
print("\(written) pictures, \(Double(written) / 60) s, \(writer.status == .completed ? "whole" : "FAILED \(String(describing: writer.error))")")
