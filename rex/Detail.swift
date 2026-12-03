// Detail.swift — 详情页：大图 + 标题 + 播放 + 选集
import UIKit

final class DetailViewController: UIViewController {
    let source: Source
    let link: String
    let fallbackTitle: String
    let fallbackCover: String

    private let scroll = UIScrollView()
    private let content = UIStackView()
    private let hero = RemoteImageView()
    private let gradient = UIImageView()
    private let titleLabel = UILabel()
    private let metaLabel = UILabel()
    private let descLabel = UILabel()
    private let playButton = UIButton(type: .system)
    private let epTitle = UILabel()
    private let epStack = UIStackView()
    private let spinner = makeSpinner()
    private var detail: DetailData?
    private var session: ModuleSession?
    private var firstEpisode: Episode?

    init(source: Source, link: String, fallbackTitle: String, fallbackCover: String) {
        self.source = source
        self.link = link
        self.fallbackTitle = fallbackTitle
        self.fallbackCover = fallbackCover
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError() }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        title = fallbackTitle
        navigationItem.largeTitleDisplayMode = .never

        scroll.translatesAutoresizingMaskIntoConstraints = false
        scroll.alwaysBounceVertical = true
        view.addSubview(scroll)

        content.axis = .vertical
        content.spacing = 0
        content.translatesAutoresizingMaskIntoConstraints = false
        scroll.addSubview(content)

        hero.contentMode = .scaleAspectFill
        hero.clipsToBounds = true
        hero.setURL(fallbackCover)
        hero.translatesAutoresizingMaskIntoConstraints = false
        let heroBox = UIView()
        heroBox.translatesAutoresizingMaskIntoConstraints = false
        heroBox.addSubview(hero)
        gradient.image = UIImage(systemName: "")
        gradient.translatesAutoresizingMaskIntoConstraints = false
        heroBox.addSubview(gradient)

        let overlay = CAGradientLayer()
        overlay.colors = [UIColor.clear.cgColor, Palette.bg.withAlphaComponent(0.75).cgColor, Palette.bg.cgColor]
        overlay.locations = [0.45, 0.82, 1.0]
        gradient.layer.addSublayer(overlay)
        gradient.tag = 99

        NSLayoutConstraint.activate([
            hero.topAnchor.constraint(equalTo: heroBox.topAnchor),
            hero.leadingAnchor.constraint(equalTo: heroBox.leadingAnchor),
            hero.trailingAnchor.constraint(equalTo: heroBox.trailingAnchor),
            hero.bottomAnchor.constraint(equalTo: heroBox.bottomAnchor),
            gradient.topAnchor.constraint(equalTo: heroBox.topAnchor),
            gradient.leadingAnchor.constraint(equalTo: heroBox.leadingAnchor),
            gradient.trailingAnchor.constraint(equalTo: heroBox.trailingAnchor),
            gradient.bottomAnchor.constraint(equalTo: heroBox.bottomAnchor),
            heroBox.heightAnchor.constraint(equalTo: view.widthAnchor, multiplier: 1.15),
        ])

        titleLabel.font = F.heavy(28)
        titleLabel.textColor = Palette.text
        titleLabel.numberOfLines = 0
        titleLabel.text = fallbackTitle

        metaLabel.font = F.reg(12)
        metaLabel.textColor = Palette.sub
        metaLabel.text = source.title

        descLabel.font = F.reg(14)
        descLabel.textColor = Palette.sub
        descLabel.numberOfLines = 0
        descLabel.text = "加载中…"

        playButton.setTitle("▶  播放", for: .normal)
        playButton.titleLabel?.font = F.bold(16)
        playButton.setTitleColor(.white, for: .normal)
        playButton.backgroundColor = Palette.accent
        playButton.layer.cornerRadius = 24
        playButton.addTarget(self, action: #selector(playTapped), for: .touchUpInside)
        playButton.translatesAutoresizingMaskIntoConstraints = false
        playButton.heightAnchor.constraint(equalToConstant: 48).isActive = true
        playButton.isEnabled = false

        epTitle.font = F.bold(18)
        epTitle.textColor = Palette.text
        epTitle.text = "选集"
        epTitle.isHidden = true

        epStack.axis = .vertical
        epStack.spacing = 10

        let pad = UIView()
        pad.translatesAutoresizingMaskIntoConstraints = false

        content.addArrangedSubview(heroBox)
        content.setCustomSpacing(-70, after: heroBox)
        content.addArrangedSubview(titleLabel)
        content.setCustomSpacing(6, after: titleLabel)
        content.addArrangedSubview(metaLabel)
        content.setCustomSpacing(16, after: metaLabel)
        content.addArrangedSubview(playButton)
        content.setCustomSpacing(20, after: playButton)
        content.addArrangedSubview(descLabel)
        content.setCustomSpacing(24, after: descLabel)
        content.addArrangedSubview(epTitle)
        content.setCustomSpacing(12, after: epTitle)
        content.addArrangedSubview(epStack)
        content.addArrangedSubview(pad)

        content.isLayoutMarginsRelativeArrangement = true
        content.layoutMargins = UIEdgeInsets(top: 0, left: 20, bottom: 40, right: 20)
        pad.heightAnchor.constraint(equalToConstant: 1).isActive = true

        NSLayoutConstraint.activate([
            scroll.topAnchor.constraint(equalTo: view.topAnchor),
            scroll.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            scroll.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            scroll.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            content.topAnchor.constraint(equalTo: scroll.topAnchor),
            content.leadingAnchor.constraint(equalTo: scroll.leadingAnchor),
            content.trailingAnchor.constraint(equalTo: scroll.trailingAnchor),
            content.bottomAnchor.constraint(equalTo: scroll.bottomAnchor),
            content.widthAnchor.constraint(equalTo: scroll.widthAnchor),
        ])

        spinner.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(spinner)
        NSLayoutConstraint.activate([
            spinner.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            spinner.centerYAnchor.constraint(equalTo: view.centerYAnchor),
        ])

        Task { await load() }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        if let g = gradient.layer.sublayers?.first as? CAGradientLayer {
            g.frame = gradient.bounds
        }
    }

    private func load() async {
        spinner.startAnimating()
        do {
            let s = try SessionPool.shared.session(source)
            session = s
            let d = try await s.detail(link: link)
            detail = d
            spinner.stopAnimating()
            if !d.title.isEmpty { titleLabel.text = d.title; title = d.title }
            if !d.cover.isEmpty { hero.setURL(d.cover) }
            descLabel.text = d.desc.isEmpty ? "暂无简介" : d.desc
            metaLabel.text = "\(source.title)  ·  \(d.episodes.count) 集"
            buildEpisodes(d.episodes)
        } catch {
            spinner.stopAnimating()
            descLabel.text = "加载失败：" + error.localizedDescription
        }
    }

    private func buildEpisodes(_ eps: [Episode]) {
        guard !eps.isEmpty else {
            playButton.setTitle("▶  直接播放", for: .normal)
            playButton.isEnabled = true
            return
        }
        firstEpisode = eps.first
        epTitle.isHidden = false
        epStack.arrangedSubviews.forEach { $0.removeFromSuperview() }
        playButton.setTitle("▶  播放  \(eps[0].title)", for: .normal)
        playButton.isEnabled = true
        title = detail?.title.isEmpty == false ? detail?.title : fallbackTitle

        var row: UIStackView?
        for (i, e) in eps.enumerated() {
            if i % 4 == 0 {
                let r = UIStackView()
                r.axis = .horizontal
                r.spacing = 8
                r.distribution = .fillEqually
                epStack.addArrangedSubview(r)
                row = r
            }
            let b = UIButton(type: .system)
            b.setTitle(e.number > 0 ? "\(e.number)" : e.title, for: .normal)
            b.titleLabel?.font = F.semi(14)
            b.setTitleColor(Palette.text, for: .normal)
            b.backgroundColor = Palette.card
            b.layer.cornerRadius = 10
            b.tag = i
            b.heightAnchor.constraint(equalToConstant: 44).isActive = true
            b.addTarget(self, action: #selector(epTapped(_:)), for: .touchUpInside)
            row?.addArrangedSubview(b)
        }
        // 补齐最后一行
        if let r = epStack.arrangedSubviews.last as? UIStackView {
            while r.arrangedSubviews.count < 4 && r.arrangedSubviews.count > 0 {
                let f = UIView()
                f.backgroundColor = .clear
                r.addArrangedSubview(f)
            }
        }
    }

    @objc private func playTapped() {
        guard let e = firstEpisode else {
            resolveAndPlay(link: link, title: fallbackTitle, headers: [:], direct: "")
            return
        }
        resolveAndPlay(link: e.link, title: e.title, headers: e.headers, direct: e.videoURL)
    }

    @objc private func epTapped(_ sender: UIButton) {
        guard let d = detail, d.episodes.indices.contains(sender.tag) else { return }
        let e = d.episodes[sender.tag]
        resolveAndPlay(link: e.link, title: e.title, headers: e.headers, direct: e.videoURL)
    }

    private func resolveAndPlay(link: String, title: String, headers: [String: String], direct: String) {
        if direct.hasPrefix("http") {
            startPlay(url: direct, headers: headers, title: title)
            return
        }
        guard let s = session else { return }
        spinner.startAnimating()
        Task {
            do {
                let list = try await s.play(link: link)
                spinner.stopAnimating()
                guard let first = list.first else {
                    alert(self, "没有取到播放地址", "这个条目可能是网盘分享或需要登录，暂不支持。")
                    return
                }
                startPlay(url: first.url, headers: first.headers, title: title)
            } catch {
                spinner.stopAnimating()
                alert(self, "解析失败", error.localizedDescription)
            }
        }
    }

    private func startPlay(url: String, headers: [String: String], title: String) {
        History.shared.add(HistoryEntry(sourceID: source.id, sourceTitle: source.title,
                                        title: (detail?.title.isEmpty == false ? detail?.title : fallbackTitle) ?? fallbackTitle,
                                        link: link, cover: detail?.cover ?? fallbackCover, time: Date().timeIntervalSince1970))
        PlayerViewController.present(url: url, headers: headers, title: title, from: self)
    }
}
