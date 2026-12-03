// Search.swift — 全源搜索
import UIKit

final class SearchViewController: UIViewController, UICollectionViewDataSource, UICollectionViewDelegateFlowLayout, UISearchBarDelegate {
    private let bar = UISearchBar()
    private var collection: UICollectionView!
    private let spinner = makeSpinner()
    private let hint = emptyLabel("输入片名，同时在全部源里搜")
    private var results: [(Source, MediaItem)] = []
    private var running = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        title = "搜索"

        bar.placeholder = "搜索片名 / 演员 / 番号"
        bar.searchBarStyle = .minimal
        bar.backgroundImage = UIImage()
        bar.delegate = self
        bar.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bar)

        let layout = UICollectionViewFlowLayout()
        layout.minimumInteritemSpacing = 10
        layout.minimumLineSpacing = 18
        layout.sectionInset = UIEdgeInsets(top: 12, left: 16, bottom: 30, right: 16)
        collection = UICollectionView(frame: .zero, collectionViewLayout: layout)
        collection.backgroundColor = Palette.bg
        collection.dataSource = self
        collection.delegate = self
        collection.keyboardDismissMode = .onDrag
        collection.register(PosterCell.self, forCellWithReuseIdentifier: PosterCell.id)
        collection.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(collection)

        hint.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(hint)
        spinner.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(spinner)

        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            bar.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 8),
            bar.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -8),
            collection.topAnchor.constraint(equalTo: bar.bottomAnchor),
            collection.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            collection.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            collection.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            hint.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            hint.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            hint.widthAnchor.constraint(equalTo: view.widthAnchor, constant: -64),
            spinner.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            spinner.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 60),
        ])
    }

    func searchBarSearchButtonClicked(_ searchBar: UISearchBar) {
        searchBar.resignFirstResponder()
        let q = (searchBar.text ?? "").trimmingCharacters(in: .whitespaces)
        guard !q.isEmpty, !running else { return }
        run(q)
    }

    private func run(_ q: String) {
        running = true
        results = []
        collection.reloadData()
        hint.text = "正在搜索：\(q)"
        spinner.startAnimating()
        let sources = Library.shared.sources.filter { $0.enabled }
        Task {
            var acc: [(Source, MediaItem)] = []
            // 每批 4 个源并发
            var i = 0
            while i < sources.count {
                let batch = Array(sources[i..<min(i + 4, sources.count)])
                i += 4
                await withTaskGroup(of: (Source, [MediaItem]).self) { group in
                    for s in batch {
                        group.addTask { @MainActor in
                            do {
                                let session = try SessionPool.shared.session(s)
                                let items = try await session.search(keyword: q)
                                return (s, items)
                            } catch {
                                return (s, [])
                            }
                        }
                    }
                    for await (s, items) in group {
                        acc += items.map { (s, $0) }
                    }
                }
                self.results = acc
                self.collection.reloadData()
            }
            self.spinner.stopAnimating()
            self.running = false
            self.hint.text = acc.isEmpty ? "没搜到「\(q)」" : ""
            self.hint.isHidden = !acc.isEmpty
        }
    }

    func collectionView(_ collectionView: UICollectionView, numberOfItemsInSection section: Int) -> Int { results.count }

    func collectionView(_ collectionView: UICollectionView, cellForItemAt indexPath: IndexPath) -> UICollectionViewCell {
        let c = collectionView.dequeueReusableCell(withReuseIdentifier: PosterCell.id, for: indexPath) as! PosterCell
        let (s, item) = results[indexPath.item]
        c.configure(item)
        c.sub.text = s.title
        return c
    }

    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, sizeForItemAt indexPath: IndexPath) -> CGSize {
        let w = (collectionView.bounds.width - 32 - 20) / 3
        return CGSize(width: w, height: w * 1.45 + 40)
    }

    func collectionView(_ collectionView: UICollectionView, didSelectItemAt indexPath: IndexPath) {
        collectionView.deselectItem(at: indexPath, animated: true)
        let (s, item) = results[indexPath.item]
        navigationController?.pushViewController(DetailViewController(source: s, link: item.link, fallbackTitle: item.title, fallbackCover: item.cover), animated: true)
    }
}
