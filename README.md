# GYMPLY. Website (`gymply.org`)

Official static HTML/CSS/JS landing, support, and legal compliance website for **[GYMPLY.](https://gymply.org)** — the simple, private, offline workout tracker by **plotsklapps (Jeremy Huchshorn)**.

- **Website:** [gymply.org](https://gymply.org)
- **Web App / PWA:** [gymply.app](https://gymply.app)
- **App Source Code (GPLv3):** [github.com/plotsklapps/GYMPLY](https://github.com/plotsklapps/GYMPLY)
- **Developer:** [plotsklapps.dev](https://plotsklapps.dev)

## Pages

- `/` (`public/index.html`) — Landing page (Hero, 4,000+ Exercise Library, Core Features, Screenshots Carousel, Reviews)
- `/support` (`public/support.html`) — App Store Connect Support URL & FAQ
- `/privacy` (`public/privacy.html`) — Privacy Policy (App Store & Google Play compliant)
- `/terms` (`public/terms.html`) — Terms of Service (including Supporter Subscriptions & Apple EULA reference)
- `/404.html` — Custom 404 page

## Local Preview

```bash
firebase emulators:start --only hosting
```

Or with Python:

```bash
python3 -m http.server 5000 --directory public
```

## Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

## Store Links

- **Apple App Store (iOS & iPadOS):** [apps.apple.com/app/id6838297970](https://apps.apple.com/app/id6838297970)
- **Google Play (Android):** [play.google.com/store/apps/details?id=dev.plotsklapps.gymply](https://play.google.com/store/apps/details?id=dev.plotsklapps.gymply)
- **Web App / PWA:** [gymply.app](https://gymply.app)

## License

This website is released under the [MIT License](LICENSE.md). The GYMPLY. application source code is licensed under GPLv3 (with proprietary exercise illustrations excluded).
