// Home.swift — 媒体库首页（Rex 风：大标题 + 源卡片 + 继续观看）
import UIKit

final class SourceCardCell: UICollectionViewCell {
    static let id = "SourceCardCell"
    let box = UIView()
    let initial = UILabel()
    let title = UILabel()
    let note = UILabel()
    let arrow = UIImageView(image: UIImage(systemName: "chevron.right"))

    override init(frame: CGRect) {
        super.init(frame: frame)
        box.layer.cornerRadius = 16
        box.clipsToBounds = true
        box.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(box)

        initial.font = F.heavy(22)
        initial.textColor = .white
        initial.translatesAutoresizingMaskIntoConstraints = false
        box.addSubview(initial)

        title.font = F.bold(16)
        title.textColor = Palette.text
        title.numberOfLines = 1
        title.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(title)

        note.font = F.reg(12)
        note.textColor = Palette.sub
        note.numberOfLines = 2
        note.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(note)

        arrow.tintColor = Palette.sub
        arrow.contentMode = .scaleAspectFit
        arrow.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(arrow)

        NSLayoutConstraint.activate([
            box.topAnchor.constraint(equalTo: contentView.topAnchor),
            box.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            box.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            box.heightAnchor.constraint(equalToConstant: 96),
            initial.leadingAnchor.constraint(equalTo: box.leadingAnchor, constant: 14),
            initial.bottomAnchor.constraint(equalTo: box.bottomAnchor, constant: -12),
            title.topAnchor.constraint(equalTo: box.bottomAnchor, constant: 8),
            title.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            title.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -14),
            note.topAnchor.constraint(equalTo: title.bottomAnchor, constant: 2),
            note.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            note.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -14),
            arrow.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -2),
            arrow.centerYAnchor.constraint(equalTo: title.centerYAnchor),
            arrow.widthAnchor.constraint(equalToConstant: 10),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }

    func configure(_ s: Source) {
        let c1 = hueColor(s.id)
        let c2 = hueColor(s.id + "b")
        box.backgroundColor = .gradient(c1, c2, bounds: CGRect(x: 0, y: 0, width: 200, height: 96))
        let letters = s.title.filter { $0.isLetter || $0.isNumber }
        initial.text = String(letters.suffix(2)).uppercased()
        title.text = s.title
        note.text = s.note.isEmpty ? "点击进入" : s.note
    }
}

final class HistoryCell: UICollectionViewCell {
    static let id = "HistoryCell"
    let img = RemoteImageView()
    let title = UILabel()
    override init(frame: CGRect) {
        super.init(frame: frame)
        img.layer.cornerRadius = 10
        img.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(img)
        title.font = F.semi(12)
        title.textColor = Palette.text
        title.numberOfLines = 2
        title.translatesAutoresizingMaskIntoConstraints = false
        contentView.addSubview(title)
        NSLayoutConstraint.activate([
            img.topAnchor.constraint(equalTo: contentView.topAnchor),
            img.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            img.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            img.heightAnchor.constraint(equalTo: img.widthAnchor, multiplier: 1.45),
            title.topAnchor.constraint(equalTo: img.bottomAnchor, constant: 6),
            title.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            title.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
        ])
    }
    required init?(coder: NSCoder) { fatalError() }
}

final class HomeViewController: UIViewController, UICollectionViewDataSource, UICollectionViewDelegateFlowLayout {
    private var collection: UICollectionView!
    private var sources: [Source] = []
    private var history: [HistoryEntry] = []
    private let brand = UILabel()
    private let subtitle = UILabel()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        navigationController?.setNavigationBarHidden(true, animated: false)

        brand.text = "Rex"
        brand.font = F.heavy(32)
        brand.textColor = Palette.text
        brand.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(brand)

        subtitle.text = "把他们的源都放进来"
        subtitle.font = F.reg(13)
        subtitle.textColor = Palette.sub
        subtitle.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(subtitle)

        let addBtn = UIButton(type: .system)
        addBtn.setImage(UIImage(systemName: "plus", withConfiguration: UIImage.SymbolConfiguration(pointSize: 17, weight: .semibold)), for: .normal)
        addBtn.tintColor = Palette.text
        addBtn.backgroundColor = Palette.card
        addBtn.layer.cornerRadius = 20
        addBtn.addTarget(self, action: #selector(addTapped), for: .touchUpInside)
        addBtn.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(addBtn)

        let searchBtn = UIButton(type: .system)
        searchBtn.setImage(UIImage(systemName: "magnifyingglass", withConfiguration: UIImage.SymbolConfiguration(pointSize: 16, weight: .semibold)), for: .normal)
        searchBtn.tintColor = Palette.text
        searchBtn.backgroundColor = Palette.card
        searchBtn.layer.cornerRadius = 20
        searchBtn.addTarget(self, action: #selector(searchTapped), for: .touchUpInside)
        searchBtn.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(searchBtn)

        let layout = UICollectionViewFlowLayout()
        layout.minimumInteritemSpacing = 12
        layout.minimumLineSpacing = 16
        layout.sectionInset = UIEdgeInsets(top: 8, left: 16, bottom: 24, right: 16)
        collection = UICollectionView(frame: .zero, collectionViewLayout: layout)
        collection.backgroundColor = Palette.bg
        collection.dataSource = self
        collection.delegate = self
        collection.alwaysBounceVertical = true
        collection.register(SourceCardCell.self, forCellWithReuseIdentifier: SourceCardCell.id)
        collection.register(HistoryCell.self, forCellWithReuseIdentifier: HistoryCell.id)
        collection.register(SectionHeader.self, forSupplementaryViewOfKind: UICollectionView.elementKindSectionHeader, withReuseIdentifier: "hdr")
        collection.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(collection)

        NSLayoutConstraint.activate([
            brand.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 10),
            brand.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            subtitle.topAnchor.constraint(equalTo: brand.bottomAnchor, constant: 0),
            subtitle.leadingAnchor.constraint(equalTo: brand.leadingAnchor),
            addBtn.centerYAnchor.constraint(equalTo: brand.centerYAnchor),
            addBtn.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            addBtn.widthAnchor.constraint(equalToConstant: 40),
            addBtn.heightAnchor.constraint(equalToConstant: 40),
            searchBtn.centerYAnchor.constraint(equalTo: brand.centerYAnchor),
            searchBtn.trailingAnchor.constraint(equalTo: addBtn.leadingAnchor, constant: -10),
            searchBtn.widthAnchor.constraint(equalToConstant: 40),
            searchBtn.heightAnchor.constraint(equalToConstant: 40),
            collection.topAnchor.constraint(equalTo: subtitle.bottomAnchor, constant: 12),
            collection.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            collection.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            collection.bottomAnchor.constraint(equalTo: view.bottomAnchor),
        ])

        NotificationCenter.default.addObserver(self, selector: #selector(reload), name: .libraryChanged, object: nil)
        reload()
    }

    override func viewWillAppear(_ animated: Bool) {
        super.viewWillAppear(animated)
        navigationController?.setNavigationBarHidden(true, animated: false)
        reload()
    }

    @objc private func reload() {
        sources = Library.shared.sources.filter { $0.enabled }
        history = History.shared.entries
        collection.reloadData()
    }

    @objc private func addTapped() {
        (tabBarController as? RootViewController)?.importSheet(prefill: "")
    }

    @objc private func searchTapped() { tabBarController?.selectedIndex = 1 }

    // MARK: collection
    private var sections: [Int] { history.isEmpty ? [1] : [0, 1] }

    func numberOfSections(in collectionView: UICollectionView) -> Int { 2 }

    func collectionView(_ collectionView: UICollectionView, numberOfItemsInSection section: Int) -> Int {
        if section == 0 { return history.count }
        return sources.count
    }

    func collectionView(_ collectionView: UICollectionView, cellForItemAt indexPath: IndexPath) -> UICollectionViewCell {
        if indexPath.section == 0 {
            let c = collectionView.dequeueReusableCell(withReuseIdentifier: HistoryCell.id, for: indexPath) as! HistoryCell
            let e = history[indexPath.item]
            c.img.setURL(e.cover)
            c.title.text = e.title
            return c
        }
        let c = collectionView.dequeueReusableCell(withReuseIdentifier: SourceCardCell.id, for: indexPath) as! SourceCardCell
        c.configure(sources[indexPath.item])
        return c
    }

    func collectionView(_ collectionView: UICollectionView, viewForSupplementaryElementOfKind kind: String, at indexPath: IndexPath) -> UICollectionReusableView {
        let v = collectionView.dequeueReusableSupplementaryView(ofKind: kind, withReuseIdentifier: "hdr", for: indexPath) as! SectionHeader
        v.label.text = indexPath.section == 0 ? "继续观看" : "我的源 · \(sources.count)"
        v.chevron.isHidden = true
        return v
    }

    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, referenceSizeForHeaderInSection section: Int) -> CGSize {
        if section == 0 && history.isEmpty { return .zero }
        return CGSize(width: collectionView.bounds.width, height: 40)
    }

    func collectionView(_ collectionView: UICollectionView, layout collectionViewLayout: UICollectionViewLayout, sizeForItemAt indexPath: IndexPath) -> CGSize {
        let w = collectionView.bounds.width
        if indexPath.section == 0 {
            return CGSize(width: 112, height: 112 * 1.45 + 34)
        }
        let cw = (w - 16 * 2 - 12) / 2
        return CGSize(width: cw, height: 96 + 8 + 18 + 30)
    }

    func collectionView(_ collectionView: UICollectionView, didSelectItemAt indexPath: IndexPath) {
        collectionView.deselectItem(at: indexPath, animated: true)
        if indexPath.section == 0 {
            let e = history[indexPath.item]
            guard let s = Library.shared.sources.first(where: { $0.id == e.sourceID }) else { return }
            let vc = DetailViewController(source: s, link: e.link, fallbackTitle: e.title, fallbackCover: e.cover)
            navigationController?.pushViewController(vc, animated: true)
            return
        }
        let s = sources[indexPath.item]
        navigationController?.pushViewController(BrowseViewController(source: s), animated: true)
    }
}
