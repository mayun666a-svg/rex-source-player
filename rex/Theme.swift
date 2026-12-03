// Theme.swift — Rex 风格：白底、黑字、圆角海报、胶囊按钮
import UIKit

enum Palette {
    static let bg = UIColor(red: 0.99, green: 0.99, blue: 1.00, alpha: 1)
    static let card = UIColor(red: 0.96, green: 0.96, blue: 0.97, alpha: 1)
    static let text = UIColor(red: 0.05, green: 0.05, blue: 0.07, alpha: 1)
    static let sub = UIColor(red: 0.45, green: 0.45, blue: 0.50, alpha: 1)
    static let accent = UIColor(red: 0.09, green: 0.09, blue: 0.11, alpha: 1)
    static let sep = UIColor(red: 0.90, green: 0.90, blue: 0.92, alpha: 1)
    static let tint = UIColor(red: 0.42, green: 0.20, blue: 0.95, alpha: 1)
}

enum F {
    static func heavy(_ s: CGFloat) -> UIFont { .systemFont(ofSize: s, weight: .heavy) }
    static func bold(_ s: CGFloat) -> UIFont { .systemFont(ofSize: s, weight: .bold) }
    static func semi(_ s: CGFloat) -> UIFont { .systemFont(ofSize: s, weight: .semibold) }
    static func reg(_ s: CGFloat) -> UIFont { .systemFont(ofSize: s, weight: .regular) }
    static func mono(_ s: CGFloat) -> UIFont { .monospacedSystemFont(ofSize: s, weight: .regular) }
}

// MARK: - 图片加载

final class ImageCache {
    static let shared = ImageCache()
    private let mem = NSCache<NSString, UIImage>()
    private let lock = NSLock()
    private var tasks: [String: URLSessionDataTask] = [:]

    init() { mem.countLimit = 400 }

    func cached(_ url: String) -> UIImage? { mem.object(forKey: url as NSString) }

    func load(_ url: String, completion: @escaping (UIImage?) -> Void) {
        if url.isEmpty { completion(nil); return }
        if let c = mem.object(forKey: url as NSString) { completion(c); return }
        lock.lock()
        if let t = tasks[url] {
            lock.unlock()
            t.cancel()
        }
        guard let u = URL(string: url) else { lock.unlock(); completion(nil); return }
        var req = URLRequest(url: u)
        req.timeoutInterval = 25
        req.setValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
        let t = URLSession.shared.dataTask(with: req) { [weak self] d, _, _ in
            guard let self else { return }
            var img: UIImage?
            if let d = d, let i = UIImage(data: d) { img = i; self.mem.setObject(i, forKey: url as NSString) }
            DispatchQueue.main.async { self.lock.lock(); self.tasks.removeValue(forKey: url); self.lock.unlock(); completion(img) }
        }
        tasks[url] = t
        lock.unlock()
        t.resume()
    }
}

final class RemoteImageView: UIImageView {
    private var current = ""
    override init(frame: CGRect) {
        super.init(frame: frame)
        contentMode = .scaleAspectFill
        clipsToBounds = true
        backgroundColor = Palette.card
    }
    required init?(coder: NSCoder) { fatalError() }
    convenience init() { self.init(frame: .zero) }

    func setURL(_ url: String) {
        guard url != current else { return }
        current = url
        image = nil
        tag += 1
        let t = tag
        ImageCache.shared.load(url) { [weak self] img in
            guard let self, self.tag == t else { return }
            self.image = img
        }
    }
}

// MARK: - 组件

final class PosterCell: UICollectionViewCell {
    static let id = "PosterCell"
    let img = RemoteImageView()
    let title = UILabel()
    let sub = UILabel()
    let badge = UILabel()

    override init(frame: CGRect) {
        super.init(frame: frame)
        img.layer.cornerRadius = 10
        img.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(img)

        title.font = F.semi(13)
        title.textColor = Palette.text
        title.numberOfLines = 2
        title.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(title)

        sub.font = F.reg(11)
        sub.textColor = Palette.sub
        sub.numberOfLines = 1
        sub.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(sub)

        badge.font = F.semi(9)
        badge.textColor = .white
        badge.backgroundColor = UIColor(white: 0, alpha: 0.55)
        badge.textAlignment = .center
        badge.layer.cornerRadius = 4
        badge.clipsToBounds = true
        badge.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(badge)

        NSLayoutConstraint.activate([
            img.topAnchor.constraint(equalTo: contentView.topAnchor),
            img.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            img.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            img.heightAnchor.constraint(equalTo: img.widthAnchor, multiplier: 1.45),
            title.topAnchor.constraint(equalTo: img.bottomAnchor, constant: 6),
            title.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            title.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            sub.topAnchor.constraint(equalTo: title.bottomAnchor, constant: 1),
            sub.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            sub.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            badge.topAnchor.constraint(equalTo: img.bottomAnchor, constant: -18),
            badge.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -6),
            badge.heightAnchor.constraint(equalToConstant: 14),
            badge.widthAnchor.constraint(greaterThanOrEqualToConstant: 26),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }

    func configure(_ item: MediaItem) {
        img.setURL(item.cover)
        title.text = item.title
        let s = item.subtitle.trimmingCharacters(in: .whitespacesAndNewlines)
        sub.text = s.isEmpty ? " " : s
        if item.raw["episodeNumber"] != nil {
            badge.text = " \(item.raw["episodeNumber"]!) "
            badge.isHidden = false
        } else { badge.isHidden = true }
    }
}

final class SectionHeader: UICollectionReusableView {
    let label = UILabel()
    let chevron = UIImageView(image: UIImage(systemName: "chevron.right"))
    override init(frame: CGRect) {
        super.init(frame: frame)
        label.text = text
        label.font = F.bold(19)
        label.textColor = Palette.text
        label.translatesAutoresizingMaskIntoConstraints = false
        chevron.tintColor = Palette.sub
        chevron.translatesAutoresizingMaskIntoConstraints = false
        chevron.contentMode = .scaleAspectFit
        addSubview(label); addSubview(chevron)
        NSLayoutConstraint.activate([
            label.leadingAnchor.constraint(equalTo: leadingAnchor, constant: 16),
            label.centerYAnchor.constraint(equalTo: centerYAnchor),
            chevron.leadingAnchor.constraint(equalTo: label.trailingAnchor, constant: 4),
            chevron.centerYAnchor.constraint(equalTo: centerYAnchor),
            chevron.widthAnchor.constraint(equalToConstant: 12),
            chevron.heightAnchor.constraint(equalToConstant: 14),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }
}

func makeSpinner() -> UIActivityIndicatorView {
    let a = UIActivityIndicatorView(style: .medium)
    a.color = Palette.sub
    a.hidesWhenStopped = true
    return a
}

func alert(_ vc: UIViewController, _ title: String, _ msg: String) {
    let a = UIAlertController(title: title, message: msg, preferredStyle: .alert)
    a.addAction(UIAlertAction(title: "好", style: .default))
    vc.present(a, animated: true)
}

func emptyLabel(_ text: String) -> UILabel {
    let l = UILabel()
    l.text = text
    l.font = F.reg(14)
    l.textColor = Palette.sub
    l.textAlignment = .center
    l.numberOfLines = 0
    return l
}

// 让 UICollectionView 在空数据时展示提示
final class EmptyView: UIView {
    let label = UILabel()
    let retry = UIButton(type: .system)
    var onRetry: (() -> Void)?
    init(_ text: String) {
        super.init(frame: .zero)
        label.text = text
        label.font = F.reg(14)
        label.textColor = Palette.sub
        label.textAlignment = .center
        label.numberOfLines = 0
        label.translatesAutoresizingMaskIntoConstraints = false
        retry.setTitle("重试", for: .normal)
        retry.titleLabel?.font = F.semi(14)
        retry.setTitleColor(Palette.tint, for: .normal)
        retry.addTarget(self, action: #selector(tap), for: .touchUpInside)
        retry.translatesAutoresizingMaskIntoConstraints = false
        addSubview(label); addSubview(retry)
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: centerXAnchor),
            label.centerYAnchor.constraint(equalTo: centerYAnchor, constant: -20),
            label.leadingAnchor.constraint(greaterThanOrEqualTo: leadingAnchor, constant: 32),
            label.trailingAnchor.constraint(lessThanOrEqualTo: trailingAnchor, constant: -32),
            retry.topAnchor.constraint(equalTo: label.bottomAnchor, constant: 12),
            retry.centerXAnchor.constraint(equalTo: centerXAnchor),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }
    @objc private func tap() { onRetry?() }
}

extension UIColor {
    static func gradient(_ a: UIColor, _ b: UIColor, bounds: CGRect) -> UIColor {
        let r = UIGraphicsImageRenderer(bounds: bounds).image { ctx in
            let colors = [a.cgColor, b.cgColor] as CFArray
            if let g = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: colors, locations: [0, 1]) {
                ctx.cgContext.drawLinearGradient(g, start: .zero, end: CGPoint(x: bounds.width, y: bounds.height), options: [])
            }
        }
        return UIColor(patternImage: r)
    }
}

func hueColor(_ seed: String) -> UIColor {
    var h: UInt32 = 5381
    for u in seed.unicodeScalars { h = (h &* 33) &+ u.value }
    let hue = CGFloat(h % 360) / 360.0
    return UIColor(hue: hue, saturation: 0.55, brightness: 0.62, alpha: 1)
}
