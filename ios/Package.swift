// swift-tools-version: 6.0
import PackageDescription
let package = Package(
    name: "RiverRush",
    platforms: [.iOS(.v17)],
    products: [.library(name: "RiverRush", type: .dynamic, targets: ["RiverRush"])],
    targets: [.target(name: "RiverRush", resources: [.process("Resources")])],
    swiftLanguageModes: [.v5]
)
