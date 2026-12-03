// Codeberg/Woodpecker 用的 macOS 流水线说明（配置见 .woodpecker.yml）
// 同一套脚本在 GitHub Actions / GitLab CI / 本地 Mac 上都能直接跑。
pipeline:
  test:
    image: swift:5.10
    commands:
      - swiftc -O tests/parser_main.swift -o /tmp/parser_test
      - /tmp/parser_test

// macOS 构建任务必须在带 Xcode 的 Mac 环境执行（Woodpecker 默认无 Mac runner），
// 在 Mac 上直接运行 ./build_mac.sh 即可出包：
//   NO_PY=1 ./build_mac.sh   # 精简包
//   ./build_mac.sh           # 完整包（内嵌 CPython 3.15）
