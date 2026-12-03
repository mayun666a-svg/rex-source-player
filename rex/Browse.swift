// Browse.swift — 某个源的浏览页：分类胶囊 + 海报网格 + 翻页
import UIKit

final class BrowseViewController: UIViewController, UICollectionViewDataSource, UICollectionViewDelegateFlowLayout, UIScrollViewDelegate {
    let source: Source
    private var provider: Provider?
    private var modules: [Section] = []
    private var selected = 0
    private var items: [MediaItem] = []
    private var page = 1
    private var loading = false
    private var noMore = false
    private var collection: UICollectionView!
    private let chips = UIScrollView()
    private let chipStack = UIStackView()
    private let spinner = makeSpinner()
    private let empty = EmptyView("这里还没有内容")
    private var errorText: String?

    init(source: Source) {
        self.source = source
        super.init(nibName: nil, bundle: nil)
    }
    required init?(coder: NSCoder) { fatalError() }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        title = source.title

        chips.showsHorizontalScrollIndicator = false
        chips.translatesAutoresizingMaskIntoConstraints = false
        chipStack.axis = .horizontal
        chipStack.spacing = 8
        chipStack.translatesAutoresizingMaskIntoConstraints = false
        chips.addSubview(chipStack)
        view.addSubview(chips)

        let layout = UICollectionViewFlowLayout()
        layout.minimumInteritemSpacing = 10
        layout.minimumLineSpacing = 18
        layout.sectionInset = UIEdgeInsets(top: 14, left: 16, bottom: 30, right: 16)
        collection = UICollectionView(frame: .zero, collectionViewLayout: layout)
        collection.backgroundColor = Palette.bg
        collection.dataSource = self
        collection.delegate = self
        collection.alwaysBounceVertical = true
        collection.register(PosterCell.self, forCellWithReuseIdentifier: PosterCell.id)
        collection.refreshControl = UIRefreshControl()
        collection.refreshControl?.addTarget(self, action: #selector(refresh), for: .valueChanged)
        collection.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(collection)

        spinner.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(spinner)
        empty.isHidden = true
        empty.translatesAutoresizingMaskIntoConstraints = false
        empty.onRetry = { [weak self] in self?.refresh() }
        view.addSubview(empty)

        NSLayoutConstraint.activate([
            chips.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            chips.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            chips.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            chips.heightAnchor.constraint(equalToConstant: 42),
            chipStack.leadingAnchor.constraint(equalTo: chips.leadingAnchor, constant: 16),
            chipStack.trailingAnchor.constraint(equalTo: chips.trailingAnchor, constant: -16),
            chipStack.centerYAnchor.constraint(equalTo: chips.centerYAnchor),
            chipStack.heightAnchor.constraint(equalToConstant: 32),
            collection.topAnchor.constraint(equalTo: chips.bottomAnchor),
            collection.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            collection.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            collection.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            spinner.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            spinner.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            empty.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            empty.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            empty.widthAnchor.constraint(equalTo: view.widthAnchor),
        ])

        navigationItem.rightBarButtonItem = UIBarButtonItem(image: UIImage(systemName: "arrow.clockwise"), style: .plain, target: self, action: #selector(refresh))
        navigationItem.rightBarButtonItem?.tintColor = Palette.text

        Task { await setup() }
    }

    private func setup() async {
        spinner.startAnimating()
        do {
            let p = try SessionPool.shared.provider(source)
            provider = p
            await p.prepare()
            modules = p.sections
            buildChips()
            await load(reset: true)
        } catch {
            spinner.stopAnimating()
            showError(error.localizedDescription)
        }
    }

    private func buildChips() {
        chipStack.arrangedSubviews.forEach { $0.removeFromSuperview() }
        for (i, m) in modules.enumerated() {
            let b = UIButton(type: .system)
            b.setTitle(m.title.isEmpty ? "列表" : m.title, for: .normal)
            b.titleLabel?.font = F.semi(13)
            b.contentEdgeInsets = UIEdgeInsets(top: 0, left: 14, bottom: 0, right: 14)
            b.layer.cornerRadius = 16
            b.tag = i
            b.addTarget(self, action: #selector(chipTapped(_:)), for: .touchUpInside)
            b.translatesAutoresizingMaskIntoConstraints = false
            b.heightAnchor.constraint(equalToConstant: 32).isActive = true
            chipStack.addArrangedSubview(b)
        }
        styleChips()
    }

    private func styleChips() {
        for (i, v) in chipStack.arrangedSubviews.enumerated() {
            guard let b = v as? UIButton else { continue }
            let on = i == selected
            b.backgroundColor = on ? Palette.accent : Palette.card
            b.setTitleColor(on ? .white : Palette.text, for: .normal)
        }
    }

    @objc private func chipTapped(_ sender: UIButton) {
        guard sender.tag != selected else { return }
        selected = sender.tag
        styleChips()
        Task { await load(reset: true) }
    }

    @objc private func refresh() {
        Task { await load(reset: true) }
    }

    private func load(reset: Bool) async {
        guard let provider, modules.indices.contains(selected) else {
            spinner.stopAnimating(); return
        }
        if loading { return }
        loading = true
        if reset { page = 1; noMore = false; errorText = nil; empty.isHidden = true }
        if items.isEmpty { spinner.startAnimating() }
        do {
            let mod = modules[selected]
            let p = page
            let rows = try await provider.list(section: mod, page: p)
            if reset { items = rows } else { items += rows }
            if rows.isEmpty || rows.count < 6 { noMore = true }
            page += 1
            collection.reloadData()
            empty.isHidden = !items.isEmpty
            if items.isEmpty { empty.label.text = "这个分类暂时没有内容" }
        } catch {
            showError(error.localizedDescription)
        }
        spinner.stopAnimating()
        collection.refreshControl?.endRefreshing()
        loading = false
    }

    private func showError(_ msg: String) {
        errorText = msg
        empty.isHidden = false
        empty.label.text = msg
        self.collection.reloadData()
    }

    // MARK: - collection
    func collectionView(_ collectionView: UICollectionView, numberOfItemsInSection section: Int) -> Int { items.count }

    func collectionView(_ collectionView: UICollectionView, cellForItemAt indexPath: IndexPath) -> UICollectionViewCell {
        let c = collectionView.dequeueReusableCell(withReuseIdentifier: PosterCell.id, for: indexPath) as! PosterCell
        c.configure(items[indexPath.item])
        return c
    }

    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, sizeForItemAt indexPath: IndexPath) -> CGSize {
        let w = (collectionView.bounds.width - 32 - 20) / 3
        return CGSize(width: w, height: w * 1.45 + 40)
    }

    func collectionView(_ collectionView: UICollectionView, didSelectItemAt indexPath: IndexPath) {
        collectionView.deselectItem(at: indexPath, animated: true)
        let item = items[indexPath.item]
        let vc = DetailViewController(source: source, link: item.link, fallbackTitle: item.title, fallbackCover: item.cover)
        navigationController?.pushViewController(vc, animated: true)
    }

    func scrollViewDidScroll(_ scrollView: UIScrollView) {
        guard scrollView == collection, !loading, !noMore, !items.isEmpty else { return }
        if scrollView.contentOffset.y > scrollView.contentSize.height - scrollView.bounds.height - 400 {
            Task { await load(reset: false) }
        }
    }
}
