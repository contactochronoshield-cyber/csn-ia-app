/* CSN IA — respuestas en inglés y portugués (biblioteca-idiomas.js)
   Responde en el idioma en que escribe la persona (es/en/pt).
   - Tiene su propia biblioteca EN/PT (temas más pedidos).
   - Si no la encuentra, intenta la biblioteca en español y avisa que ese tema solo está en español.
   - Traduce los mensajes del sistema del chat. */
(function () {
  'use strict';

  /* [id, tituloEN, clavesEN, respEN, tituloPT, clavesPT, respPT] */
  var T = [
    ['saludo',
      'Help and greeting', ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'help', 'what can you do', 'who are you', 'how does this work'],
      "Hello! I'm CSN AI, the assistant from Chrono Shield Networks. I can help with cybersecurity (scams, passwords, safer phones and Wi-Fi), networking, privacy and digital sovereignty, in plain words. Ask me anything, or paste a suspicious message and I'll check it.",
      'Ajuda e saudação', ['ola', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'ajuda', 'o que voce pode fazer', 'quem e voce', 'como funciona isso'],
      'Olá! Sou a CSN IA, a assistente da Chrono Shield Networks. Posso ajudar com cibersegurança (golpes, senhas, celular e Wi-Fi mais seguros), redes, privacidade e soberania digital, em palavras simples. Pergunte o que quiser, ou cole uma mensagem suspeita e eu analiso.'],
    ['empresa',
      'Who we are', ['who are you guys', 'who is chrono shield', 'what is chrono shield', 'what is csn', 'about chrono shield networks', 'about the company'],
      'Chrono Shield Networks (CSN) is a sovereign digital infrastructure company based in Bogotá, Colombia, built for Latin America. We make private networks, sovereign cloud, cybersecurity tools and our own operating system so people and companies control their data and connectivity. Our educational arm is Chrono Future Institute (CFI).',
      'Quem somos', ['quem sao voces', 'o que e chrono shield', 'o que e csn', 'sobre a chrono shield networks', 'sobre a empresa'],
      'A Chrono Shield Networks (CSN) é uma empresa de infraestrutura digital soberana sediada em Bogotá, Colômbia, pensada para a América Latina. Criamos redes privadas, nuvem soberana, ferramentas de cibersegurança e um sistema operacional próprio para que pessoas e empresas controlem seus dados e sua conectividade. Nossa parte educacional é o Chrono Future Institute (CFI).'],
    ['productos',
      'Our products', ['products', 'services', 'what do you offer', 'what do you sell', 'what do you make'],
      'Main products:\n• Chrono Mesh Node: board with antenna to build a mesh network.\n• Chrono Cloud Sovereign: your own sovereign cloud.\n• ChronoOS: operating system for infrastructure.\n• Chrono Sentinel: Android monitoring app.\n• ChronoShieldVPN: WireGuard-based VPN.\n• Chrono-Shield-Onion: encrypted mesh network (not Tor).\n• Open-source security tools.\nAsk about any of them.',
      'Nossos produtos', ['produtos', 'servicos', 'o que voces oferecem', 'o que voces vendem'],
      'Principais produtos:\n• Chrono Mesh Node: placa com antena para criar uma rede mesh.\n• Chrono Cloud Sovereign: sua própria nuvem soberana.\n• ChronoOS: sistema operacional para infraestrutura.\n• Chrono Sentinel: app Android de monitoramento.\n• ChronoShieldVPN: VPN baseada em WireGuard.\n• Chrono-Shield-Onion: rede mesh criptografada (não é o Tor).\n• Ferramentas de segurança de código aberto.\nPergunte sobre qualquer uma.'],
    ['red_privada',
      'What is a private network', ['what is a private network', 'private network', 'explain private network', 'what is a private network for'],
      'Think of your home: it has a locked door and only people you let in can enter. A private network is that for your devices: phone, computer, cameras, servers. They talk only to each other, encrypted, and nobody outside can get in or spy. It is like having your own small, safe internet inside the regular internet.',
      'O que é uma rede privada', ['o que e uma rede privada', 'rede privada', 'explique rede privada', 'para que serve uma rede privada'],
      'Pense na sua casa: tem porta com chave e só entra quem você deixa. Uma rede privada é isso para seus dispositivos: celular, computador, câmeras, servidores. Eles conversam só entre si, de forma criptografada, e ninguém de fora consegue entrar nem espionar. É como ter sua própria internet pequena e segura dentro da internet comum.'],
    ['precios',
      'Prices', ['price', 'prices', 'how much', 'how much does it cost', 'cost'],
      'The Chrono Mesh Node costs 169,000 COP on Mercado Libre. Chrono Cloud Sovereign has three plans; write to contactochronoshield@gmail.com and we will tell you which one fits.',
      'Preços', ['preco', 'precos', 'quanto custa', 'valor', 'custo'],
      'O Chrono Mesh Node custa 169.000 COP no Mercado Libre. O Chrono Cloud Sovereign tem três planos; escreva para contactochronoshield@gmail.com e dizemos qual atende você.'],
    ['contacto',
      'Contact', ['contact', 'contact you', 'email', 'talk to the team', 'speak to someone'],
      'Write to contactochronoshield@gmail.com or visit chronoshieldnetworks.com. We are happy to help.',
      'Contato', ['contato', 'entrar em contato', 'falar com a equipe', 'email de contato'],
      'Escreva para contactochronoshield@gmail.com ou visite chronoshieldnetworks.com. Teremos prazer em atender.'],
    ['privacidad',
      'App privacy', ['privacy', 'my data', 'is it safe', 'are you spying on me', 'do you track me', 'trackers'],
      'The app uses no trackers or third-party tracking services, so your information stays yours. The code is open source, so anyone can verify that.',
      'Privacidade do app', ['privacidade', 'meus dados', 'e seguro', 'voces me espionam', 'rastreadores'],
      'O app não usa rastreadores nem serviços de rastreamento de terceiros, para que suas informações continuem sendo suas. O código é aberto, então qualquer pessoa pode conferir.'],
    ['offline',
      'Offline mode', ['offline', 'without internet', 'no internet', 'does it work offline'],
      'Without a connection, the assistant answers from the library stored on your phone, so the basics keep working. Some features, like search or news, do need internet.',
      'Sem conexão', ['offline', 'sem internet', 'funciona sem internet', 'modo offline'],
      'Sem conexão, a assistente responde a partir da biblioteca guardada no seu celular, então o básico continua disponível. Algumas funções, como busca ou notícias, precisam de internet.'],
    ['robo_celular',
      'If your phone is stolen or lost', ['my phone was stolen', 'phone stolen', 'lost my phone', 'what to do if my phone is stolen', 'stolen phone'],
      "I'm sorry that happened. Do this, in order:\n1. Call your carrier: block the SIM and the device (IMEI).\n2. From another device use Find My Device (Google) or Find My (Apple): lock it and, if needed, erase it.\n3. Change your passwords now, starting with your email.\n4. Tell your bank to block cards and payment apps.\n5. File a report with your local authority.\n6. Warn your contacts in case someone pretends to be you.",
      'Se roubarem ou perder o celular', ['roubaram meu celular', 'celular roubado', 'perdi meu celular', 'o que fazer se roubarem meu celular'],
      'Sinto muito que isso tenha acontecido. Faça nesta ordem:\n1. Ligue para sua operadora: bloqueie o chip e o aparelho (IMEI).\n2. De outro dispositivo, use "Encontre meu dispositivo" (Google) ou "Buscar" (Apple): bloqueie e, se precisar, apague os dados.\n3. Troque já suas senhas, começando pelo e-mail.\n4. Avise seu banco para bloquear cartões e apps de pagamento.\n5. Registre um boletim de ocorrência.\n6. Avise seus contatos caso alguém se passe por você.'],
    ['phishing',
      'Phishing and message scams', ['phishing', 'what is phishing', 'smishing', 'vishing', 'scam message', 'fake email', 'fake sms', 'suspicious message', 'suspicious link', 'is this a scam'],
      'Phishing is a trick to make you hand over passwords or data. It arrives by email (phishing), SMS (smishing) or phone call (vishing). Signs: urgency, threats, odd sender, a link that does not match the company. Golden rule: no legitimate company asks for verification codes or passwords. When in doubt, do not tap the link: go to the official site yourself. You can also paste the message here and I will check it.',
      'Phishing e golpes por mensagem', ['phishing', 'o que e phishing', 'smishing', 'vishing', 'golpe por mensagem', 'email falso', 'sms falso', 'mensagem suspeita', 'link suspeito', 'e golpe'],
      'Phishing é um engano para que você entregue senhas ou dados. Chega por e-mail (phishing), SMS (smishing) ou ligação (vishing). Sinais: urgência, ameaças, remetente estranho, link que não combina com a empresa. Regra de ouro: nenhuma empresa legítima pede códigos de verificação nem senhas. Na dúvida, não toque no link: entre você mesmo no site oficial. Você também pode colar a mensagem aqui e eu analiso.'],
    ['sim_swap',
      'SIM swap', ['sim swap', 'sim cloned', 'someone stole my number', 'lost signal suddenly', 'sim hijack'],
      'In a SIM swap a criminal convinces your carrier to move your number to another SIM and receives your SMS codes. Typical sign: you suddenly lose signal. If it happens: call your carrier right away, warn your banks and change passwords. To prevent it: use an authenticator app instead of SMS when possible, ask your carrier for a PIN or lock on SIM changes, and do not share personal data.',
      'Roubo de linha (SIM swap)', ['sim swap', 'clonaram meu chip', 'roubaram meu numero', 'fiquei sem sinal de repente', 'chip clonado'],
      'No SIM swap, um criminoso convence a operadora a passar seu número para outro chip e recebe seus códigos por SMS. Sinal típico: você fica sem sinal de repente. Se acontecer: ligue já para a operadora, avise seus bancos e troque as senhas. Para prevenir: use um app autenticador em vez de SMS quando puder, peça à operadora um PIN ou bloqueio para troca de chip e não compartilhe dados pessoais.'],
    ['contrasenas',
      'Passwords', ['password', 'passwords', 'strong password', 'how to create a password', 'good password', 'password tips', 'password manager'],
      'The essentials:\n• Use long passphrases (four random words beat a short, odd password).\n• Never reuse a password.\n• Store them in a password manager (Bitwarden or KeePass are open source).\n• Turn on two-step verification, preferably with an authenticator app instead of SMS.\n• Never share the codes you receive.',
      'Senhas', ['senha', 'senhas', 'senha forte', 'como criar uma senha', 'dicas de senha', 'gerenciador de senhas'],
      'O essencial:\n• Use frases longas (quatro palavras aleatórias valem mais que uma senha estranha e curta).\n• Não repita a mesma senha em dois sites.\n• Guarde-as em um gerenciador de senhas (Bitwarden e KeePass são de código aberto).\n• Ative a verificação em duas etapas, de preferência com app autenticador e não por SMS.\n• Nunca compartilhe os códigos que você recebe.'],
    ['dos_pasos',
      'Two-step verification (2FA)', ['2fa', 'two factor', 'two-factor', 'two step verification', 'what is 2fa', 'how to enable 2fa', 'authenticator app'],
      'Two-step verification asks for something besides your password, such as a code, so a stolen password alone is not enough. Best: authenticator app or security key. Acceptable: SMS code (better than nothing, but vulnerable to SIM swap). Turn it on first for your email, then bank and social networks. Never share those codes, not even with someone claiming to be support.',
      'Verificação em duas etapas (2FA)', ['2fa', 'duas etapas', 'dois fatores', 'verificacao em duas etapas', 'o que e 2fa', 'como ativar 2fa', 'app autenticador'],
      'A verificação em duas etapas pede algo além da senha, como um código, para que uma senha roubada não baste. Melhor: app autenticador ou chave de segurança. Aceitável: código por SMS (melhor que nada, mas vulnerável ao SIM swap). Ative primeiro no e-mail, depois no banco e nas redes. Nunca compartilhe esses códigos, nem com alguém que diga ser do suporte.'],
    ['ransomware',
      'Ransomware', ['ransomware', 'my files are encrypted', 'ransom', 'data hostage', 'files locked'],
      'Ransomware encrypts your files and demands money to return them. If it happens: disconnect the device from the network immediately, do not pay (there is no guarantee), tell whoever manages your systems, and restore from a backup. Offline backups are your best defense.',
      'Ransomware', ['ransomware', 'meus arquivos foram criptografados', 'resgate', 'sequestro de dados', 'arquivos bloqueados'],
      'O ransomware criptografa seus arquivos e pede dinheiro para devolvê-los. Se acontecer: desconecte o equipamento da rede imediatamente, não pague (não há garantia), avise quem administra seus sistemas e restaure a partir de um backup. Backups offline são sua melhor defesa.'],
    ['backups',
      'Backups', ['backup', 'backups', 'how to back up', 'data backup', 'back up my files'],
      'The 3-2-1 rule: 3 copies of what matters, on 2 different kinds of media, with 1 off-site. Keep at least one copy disconnected from the network so a virus cannot reach it. And test restoring now and then: a backup you never tested is not a guarantee.',
      'Backups (cópias de segurança)', ['backup', 'backups', 'copia de seguranca', 'como fazer backup', 'fazer backup'],
      'A regra 3-2-1: 3 cópias do que importa, em 2 tipos de mídia diferentes, e 1 fora de casa ou do escritório. Mantenha ao menos uma cópia desconectada da rede para que um vírus não a alcance. E teste restaurar de vez em quando: um backup nunca testado não é garantia.'],
    ['vpn',
      'ChronoShieldVPN', ['vpn', 'wireguard', 'chronoshieldvpn', 'tunnel', 'do i need a vpn', 'what is a vpn'],
      'ChronoShieldVPN uses WireGuard, a modern, fast and secure technology. It builds an encrypted tunnel between your device and your network, so nobody in the middle sees what you do. Useful on public Wi-Fi or to reach your network from outside your home. A VPN is not magic: it moves trust to the VPN provider, which is why running your own matters.',
      'ChronoShieldVPN', ['vpn', 'wireguard', 'chronoshieldvpn', 'tunel', 'preciso de vpn', 'o que e vpn'],
      'O ChronoShieldVPN usa WireGuard, tecnologia moderna, rápida e segura. Cria um túnel criptografado entre seu dispositivo e sua rede, e ninguém no meio vê o que você faz. É útil em Wi-Fi público ou para acessar sua rede fora de casa. A VPN não é mágica: ela transfere a confiança ao provedor da VPN, por isso ter a sua própria faz diferença.'],
    ['wifi_casa',
      'Secure home Wi-Fi', ['secure my wifi', 'protect my wifi', 'wifi security', 'router security', 'secure home wifi', 'router password'],
      'For safer Wi-Fi:\n• Change the router default user and password.\n• Use WPA3 or, if unavailable, WPA2.\n• Turn off WPS.\n• Update router firmware.\n• Create a guest network for visitors and smart devices.\n• Do not put your name or address in the network name.',
      'Wi-Fi seguro em casa', ['proteger meu wifi', 'wifi seguro', 'seguranca do roteador', 'senha do roteador', 'proteger o wifi'],
      'Para um Wi-Fi mais seguro:\n• Troque o usuário e a senha de fábrica do roteador.\n• Use WPA3 ou, se não houver, WPA2.\n• Desative o WPS.\n• Atualize o firmware do roteador.\n• Crie uma rede de convidados para visitas e aparelhos inteligentes.\n• Não coloque seu nome nem endereço no nome da rede.'],
    ['wifi_intrusos',
      'Is someone using my Wi-Fi?', ['someone is using my wifi', 'who is on my wifi', 'wifi stolen', 'my wifi is slow', 'wifi intruders'],
      'How to check:\n1. Open your router panel (address and password are usually on its label) and look for "connected devices".\n2. Compare the list with your devices; odd names may be your TV or appliances.\n3. Change the Wi-Fi password to a long, unique one with WPA2/WPA3.\n4. Turn off WPS and update the firmware.\n5. Create a guest network.\nAfter changing the password you will have to reconnect all your devices.',
      'Alguém está usando meu Wi-Fi?', ['alguem usa meu wifi', 'quem esta no meu wifi', 'roubam meu wifi', 'meu wifi esta lento', 'intrusos no wifi'],
      'Como verificar:\n1. Entre no painel do roteador (endereço e senha costumam estar na etiqueta) e procure "dispositivos conectados".\n2. Compare a lista com seus aparelhos; nomes estranhos podem ser a TV ou eletrodomésticos.\n3. Troque a senha do Wi-Fi por uma longa e única, com WPA2/WPA3.\n4. Desative o WPS e atualize o firmware.\n5. Crie uma rede de convidados.\nAo trocar a senha, será preciso reconectar todos os dispositivos.'],
    ['fui_estafado',
      'If you fell for a scam', ['i was scammed', 'i got scammed', 'i fell for a scam', 'they stole my money', 'fraud transfer', 'i sent money to a scammer'],
      "I'm sorry this happened. Act fast:\n1. Call your bank now and ask to block accounts and cards.\n2. Change your passwords from a safe device.\n3. Keep screenshots, numbers and messages as evidence.\n4. Report it to your local authority.\n5. Warn your contacts if your account was used.\nAnyone can fall for a scam: what matters is reacting quickly.",
      'Se você caiu em um golpe', ['fui enganado', 'caí em um golpe', 'cai em um golpe', 'me deram um golpe', 'roubaram meu dinheiro', 'fiz um pix para golpista', 'transferencia fraudulenta'],
      'Sinto muito que isso tenha acontecido. Aja rápido:\n1. Ligue para o seu banco agora e peça para bloquear contas e cartões (se foi Pix, peça o MED, o mecanismo especial de devolução).\n2. Troque suas senhas de um aparelho seguro.\n3. Guarde prints, números e mensagens como prova.\n4. Registre um boletim de ocorrência.\n5. Avise seus contatos se usaram sua conta.\nQualquer pessoa pode cair em um golpe: o importante é reagir logo.'],
    ['extorsion',
      'Online extortion or blackmail', ['sextortion', 'blackmail', 'extortion', 'they threaten to publish', 'someone is blackmailing me'],
      'You are not alone and it is not your fault. Do not pay (they usually keep asking) and do not delete the conversation: it is evidence. Save screenshots and profile details, block and report the account, enable privacy settings and two-step verification, and report it to your local authority. Talk to someone you trust; if minors are involved, get help from an adult and the authorities quickly.',
      'Extorsão ou chantagem online', ['sextorsao', 'chantagem', 'extorsao', 'ameacam publicar', 'estao me chantageando', 'estou sendo extorquido'],
      'Você não está sozinho e a culpa não é sua. Não pague (costumam continuar pedindo) e não apague a conversa: é prova. Guarde prints e dados do perfil, bloqueie e denuncie a conta, ative a privacidade e a verificação em duas etapas, e registre ocorrência. Converse com alguém de confiança; se houver menores, busque ajuda de um adulto e das autoridades logo.'],
    ['deepfake_ia',
      'AI scams (deepfakes, cloned voices)', ['deepfake', 'voice clone', 'cloned voice', 'ai scam', 'fake video call', 'ai voice scam'],
      'Today a few seconds of audio can imitate a voice, and fake videos can be very convincing. Simple defenses: agree on a family code word for emergencies, hang up and call back the usual number, and distrust any urgency that asks for money or codes, even if the voice sounds familiar.',
      'Golpes com inteligência artificial', ['deepfake', 'voz clonada', 'clonagem de voz', 'golpe com ia', 'videochamada falsa'],
      'Hoje, com poucos segundos de áudio é possível imitar uma voz, e existem vídeos falsos muito convincentes. Defesas simples: combinem em família uma palavra-chave para emergências, desligue e ligue de volta para o número de sempre, e desconfie de qualquer urgência que peça dinheiro ou códigos, mesmo que a voz soe familiar.'],
    ['qr_falsos',
      'QR code scams', ['fake qr', 'qr code scam', 'qr scam', 'is this qr safe'],
      'A QR code is just a disguised link. Scammers stick fake QR codes over real ones (parking, menus, ATMs) to send you to pages that steal data. Before opening, check the address your camera shows, be wary if it asks for passwords or unexpected payments, and if the QR looks stuck on top of another, do not scan it.',
      'Golpes com QR code', ['qr falso', 'golpe do qr code', 'golpe com qr', 'esse qr e seguro'],
      'Um QR code é só um link disfarçado. Golpistas colam QR falsos sobre os originais (estacionamentos, cardápios, caixas eletrônicos) para levar você a páginas que roubam dados. Antes de abrir, veja o endereço que a câmera mostra, desconfie se pedir senhas ou pagamentos inesperados e, se o QR parecer colado sobre outro, não escaneie.'],
    ['wifi_publico',
      'Public Wi-Fi', ['public wifi', 'cafe wifi', 'airport wifi', 'free wifi', 'is public wifi safe'],
      'Open Wi-Fi is shared by anyone, and a bad actor could spy or fake the network. Avoid banking or important accounts on it, prefer mobile data, and if you must use it, turn on a VPN. Disable auto-connect to open networks.',
      'Wi-Fi público', ['wifi publico', 'wifi de cafe', 'wifi do aeroporto', 'wifi gratis', 'wifi publico e seguro'],
      'Um Wi-Fi aberto é compartilhado por qualquer pessoa, e alguém mal-intencionado pode espionar ou falsificar a rede. Evite entrar no banco ou em contas importantes, prefira dados móveis e, se precisar usar, ligue uma VPN. Desative a conexão automática a redes abertas.'],
    ['control_parental',
      'Protecting children online', ['parental control', 'protect my kids', 'children online', 'kids and social media', 'child safety online'],
      'Most effective: talk without scolding, so they know they can tell you if something bothers them. Also: private accounts, no sharing of data or location, system parental controls, check each app\'s age rating and agree on screen time. Teach them that no legitimate person asks for intimate photos or secrets.',
      'Cuidar de crianças e adolescentes online', ['controle parental', 'proteger meus filhos', 'criancas na internet', 'filhos e redes sociais'],
      'O mais eficaz é conversar sem bronca, para que saibam que podem contar se algo os incomodar. Além disso: contas privadas, não compartilhar dados nem localização, usar os controles parentais do sistema, conferir a faixa etária de cada app e combinar horários de tela. Ensine que ninguém legítimo pede fotos íntimas nem segredos.'],
    ['compras_seguras',
      'Safe online shopping', ['safe online shopping', 'buy safely online', 'fake store', 'is this store real', 'online shopping scam'],
      'Buy from known stores, type the address yourself instead of using ad links, distrust giveaway prices and anyone asking you to pay outside the platform. Use a virtual card or methods with buyer protection, and save screenshots of the order and the conversation.',
      'Compras online seguras', ['compras seguras', 'comprar online com seguranca', 'loja falsa', 'essa loja e confiavel', 'golpe em compra online'],
      'Compre em lojas conhecidas, digite você mesmo o endereço em vez de usar links de anúncios, desconfie de preços de brinde e de quem pede para pagar fora da plataforma. Use cartão virtual ou meios com proteção ao comprador e guarde prints do pedido e da conversa.'],
    ['cs_cuenta_hackeada',
      'My account was hacked', ['my account was hacked', 'account hacked', 'hacked instagram', 'recover hacked account', 'someone stole my account'],
      '1) Change the password from a trusted device (or use official recovery if you cannot log in); 2) sign out of all sessions; 3) enable two-step verification with an app, not SMS; 4) check recovery email, phone and forwarding rules in case they were changed; 5) warn your contacts through another channel, since they may ask them for money in your name. Do not pay anyone promising to recover it: it is almost always another scam.',
      'Hackearam minha conta', ['hackearam minha conta', 'conta hackeada', 'instagram hackeado', 'recuperar conta hackeada', 'roubaram minha conta'],
      '1) Troque a senha de um dispositivo de confiança (ou use a recuperação oficial se não conseguir entrar); 2) encerre todas as sessões abertas; 3) ative a verificação em duas etapas com app, não por SMS; 4) revise e-mail, telefone de recuperação e regras de encaminhamento caso tenham sido alterados; 5) avise seus contatos por outro meio, pois podem pedir dinheiro em seu nome. Não pague a quem prometa recuperar: quase sempre é outro golpe.'],
    ['cs_ingenieria_social',
      'Social engineering', ['social engineering', 'what is social engineering', 'pretexting', 'how scammers manipulate'],
      'It is manipulating the person, not the machine: attackers use urgency, fear, authority or prizes to make you hand over data or act. It is behind almost every scam. Defense: pause, distrust urgency, and verify through another channel (call the official number yourself).',
      'Engenharia social', ['engenharia social', 'o que e engenharia social', 'pretexting', 'como golpistas manipulam'],
      'É manipular a pessoa, não a máquina: usam urgência, medo, autoridade ou prêmios para que você entregue dados ou faça algo. Está por trás de quase todos os golpes. Defesa: pare um momento, desconfie do que é urgente e verifique por outro canal (ligue você para o número oficial).'],
    ['cs_gestor_contrasenas',
      'Password manager', ['password manager', 'which password manager', 'bitwarden', 'keepass', 'remember so many passwords'],
      'A manager stores long, unique passwords for you and you remember only one master passphrase. Open-source options: Bitwarden and KeePass (KeePassDX on Android). Much safer than reusing a password. Protect the manager with a long passphrase and two-step verification.',
      'Gerenciador de senhas', ['gerenciador de senhas', 'qual gerenciador de senhas', 'bitwarden', 'keepass', 'lembrar tantas senhas'],
      'Um gerenciador guarda senhas longas e únicas por você, e você só lembra uma senha mestra. Opções de código aberto: Bitwarden e KeePass (KeePassDX no Android). É muito mais seguro que reutilizar a mesma senha. Proteja o gerenciador com uma frase longa e verificação em duas etapas.'],
    ['cs_passkeys',
      'Passkeys and security keys', ['passkey', 'passkeys', 'what are passkeys', 'fido2', 'security key', 'yubikey'],
      'A passkey replaces the password with a cryptographic key stored on your device, unlocked by fingerprint or PIN. It cannot be phished because it only works on the real site. Physical keys (like YubiKey) work the same way and are the strongest form of two-step verification.',
      'Passkeys e chaves de segurança', ['passkey', 'passkeys', 'o que sao passkeys', 'fido2', 'chave de seguranca', 'yubikey'],
      'Uma passkey substitui a senha por uma chave criptográfica guardada no seu dispositivo, desbloqueada com digital ou PIN. Não pode ser roubada por phishing porque só funciona no site verdadeiro. Chaves físicas (como YubiKey) funcionam igual e são a forma mais forte de verificação em duas etapas.'],
    ['cifrado',
      'What is encryption', ['what is encryption', 'encryption', 'explain encryption', 'what is mtls'],
      'Encrypting turns your information into code that only someone with the key can read. If someone intercepts the message they only see meaningless symbols. mTLS goes a step further: both ends of the connection identify each other with certificates, so neither can impersonate the other.',
      'O que é criptografia', ['o que e criptografia', 'criptografia', 'explique criptografia', 'o que e mtls'],
      'Criptografar é transformar sua informação em um código que só quem tem a chave consegue ler. Se alguém interceptar a mensagem, vê apenas símbolos sem sentido. O mTLS vai além: as duas pontas da conexão se identificam com certificados, então nenhuma pode se passar pela outra.'],
    ['firewall',
      'What is a firewall', ['what is a firewall', 'firewall', 'what does a firewall do'],
      'A firewall is like a doorman: it checks what tries to enter or leave your network and lets through only what you allowed. It blocks suspicious connections and limits which devices can talk to which. It is a key piece of private networks, at home and in companies.',
      'O que é um firewall', ['o que e um firewall', 'firewall', 'para que serve um firewall'],
      'Um firewall é como um porteiro: confere o que tenta entrar ou sair da sua rede e deixa passar só o que você permitiu. Bloqueia conexões suspeitas e limita quais aparelhos podem falar com quais. É peça-chave das redes privadas, em casa e nas empresas.'],
    ['codigo_abierto',
      'What is open source', ['open source', 'what is open source', 'why is the code open', 'free software'],
      'Open source means the program code is public: anyone can read it, review it and propose improvements. You do not have to trust us blindly: you can check what the app does and that it does not spy on you. That is why CSN publishes the app on GitHub and is preparing it for F-Droid, a store for free apps.',
      'O que é código aberto', ['codigo aberto', 'o que e codigo aberto', 'por que o codigo e aberto', 'software livre'],
      'Código aberto significa que o código do programa é público: qualquer pessoa pode lê-lo, revisá-lo e propor melhorias. Assim você não precisa acreditar às cegas: pode conferir o que o app faz e que ele não espiona. Por isso a CSN publica o app no GitHub e o prepara para o F-Droid, uma loja de apps livres.'],
    ['ia_app',
      'How this assistant works', ['how does this ai work', 'how do you work', 'are you an ai', 'are you a real ai', 'where do you get your information', 'are you chatgpt'],
      "I'm CSN AI. Today I work from a knowledge library stored on your phone (cybersecurity, networking, privacy, CSN platforms) in Spanish, English and Portuguese, and I can also analyze suspicious messages with security rules. I'm not a large language model running on your phone: when I don't know something I say so and suggest related topics or the team's contact.",
      'Como funciona esta assistente', ['como funciona esta ia', 'como voce funciona', 'voce e uma ia', 'voce e chatgpt', 'de onde tira as informacoes'],
      'Sou a CSN IA. Hoje trabalho a partir de uma biblioteca de conhecimento guardada no seu celular (cibersegurança, redes, privacidade, plataformas CSN) em espanhol, inglês e português, e também posso analisar mensagens suspeitas com regras de segurança. Não sou um modelo de linguagem grande rodando no seu celular: quando não sei algo, digo e sugiro temas relacionados ou o contato da equipe.'],
    ['cs_empezar',
      'How to start in cybersecurity', ['how do i start in cybersecurity', 'learn cybersecurity', 'cybersecurity roadmap', 'where to begin cybersecurity', 'cybersecurity career'],
      'A simple path: 1) basic habits (passwords, two-step verification, scams); 2) understand networks (IP, DNS, ports); 3) learn Linux and the terminal; 4) basic cryptography; 5) practice in legal labs like TryHackMe or OverTheWire. Go step by step: 20 minutes a day beats 5 hours on a Sunday. The Chrono Lab tab in this app has a practice terminal and lessons.',
      'Como começar em cibersegurança', ['como comeco em ciberseguranca', 'aprender ciberseguranca', 'roteiro de ciberseguranca', 'por onde comecar ciberseguranca', 'carreira em ciberseguranca'],
      'Um caminho simples: 1) hábitos básicos (senhas, verificação em duas etapas, golpes); 2) entender redes (IP, DNS, portas); 3) aprender Linux e o terminal; 4) criptografia básica; 5) praticar em laboratórios legais como TryHackMe ou OverTheWire. Avance aos poucos: 20 minutos por dia valem mais que 5 horas num domingo. A aba Chrono Lab deste app tem terminal de prática e lições.'],
    ['cs_hacking_etico',
      'Ethical hacking', ['ethical hacking', 'what is a pentest', 'penetration testing', 'how to be an ethical hacker'],
      "It means testing a system's security with the owner's written permission, to find flaws before criminals do. What makes it ethical is authorization and responsible reporting. Practice only on your own equipment or in labs built for it. Attacking systems you do not own is a crime.",
      'Hacking ético', ['hacking etico', 'o que e pentest', 'teste de intrusao', 'como ser hacker etico'],
      'É testar a segurança de um sistema com permissão escrita do dono, para encontrar falhas antes dos criminosos. O que o torna ético é a autorização e o relato responsável. Pratique apenas nos seus equipamentos ou em laboratórios feitos para isso. Atacar sistemas que não são seus é crime.'],
    ['net_dns',
      'What is DNS', ['what is dns', 'dns', 'how does dns work', 'what does dns do'],
      'DNS is the internet phone book: it translates names like example.com into the IP address machines use. When it fails it looks like there is no internet even though you are connected. You can change your router or phone DNS to a private, encrypted one.',
      'O que é DNS', ['o que e dns', 'dns', 'como funciona o dns', 'para que serve o dns'],
      'O DNS é a lista telefônica da internet: traduz nomes como exemplo.com para o IP que as máquinas usam. Quando falha, parece que não há internet mesmo com conexão. Você pode mudar o DNS do roteador ou do celular para um privado e criptografado.'],
    ['net_ip',
      'What is an IP address', ['what is an ip address', 'ip address', 'public vs private ip', 'what is my ip'],
      'It is the number that identifies a device on a network, like a house address. The public IP is what the internet sees (your router\'s); the private one (like 192.168.1.20) exists only inside your network. Your provider may change the public one now and then.',
      'O que é um endereço IP', ['o que e um ip', 'endereco ip', 'ip publico e privado', 'qual e meu ip'],
      'É o número que identifica um dispositivo em uma rede, como o endereço de uma casa. O IP público é o que a internet vê (o do seu roteador); o privado (como 192.168.1.20) só existe dentro da sua rede. Seu provedor pode trocar o público de vez em quando.'],
    ['adultos_mayores',
      'Protecting older adults', ['protect my parents', 'elderly scams', 'grandparents scams', 'older adults online', 'my parents fall for scams'],
      'Older adults are frequent targets of phone and message scams. What helps most: go over the "it\'s me, your son or granddaughter" scam with them, agree on a family code word, enable bank alerts on your phone too, and the golden rule: before sending money or giving a code, check with a family member.',
      'Proteger os idosos', ['proteger meus pais', 'golpes contra idosos', 'avos e golpes', 'meus pais caem em golpes', 'idosos online'],
      'Os idosos são alvo frequente de golpes por ligação e mensagem. O que mais ajuda: revisar com eles o golpe do "sou seu filho ou neto", combinar uma palavra-chave familiar, ativar os alertas do banco também no seu celular e a regra de ouro: antes de transferir dinheiro ou dar um código, consultar um familiar.'],
    ['que_hacer_infectado',
      'What to do if infected', ['i have a virus', 'my phone is infected', 'how to remove a virus', 'malware on my phone', 'i got infected'],
      'Steps, in order:\n1. Put the device in airplane mode.\n2. From another device, change your email and bank passwords and enable two-step verification.\n3. Uninstall suspicious apps (in safe mode if needed).\n4. Update the system and run a trusted antivirus.\n5. If it persists, back up what matters and factory reset.\n6. If banking data was exposed, tell your bank right away.\nNeed help? contactochronoshield@gmail.com.',
      'O que fazer se infectou', ['tenho virus', 'meu celular esta infectado', 'como remover virus', 'malware no celular', 'fui infectado'],
      'Passos em ordem:\n1. Coloque o aparelho em modo avião.\n2. De outro dispositivo, troque as senhas de e-mail e banco e ative a verificação em duas etapas.\n3. Desinstale apps suspeitos (em modo seguro se não deixar).\n4. Atualize o sistema e rode um antivírus confiável.\n5. Se persistir, faça backup do importante e restaure de fábrica.\n6. Se houve dados do banco, avise-o logo.\nPrecisa de ajuda? contactochronoshield@gmail.com.'],
    ['escudo_analizar',
      'Analyze a suspicious message', ['analyze this message', 'check this message', 'is this message a scam', 'scam analyzer', 'analyze suspicious message'],
      'Paste the message in the chat, or write "analyze this message:" followed by the text. I check it with security rules for urgency, threats, money requests, lookalike links and impersonation, and tell you if it looks risky and what to do. It runs on your phone: the text is not sent to any server. It is not infallible: if in doubt, call the official number of your bank or company.',
      'Analisar uma mensagem suspeita', ['analisar esta mensagem', 'verificar esta mensagem', 'essa mensagem e golpe', 'analisador de golpes', 'analisar mensagem suspeita'],
      'Cole a mensagem no chat, ou escreva "analise esta mensagem:" seguido do texto. Eu verifico com regras de segurança: urgência, ameaças, pedidos de dinheiro, links parecidos e falsa identidade, e digo se parece arriscada e o que fazer. Roda no seu celular: o texto não é enviado a nenhum servidor. Não é infalível: na dúvida, ligue para o número oficial do seu banco ou empresa.'],
    ['gracias',
      'Thanks', ['thanks', 'thank you', 'thx', 'great thanks'],
      "You're welcome! I'm here to help.",
      'Obrigado', ['obrigado', 'obrigada', 'valeu', 'muito obrigado'],
      'De nada! Estou aqui para ajudar.']
  ];

  var UI = {
    en: {
      no: "I don't have a complete answer for that in my offline library yet. I can help with cybersecurity (scams, passwords, phones, Wi-Fi), networking, privacy and digital sovereignty. Try one of these topics, or write to contactochronoshield@gmail.com.",
      soloEs: 'This topic is only available in Spanish for now:',
      pensando: 'CSN AI is thinking…',
      brain: 'Network Brain is not available. Continuing with the local engine.',
      nombre: "Hello! I'm the Chrono Shield assistant. Before we start, what should I call you? (It is only stored on your phone; you can skip it.)",
      local: 'Local guidance (offline):'
    },
    pt: {
      no: 'Ainda não tenho uma resposta completa sobre isso na minha biblioteca offline. Posso ajudar com cibersegurança (golpes, senhas, celular, Wi-Fi), redes, privacidade e soberania digital. Experimente um destes temas, ou escreva para contactochronoshield@gmail.com.',
      soloEs: 'Este tema por enquanto só está disponível em espanhol:',
      pensando: 'A CSN IA está pensando…',
      brain: 'O Network Brain não está disponível. Continuo com o motor local.',
      nombre: 'Olá! Sou a assistente da Chrono Shield. Antes de começar, como posso te chamar? (Fica salvo só no seu celular; se preferir não dizer, tudo bem.)',
      local: 'Orientação local (offline):'
    }
  };

  var STOP = {
    en: 'the a an is are to of and or in on for with my me i you it this that what how do does can please tell about'.split(' '),
    pt: 'o a os as um uma de do da dos das e ou em no na para com meu minha me eu voce isso que como qual posso pode por favor sobre'.split(' ')
  };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function toks(s, L) {
    return norm(s).split(' ').filter(function (w) { return w && STOP[L].indexOf(w) < 0; });
  }
  function lev(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) m[i] = [i];
    for (j = 1; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }
  function close(a, b) {
    if (a === b) return true;
    return a.length >= 5 && b.length >= 5 && lev(a, b) <= 1;
  }

  var DATA = { en: [], pt: [] };
  T.forEach(function (r) {
    DATA.en.push({ id: r[0], titulo: r[1], claves: r[2], respuesta: r[3] });
    DATA.pt.push({ id: r[0], titulo: r[4], claves: r[5], respuesta: r[6] });
  });

  function puntuar(e, qn, qt, L) {
    var score = 0, mejor = 0;
    e.claves.forEach(function (k) {
      var kn = norm(k);
      if (!kn) return;
      if ((' ' + qn + ' ').indexOf(' ' + kn + ' ') >= 0) { var s = 10 + kn.length / 10; score += s; if (s > mejor) mejor = s; return; }
      var kt = toks(kn, L);
      if (!kt.length) return;
      var hit = 0;
      kt.forEach(function (w) { if (qt.some(function (q) { return close(q, w); })) hit++; });
      var ratio = hit / kt.length;
      if (hit && ratio >= 0.7 && kt.length >= 2) { var s2 = ratio * 6; score += s2; if (s2 > mejor) mejor = s2; }
    });
    return mejor + Math.min(2, 0.1 * (score - mejor));
  }

  function buscar(texto, L) {
    var qn = norm(texto), qt = toks(texto, L);
    return DATA[L].map(function (e) { return { e: e, s: puntuar(e, qn, qt, L) }; })
      .sort(function (a, b) { return b.s - a.s; });
  }

  /* Detección: usa la de CSNIdioma si existe, más pistas propias para en/pt */
  var PT = /\b(golpes?|mensagem|mensagens|senhas?|roteador|proteger|enganado|ajudar|aprender|segura|seguro|funciona)\b(?=.*\b(o|a|os|as|de|do|da|meu|minha|se|um|uma|por|para)\b)|\bcomo (funciona|proteger|criar|saber|posso) (o|a|os|as|meu|minha|um|uma|se)\b|(^|\s)(é|são)(\s|$|[?.,!])|\b(o que é|qual é|quem é|para que serve)\b|\b(voce|você|obrigad[oa]|preciso|quero|nao|não|como faco|o que|meu|minha|celular|golpe|senha|roubaram|ola|olá|bom dia|boa tarde|boa noite|ajuda|estou|tenho|fui|uma|para que)\b|[ãõç]/;
  var ES = /\b(hola|quiero|necesito|puedes|gracias|c[oó]mo|qu[eé]|mi|tu|tengo|estafa|contrase[nñ]a|celular|ayuda|buenas|robaron|cu[aá]l|cu[aá]ndo|d[oó]nde|el|los|las|del|est[aá]|una|con|es|porque|pero|clima|dime|explica)\b|[¿¡ñ]/;
  var EN = /\b(the|what|how|why|when|where|which|is|are|can|could|do|does|i|my|you|please|thanks|hello|hi|hey|need|want|help|scam|password|phone|stolen|hacked|account|safe|should)\b/;
  function detectar(s) {
    var t = String(s || '').toLowerCase();
    if (!t.trim()) return '';
    if (/[¿¡ñ]/.test(t)) return 'es';
    if (PT.test(t) && !/\b(the|what|how|my|you)\b/.test(t)) return 'pt';
    if (ES.test(t)) return 'es';
    if (EN.test(t)) return 'en';
    return '';
  }

  var estado = { lang: 'es' };
  function langDe(t) {
    /* Con la biblioteca de libros el idioma se decide por cada mensaje (sin "pegarse" al anterior) */
    if (window.CSNLibros && String(t || '').trim()) { estado.lang = window.CSNLibros.idioma(t); return estado.lang; }
    var d = detectar(t);
    if (d) estado.lang = d;
    return estado.lang;
  }

  function sugerencias(L) {
    return ['phishing', 'contrasenas', 'wifi_casa', 'robo_celular']
      .map(function (id) { return DATA[L].filter(function (e) { return e.id === id; })[0]; })
      .filter(Boolean);
  }

  /* Devuelve texto para en/pt, o null si el idioma es es */
  var MARCAS = /\b(wireguard|mikrotik|sentinel|chronoos|chronoguardians?|onion|mesh|termux|github|f-droid|chrono|csn|tor|nmap|wireshark)\b/i;
  function responder(raw, L) {
    if (L !== 'en' && L !== 'pt') return null;
    var r = buscar(raw, L);
    if (r.length && r[0].s >= 4) return { texto: r[0].e.respuesta, titulos: [], encontrado: true };
    var es = null;
    try { es = window.CSNBiblioteca && window.CSNBiblioteca.responder(raw); } catch (e) {}
    if (es && es.encontrado && MARCAS.test(raw)) return { texto: UI[L].soloEs + '\n\n' + es.texto, titulos: [] };
    var sug = r.filter(function (x) { return x.s > 0; }).slice(0, 3).map(function (x) { return x.e; });
    if (!sug.length) sug = sugerencias(L);
    return { texto: UI[L].no, titulos: sug };
  }

  function chips(L, lista) {
    var M = document.getElementById('msgs');
    if (!M || !lista || !lista.length) return;
    var box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px';
    lista.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = e.titulo;
      b.style.cssText = 'border:1px solid #cbd5e1;background:#fff;color:#1e293b;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer';
      b.onclick = function () { box.remove(); window.add(e.titulo, 'usr'); setTimeout(function () { window.add(e.respuesta, 'bot'); }, 150); };
      box.appendChild(b);
    });
    M.appendChild(box);
    M.scrollTop = M.scrollHeight;
  }

  /* ---- enganches ---- */
  var prevReply = window.reply, prevLocal = window.localAsk, prevAdd = window.add;

  if (typeof prevReply === 'function') {
    window.reply = function (raw) {
      var L = langDe(raw), r = responder(raw, L);
      return r ? r.texto : prevReply(raw);
    };
  }
  window.localAsk = function (t) {
    var L = langDe(t), r = responder(t, L);
    if (!r) return typeof prevLocal === 'function' ? prevLocal(t) : null;
    setTimeout(function () { window.add(r.texto, 'bot'); chips(L, r.titulos); }, 180);
  };

  /* Traduce los mensajes del sistema del chat y recuerda el idioma del usuario */
  var SYS = [
    [/^CSN IA est[aá] pensando/, 'pensando'],
    [/^Chrono Network Brain no est[aá] disponible/, 'brain'],
    [/^¡Hola! Soy el asistente de Chrono Shield\. Antes de empezar/, 'nombre']
  ];
  if (typeof prevAdd === 'function') {
    window.add = function (t, c) {
      var L = estado.lang;
      if (c === 'usr') L = langDe(t);
      else if (c === 'bot' && (L === 'en' || L === 'pt')) {
        var s = String(t);
        if (/Consejo de hoy:/.test(s)) return;
        for (var i = 0; i < SYS.length; i++) if (SYS[i][0].test(s)) { t = UI[L][SYS[i][1]]; break; }
        if (/^Orientaci[oó]n local \(sin conexi[oó]n al Network Brain\):\n/.test(s)) t = s.replace(/^Orientaci[oó]n local \(sin conexi[oó]n al Network Brain\):\n/, UI[L].local + '\n');
      }
      return prevAdd(t, c);
    };
    window.add.__csn18n = true;
  }


  /* ---- Híbrido: biblioteca primero (rápida, sin costo, sin internet); IA en línea solo para lo demás ---- */
  /* Español: solo es "seguro" si una clave completa de la biblioteca aparece tal cual en la pregunta */
  function claveExacta(t) {
    var res = window.CSNBiblioteca && window.CSNBiblioteca.responder(t);
    if (!res || !res.encontrado) return false;
    var e = (window.CSN_BIBLIOTECA || []).filter(function (x) { return x.id === res.id; })[0];
    if (!e) return true;
    var q = ' ' + norm(t) + ' ';
    return (e.claves || []).some(function (k) { var kn = norm(k); return kn.length >= 4 && q.indexOf(' ' + kn + ' ') >= 0; });
  }
  var prevAsk = window.ask;
  if (typeof prevAsk === 'function') {
    window.ask = function (t) {
      var online = window.ChronoNetworkBrain && typeof window.ChronoNetworkBrain.chat === 'function';
      if (online) {
        var L = langDe(t), seguro = false;
        try {
          if (window.CSNCerebro && window.CSNCerebro.confianza(t) >= 0.8) seguro = true;
          else if (L === 'es') seguro = claveExacta(t);
          else { var r = responder(t, L); seguro = !!(r && r.encontrado); }
        } catch (e) { seguro = false; }
        if (seguro) { window.add(t, 'usr'); return window.localAsk(t); }
      }
      if (online) {
        try {
          if (!localStorage.getItem('csn_ia_aviso')) {
            localStorage.setItem('csn_ia_aviso', '1');
            var AV = {
              es: 'Aviso de privacidad: lo que no está en mi biblioteca local se consulta al servidor de CSN para poder responderte. Se envía solo tu pregunta y los últimos mensajes de esta conversación. Los mensajes que analizo como posible estafa nunca se envían.',
              en: 'Privacy notice: anything not in my local library is sent to the CSN server so I can answer. Only your question and the latest messages of this chat are sent. Messages I analyze as possible scams are never sent.',
              pt: 'Aviso de privacidade: o que não está na minha biblioteca local é consultado no servidor da CSN para poder responder. Só são enviados sua pergunta e as últimas mensagens desta conversa. As mensagens que analiso como possível golpe nunca são enviadas.'
            };
            window.add(AV[langDe(t)] || AV.es, 'bot');
          }
        } catch (e) {}
      }
      return prevAsk(t);
    };
  }

  window.CSNIdiomas = { detectar: detectar, responder: responder, idioma: function () { return estado.lang; }, _datos: DATA };
})();
