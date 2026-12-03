// main.swift — 入口
import UIKit

final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = RootViewController()
        w.makeKeyAndVisible()
        window = w
        UINavigationBar.appearance().tintColor = Palette.text
        UINavigationBar.appearance().titleTextAttributes = [.foregroundColor: Palette.text, .font: F.bold(17)]
        let bar = UITabBarAppearance()
        bar.configureWithOpaqueBackground()
        bar.backgroundColor = Palette.bg
        bar.stackedLayoutAppearance.normal.iconColor = Palette.sub
        bar.stackedLayoutAppearance.normal.titleTextAttributes = [.foregroundColor: Palette.sub, .font: F.reg(10)]
        bar.stackedLayoutAppearance.selected.iconColor = Palette.text
        bar.stackedLayoutAppearance.selected.titleTextAttributes = [.foregroundColor: Palette.text, .font: F.semi(10)]
        UITabBar.appearance().standardAppearance = bar
        UITabBar.appearance().scrollEdgeAppearance = bar
        return true
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        // rex://widget?url=<订阅地址>
        guard let c = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return false }
        let target = c.queryItems?.first(where: { $0.name == "url" || $0.name == "sub" })?.value ?? ""
        let text = target.isEmpty ? url.absoluteString : target
        DispatchQueue.main.async {
            guard let root = self.window?.rootViewController as? RootViewController else { return }
            root.tabBar.selectedIndex = 2
            root.importSheet(prefill: text)
        }
        return true
    }
}

final class RootViewController: UITabBarController {
    let home = UINavigationController(rootViewController: HomeViewController())
    let search = UINavigationController(rootViewController: SearchViewController())
    let settings = UINavigationController(rootViewController: SourcesViewController())

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Palette.bg
        home.tabBarItem = UITabBarItem(title: "媒体库", image: UIImage(systemName: "square.grid.2x2"), tag: 0)
        search.tabBarItem = UITabBarItem(title: "搜索", image: UIImage(systemName: "magnifyingglass"), tag: 1)
        settings.tabBarItem = UITabBarItem(title: "源管理", image: UIImage(systemName: "slider.horizontal.3"), tag: 2)
        viewControllers = [home, search, settings]
    }

    func importSheet(prefill: String) {
        let sheet = ImportViewController()
        sheet.prefill = prefill
        settings.present(UINavigationController(rootViewController: sheet), animated: true)
    }
}

UIApplicationMain(CommandLine.argc, CommandLine.unsafeArgv, nil, NSStringFromClass(AppDelegate.self))
