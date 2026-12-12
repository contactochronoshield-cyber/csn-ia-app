<div align="center">

<img src="docs/img/social-preview.png" alt="CSN IA: scam detector and cybersecurity coach for Android" width="100%">

# CSN IA

### Spot scams and learn cybersecurity on Android. No trackers, works offline.

[![Latest release](https://img.shields.io/github/v/release/contactochronoshield-cyber/csn-ia-app?color=2563eb)](../../releases/latest)
[![Downloads](https://img.shields.io/github/downloads/contactochronoshield-cyber/csn-ia-app/total?color=16a34a)](../../releases)
[![License](https://img.shields.io/github/license/contactochronoshield-cyber/csn-ia-app)](LICENSE)
![Android 7+](https://img.shields.io/badge/Android-7.0%2B-3DDC84)

**[⬇️ Download the latest APK](../../releases/latest)** · [Español](README.md) · [Português](README.pt.md) · [Website](https://chronoshieldnetworks.com)

</div>

---

## What is CSN IA?

CSN IA is a free, open-source Android app built in Bogotá, Colombia by [Chrono Shield Networks](https://chronoshieldnetworks.com). It helps you **recognize phishing and message scams** and teaches cybersecurity and networking in plain language. Most security apps ask you to trust a distant company; here the assistant, the scam analyzer and the lab run **on your phone**.

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/captura-analizador.png" alt="Suspicious message analyzer" width="240"><br><b>Is it a scam?</b><br>Paste an SMS or WhatsApp message</td>
<td align="center" width="33%"><img src="docs/img/captura-idiomas.png" alt="Answers in English, Spanish and Portuguese" width="240"><br><b>Speaks your language</b><br>Spanish, English, Portuguese</td>
<td align="center" width="33%"><img src="docs/img/captura-cubo.png" alt="3D Cipher Cube" width="240"><br><b>3D Cipher Cube</b><br>A puzzle that teaches encryption</td>
</tr>
</table>

## Features

- 🛡️ **Scam analyzer**: flags urgency, threats, look-alike bank links, "relative in trouble" and held-parcel scams, and requests for codes. Runs locally: **the message is never sent to a server.**
- 💬 **Cybersecurity assistant**: phishing, SIM swap, passwords, 2FA, ransomware, Wi-Fi, VPN, stolen phones and what to do after being scammed (200+ topics).
- 🌎 **Answers in the language you write**: Spanish, English or Portuguese.
- 🧪 **Chrono Lab**: simulated terminal, lessons, challenges and a 3D Cipher Cube.
- 🎓 **Study paths**: networking basics and an original Network+ study guide (not affiliated with CompTIA).

## Install

1. Download the `.apk` from [Releases](../../releases/latest).
2. Verify it: `sha256sum -c SHA256SUMS-apk.txt`
3. Install it (allow installs from this source when Android asks). Requires Android 7.0+.

Using Obtainium? Add this repository URL. F-Droid listing is in preparation.

## Honest limits

- It is **not a large language model running on your phone**. Today it answers from a reviewed knowledge library plus security rules, and says so when it does not know. An optional self-hosted AI server is documented in [`docs/IA_EN_LINEA.md`](docs/IA_EN_LINEA.md).
- The scam analyzer is rule-based and not infallible. When in doubt, call your bank's official number.
- The Cipher Cube is educational, not for real secrets.

## Privacy

No ads, no third-party analytics, no Google SDKs. Permissions: `INTERNET` and `LOCATION` (only asked if you use the orientation companion; optional). See [`PRIVACY.md`](PRIVACY.md) and [`SECURITY.md`](SECURITY.md).

## Build

    git clone https://github.com/contactochronoshield-cyber/csn-ia-app.git
    cd csn-ia-app/android && ./gradlew assembleRelease

Never commit signing keys (`.jks`) to the repository. Licensed GPL-3.0-or-later.

## Contribute

⭐ Star the repo · 🐛 [open an issue](../../issues) · 🌎 help translate the knowledge library · see [`CONTRIBUTING.md`](CONTRIBUTING.md).

<sub>**Keywords:** scam detector app, phishing detector Android, how to know if a message is a scam, cybersecurity for beginners, offline cybersecurity assistant, open source Android security app, digital sovereignty, SIM swap protection, Network+ study guide.</sub>
