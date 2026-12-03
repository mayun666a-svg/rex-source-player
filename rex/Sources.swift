// Sources.swift — 源管理 + 导入
import UIKit

final class SourcesViewController: UITableViewController {
    private var sources: [Source] = []

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        tableView.backgroundColor = Palette.bg
        tableView.separatorColor = Palette.sep
        tableView.register(UITableViewCell.self, forCellReuseIdentifier: "c")
        title = "源管理"
        navigationItem.rightBarButtonItem = UIBarButtonItem(image: UIImage(systemName: "plus"), style: .plain, target: self, action: #selector(importTapped))
        navigationItem.rightBarButtonItem?.tintColor = Palette.text
        NotificationCenter.default.addObserver(self, selector: #selector(reload), name: .libraryChanged, object: nil)
        reload()
    }

    @objc private func reload() {
        sources = Library.shared.sources
        tableView.reloadData()
    }

    @objc private func importTapped() {
        let vc = UINavigationController(rootViewController: ImportViewController())
        present(vc, animated: true)
    }

    override func numberOfSections(in tableView: UITableView) -> Int { 3 }

    override func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        if section == 0 { return max(sources.count, 1) }
        if section == 1 { return 4 }
        return 2
    }

    override func tableView(_ tableView: UITableView, titleForHeaderInSection section: Int) -> String? {
        ["我的源（\(sources.count)）", "操作", "其他"][section]
    }

    override func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(withIdentifier: "c", for: indexPath)
        cell.backgroundColor = Palette.bg
        cell.textLabel?.textColor = Palette.text
        cell.textLabel?.font = F.reg(15)
        cell.detailTextLabel?.textColor = Palette.sub
        cell.accessoryView = nil
        cell.accessoryType = .none
        cell.selectionStyle = .default

        if indexPath.section == 0 {
            guard !sources.isEmpty else {
                cell.textLabel?.text = "还没有源，点右上角 + 导入"
                cell.textLabel?.textColor = Palette.sub
                return cell
            }
            let s = sources[indexPath.row]
            cell.textLabel?.text = s.title
            let badge: String
            switch s.kindEnum {
            case .js: badge = s.builtin ? "内置 JS" : "JS"
            case .cms: badge = "CMS"
            case .m3u: badge = "M3U"
            case .txt: badge = "TXT"
            case .py: badge = "Python"
            case .tvbox: badge = "TVBox"
            }
            cell.detailTextLabel?.text = badge + (s.note.isEmpty ? "" : " · " + s.note)
            cell.accessoryType = .disclosureIndicator
            return cell
        }
        if indexPath.section == 1 {
            let titles = ["导入源 / 订阅", "从文件导入（.js/.py/.rex/.json/.m3u/.txt）", "恢复内置 41 个源", "清空播放记录"]
            cell.textLabel?.text = titles[indexPath.row]
            cell.textLabel?.textColor = indexPath.row == 2 ? Palette.tint : Palette.text
            return cell
        }
        let titles = ["已导入 \(sources.filter { !$0.builtin }.count) 个自定义源", "关于 Rex 源播放器"]
        cell.textLabel?.text = titles[indexPath.row]
        cell.textLabel?.textColor = Palette.sub
        return cell
    }

    override func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        tableView.deselectRow(at: indexPath, animated: true)
        if indexPath.section == 0 {
            guard sources.indices.contains(indexPath.row) else { importTapped(); return }
            navigationController?.pushViewController(BrowseViewController(source: sources[indexPath.row]), animated: true)
            return
        }
        if indexPath.section == 1 {
            switch indexPath.row {
            case 0: importTapped()
            case 1: pickFile()
            case 2: restoreBuiltin()
            default:
                let a = UIAlertController(title: "清空播放记录？", message: nil, preferredStyle: .actionSheet)
                a.addAction(UIAlertAction(title: "清空", style: .destructive) { _ in History.shared.clear() })
                a.addAction(UIAlertAction(title: "取消", style: .cancel))
                present(a, animated: true)
            }
            return
        }
        if indexPath.row == 1 {
            let vc = UIViewController()
            vc.view.backgroundColor = Palette.bg
            vc.title = "关于"
            let t = UITextView()
            t.backgroundColor = Palette.bg
            t.textColor = Palette.text
            t.font = F.reg(14)
            t.isEditable = false
            t.text = """
            Rex 源播放器（自建）

            引擎：JavaScriptCore 跑 ForwardWidget / WidgetMetadata 源脚本
            支持的源：本机内置 41 个 + 任意 .js / .rex 订阅

            用法：
            1. 首页点右上角 + 导入订阅或单个源
            2. 点源 → 选分类 → 点海报 → 选集播放

            说明：只负责解析和播放，源站内容与可用性由源站决定。
            """
            t.translatesAutoresizingMaskIntoConstraints = false
            vc.view.addSubview(t)
            NSLayoutConstraint.activate([
                t.topAnchor.constraint(equalTo: vc.view.safeAreaLayoutGuide.topAnchor, constant: 8),
                t.leadingAnchor.constraint(equalTo: vc.view.leadingAnchor, constant: 16),
                t.trailingAnchor.constraint(equalTo: vc.view.trailingAnchor, constant: -16),
                t.bottomAnchor.constraint(equalTo: vc.view.bottomAnchor),
            ])
            navigationController?.pushViewController(vc, animated: true)
        }
    }

    override func tableView(_ tableView: UITableView, trailingSwipeActionsConfigurationForRowAt indexPath: IndexPath) -> UISwipeActionsConfiguration? {
        guard indexPath.section == 0, sources.indices.contains(indexPath.row) else { return nil }
        let s = sources[indexPath.row]
        let d = UIContextualAction(style: .destructive, title: "删除") { _, _, done in
            Library.shared.remove(s.id)
            SessionPool.shared.clear()
            done(true)
        }
        return UISwipeActionsConfiguration(actions: [d])
    }

    @objc private func pickFile() {
        let types = ["public.plain-text", "public.data", "public.json"]
        let p = UIDocumentPickerViewController(documentTypes: types, in: .import)
        p.allowsMultipleSelection = true
        p.delegate = self
        present(p, animated: true)
    }

    private func restoreBuiltin() {
        guard let u = Bundle.main.url(forResource: "manifest", withExtension: "json", subdirectory: "modules"),
              let d = try? Data(contentsOf: u),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
              let list = o["widgets"] as? [[String: Any]] else { return }
        var n = 0
        for w in list {
            guard let id = w["id"] as? String, let file = w["file"] as? String else { continue }
            if Library.shared.sources.contains(where: { $0.id == id }) { continue }
            Library.shared.sources.append(Source(id: id, title: (w["title"] as? String) ?? id, fileName: file,
                                                 builtin: true, logo: (w["logo"] as? String) ?? "",
                                                 note: (w["description"] as? String) ?? ""))
            n += 1
        }
        Library.shared.save()
        alert(self, "已恢复", "新增 \(n) 个内置源")
    }
}

// MARK: - 导入页

final class ImportViewController: UIViewController {
    var prefill = ""
    private let text = UITextView()
    private let status = UILabel()
    private let button = UIButton(type: .system)

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        title = "导入源"
        navigationItem.leftBarButtonItem = UIBarButtonItem(title: "关闭", style: .plain, target: self, action: #selector(close))
        navigationItem.leftBarButtonItem?.tintColor = Palette.text

        let tip = UILabel()
        tip.text = "粘贴订阅地址（.rex / .json）或单个源脚本的直链，每行一个。也支持直接粘贴脚本内容。"
        tip.font = F.reg(13)
        tip.textColor = Palette.sub
        tip.numberOfLines = 0
        tip.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(tip)

        text.text = prefill
        text.font = F.mono(12)
        text.textColor = Palette.text
        text.backgroundColor = Palette.card
        text.layer.cornerRadius = 12
        text.autocorrectionType = .no
        text.autocapitalizationType = .none
        text.textContainerInset = UIEdgeInsets(top: 10, left: 10, bottom: 10, right: 10)
        text.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(text)

        button.setTitle("导入", for: .normal)
        button.titleLabel?.font = F.bold(16)
        button.setTitleColor(.white, for: .normal)
        button.backgroundColor = Palette.accent
        button.layer.cornerRadius = 22
        button.addTarget(self, action: #selector(doImport), for: .touchUpInside)
        button.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(button)

        let paste = UIButton(type: .system)
        paste.setTitle("从剪贴板粘贴", for: .normal)
        paste.titleLabel?.font = F.semi(14)
        paste.setTitleColor(Palette.tint, for: .normal)
        paste.addTarget(self, action: #selector(pasteTapped), for: .touchUpInside)
        paste.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(paste)

        status.font = F.reg(12)
        status.textColor = Palette.sub
        status.numberOfLines = 0
        status.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(status)

        NSLayoutConstraint.activate([
            tip.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 12),
            tip.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            tip.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            text.topAnchor.constraint(equalTo: tip.bottomAnchor, constant: 10),
            text.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 16),
            text.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -16),
            text.heightAnchor.constraint(equalToConstant: 160),
            paste.topAnchor.constraint(equalTo: text.bottomAnchor, constant: 10),
            paste.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            button.topAnchor.constraint(equalTo: paste.bottomAnchor, constant: 10),
            button.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            button.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            button.heightAnchor.constraint(equalToConstant: 46),
            status.topAnchor.constraint(equalTo: button.bottomAnchor, constant: 12),
            status.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            status.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
        ])
    }

    @objc private func close() { dismiss(animated: true) }

    @objc private func pasteTapped() {
        text.text = UIPasteboard.general.string ?? ""
    }

    @objc private func doImport() {
        let raw = text.text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !raw.isEmpty else { status.text = "先粘贴内容"; return }
        button.isEnabled = false
        status.text = "导入中…"
        Task {
            let r = await Library.shared.importURLs(raw)
            button.isEnabled = true
            if r.added.isEmpty && r.failed.isEmpty {
                status.text = "没有识别到可导入的源"
            } else {
                var lines = r.added.map { "✓ " + $0.title }
                lines += r.failed.map { "✗ " + $0 }
                status.text = "成功 \(r.added.count) 个，失败 \(r.failed.count) 个\n" + lines.prefix(12).joined(separator: "\n")
            }
            if !r.added.isEmpty {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in self?.dismiss(animated: true) }
            }
        }
    }
}

extension SourcesViewController: UIDocumentPickerDelegate {
    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        guard !urls.isEmpty else { return }
        Task {
            var ok: [String] = [], fail: [String] = []
            for u in urls {
                let r = await Library.shared.importLocalFile(u)
                ok += r.added.map { $0.title }
                fail += r.failed
            }
            SessionPool.shared.clear()
            var msg = "导入成功 \(ok.count) 个"
            if !fail.isEmpty { msg += "，失败 \(fail.count) 个\n" + fail.prefix(5).joined(separator: "\n") }
            alert(self, "文件导入", msg)
        }
    }
}
