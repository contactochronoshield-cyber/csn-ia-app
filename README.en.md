<div align="center">

<img src="docs/images/csn-ia-banner.svg" alt="CSN IA — Chrono Shield Networks" width="100%">

# CSN IA

### Cybersecurity, privacy and digital learning on Android.

**A Chrono Shield Networks project**

[Español](README.md) · [English](README.en.md) · [Português](README.pt.md) · [Українська](README.uk.md)

[Repository](https://github.com/contactochronoshield-cyber/csn-ia-app) ·
[Organization](https://github.com/contactochronoshield-cyber) ·
[Website](https://chronoshieldnetworks.com)

[Chrono Shield Networks on LinkedIn](https://www.linkedin.com/in/chrono-systems-a55a503a0/) ·
[Project collaborator](https://www.linkedin.com/in/sokolyk-vasyl/)

![Android 7.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84)
[![version](https://img.shields.io/github/v/release/contactochronoshield-cyber/csn-ia-app?label=version&color=2563eb)](https://github.com/contactochronoshield-cyber/csn-ia-app/releases/latest)
![License](https://img.shields.io/github/license/contactochronoshield-cyber/csn-ia-app)

</div>

---

## What is CSN IA?

CSN IA is an Android application developed by **Chrono Shield Networks**, a company registered with the Bogotá Chamber of Commerce in Colombia.

The project brings together digital assistance, cybersecurity awareness, privacy-oriented features, interactive learning and geographic visualization.

Its goal is to make technology, networking and digital security knowledge more accessible.

## Features

| Module | Description |
|---|---|
| CSN IA Assistant | Guidance and information about cybersecurity, networking and technology. |
| Local knowledge library | Answers based on content stored on the device. |
| Message analysis | Helps identify common phishing, impersonation and fraud warning signs. |
| Chrono Lab | Interactive educational environment and exercises. |
| Bogotá 3D | Three-dimensional geographic visualization. |
| Tinta Cifrada | Creative experience that transforms phrases into visual designs. |
| Technology learning | Educational content about networks, privacy and digital security. |

Feature availability depends on the app version, installed modules and connectivity. Automated analysis cannot guarantee the detection of every scam.

## Project screenshots

### Message analyzer
![Message analyzer](docs/img/captura-analizador.png)

### Multilingual experience
![Multilingual interface](docs/img/captura-idiomas.png)

### Educational cube
![Interactive cube](docs/img/captura-cubo.png)

<!-- CSN-FABRICA-MUNDO -->
## 🏭 New: Factory World

<!-- CSN-FABRICA-INFO -->
![Mundo Fábrica CSN: juego de logística Android hecho en Colombia](docs/fabrica.png)

| Character or upgrade | In-game cost |
|---|---|
| Mascot, Guard, Operator | Free |
| Engineer and Technician | 5 and 10 ⭐ |
| Christmas | 25 ⭐ |
| Chrono Shield Boss | 60 ⭐ |
| Robot companion | 20 ⭐ |
| New maps | 15 to 100 ⭐ |

**Coming soon:** Founder Pack COP 10,000 and CSN Collection COP 20,000 to support technology made in Colombia. Not on sale yet.

Want the factory game with your company brand? Write to contactochronoshield@gmail.com

Type `juegos` in the chat, drive the forklift, deliver boxes and earn stars.

- **Characters:** the CSN mascot and others are free; the rest are unlocked with stars.
- **Your warehouse:** shelves, expansions, workers and upgrades.
- **6 maps:** warehouse, supermarket, factory, seaport, airport and shopping mall.
- **Robot companion:** points to boxes, collects stars and warns about urgent orders.

**[⬇️ Download the latest version](https://github.com/contactochronoshield-cyber/csn-ia-app/releases/latest)**

<!-- CSN-JUEGOS -->
## 🎮 How to open the games

Type `juegos` in the chat to open the factory. In the Chrono Lab terminal type `navidad` (Santa and his reindeer) or `virus` (robot vs. viruses and spyware).

<!-- CSN-NOVEDADES -->
## 🆕 What's new in v1.9.x

| Feature | Status |
|---|---|
| 🛡️ **QR Shield**: checks a QR's link before you open it | ✅ Available |
| 📚 Community **Books** | ✅ Available |
| 🗺️ **3D signal heat map**, offline (steps, compass and the level you mark) | ✅ Available · automatic signal reading 🛠️ in development |
| 🧊 **Key Cube**: the key is born from your touches, motion and time; encrypts text and files with AES-256-GCM | ✅ Available · Bluetooth/Wi-Fi Direct offline messaging 🛠️ in development |
| 🏭 **Chrono Factory**: a game that teaches how a private 5G network is built in a warehouse | ✅ Available |
| 🛒 **Factory Shop** | Buy characters (engineer with cap, CSN Boss), upgrades and extras with the coins you earn delivering boxes. Daily missions, a grumpy boss and a mischievous cat that steals your stars. |
| 📡 Animated **4G/5G/6G antennas** and a guide for telecom technicians (fiber and antennas) | ✅ Available |
| 🤖 **AI on your phone**: animated pages, data center vs. chip | ✅ Available |
| 📱 **Your phone and AI**: analyzes your device on the phone itself (memory, processor, chip) to adapt the app. Nothing leaves the device | ✅ Available |
| 💡 **Chat suggestions** when a question isn't understood | ✅ Available |
| 🎄 Christmas theme (Dec 24 – Jan 6) | ✅ Available |

### 🧠 Optional local AI
Type **"activar ia"** in the chat and the app downloads a small model to answer on your phone, without sending your questions to any server.

- It is **optional** and only happens if you ask for it.
- Based on your memory: light devices use only the CSN library; mid-range devices download Qwen3-0.6B (~350 MB); powerful devices download Gemma (~2.6 GB).
- Models are downloaded **once** from Hugging Face and run on Google's LiteRT-LM runtime. This is a stepping stone: our goal is a **CSN-owned engine** that uses the phone's NPU.
- The NPU detector currently **estimates** whether your chip has one; it does not yet use it to generate text.

### 💳 Payments
- **CSN Pro, business licenses and the Pocket Node (made-to-order ESP32 node)** are paid through **PayPal**.
- Write to **contactochronoshield@gmail.com**. We send you the **official payment link** from that address.
- Send the receipt to the same address and you will get your activation code.
- The Pocket Node is paid before it is built; shipping and customs are paid by the customer.
- **CSN never asks for passwords or card data via chat or messages.** If someone charges you from another email or number, it is not CSN.
<!--PAYPAL_BOTON-->

## Languages

The application interface includes Spanish, English, Portuguese and Estonian options.

This repository's documentation is also available in Ukrainian.

## Requirements

- Android 7.0 or later.
- Minimum declared version: API 24.
- Internet access for features that depend on external services.

## Installation and build

Clone the repository:

```bash
git clone https://github.com/contactochronoshield-cyber/csn-ia-app.git
cd csn-ia-app
```

The project uses Gradle and provides automated builds through GitHub Actions.

Visit the repository's **Actions** tab to review build runs and available artifacts.

For build requirements and instructions, consult the project documentation before creating a release.

## Architecture and privacy

CSN IA combines local resources with features that may use external services.

Project principles:

- Prefer local processing whenever supported.
- Avoid unnecessary external requests.
- Document features that require connectivity.
- Never commit credentials or private keys.
- Review changes before publishing releases.

See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

## Security

If you discover a vulnerability, do not publish credentials, personal data or reproducible security-sensitive details in a public issue.

Follow the instructions in [SECURITY.md](SECURITY.md).

Contact: **contactochronoshield@gmail.com**

## Contributing

Developers, students and professionals are welcome to explore and contribute.

1. Fork the repository.
2. Create a branch for your changes.
3. Document your modifications.
4. Run available checks.
5. Submit a Pull Request.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Organization

**Chrono Shield Networks**

Bogotá, Colombia.

- Website: https://chronoshieldnetworks.com
- GitHub: https://github.com/contactochronoshield-cyber
- LinkedIn: https://www.linkedin.com/in/chrono-systems-a55a503a0/
- Email: contactochronoshield@gmail.com

---

<div align="center">

**CSN IA — Chrono Shield Networks**

Technology · Networking · Privacy · Cybersecurity · Learning

</div>

<!-- CSN-PINTEREST-IMPACT -->
## Pinterest and digital presence

Chrono Shield Networks has surpassed one million views on Pinterest. This is an achieved milestone; metrics are dynamic and may increase or decrease.

- [Pinterest — link 1](https://pin.it/52GHTyalp)
- [Pinterest — link 2](https://pin.it/2WKw5s49R)

## 🎮 Games

- 👽 **First Contact**: hack aliens by solving cybersecurity challenges.
- 🎣 **Catch the phishing**: decide whether each message is a trap or safe.

<a id="mesh3d"></a>

### Chrono Mesh Node in 3D

Tap the device, learn how it works and try it in a simulated scenario. [View in 3D](http://chronoshieldnetworks.com/chrono-mesh-3d.html)
