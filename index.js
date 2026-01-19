const { default: makeWASocket, useMultiFileAuthState, delay, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys')
const pino = require('pino')
const readline = require('readline')

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (text) => new Promise((resolve) => rl.question(text, resolve))

async function startZidiiBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info')
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ["Ubuntu", "Chrome", "20.0.04"] // Zaroori: Pairing code ke liye browser info chahiye
    })

    // Pairing Code Logic
    if (!sock.authState.creds.registered) {
        const phoneNumber = await question('Apna WhatsApp number daalein (Country code ke sath, e.g., 92300xxxxxxx): ')
        const code = await sock.requestPairingCode(phoneNumber.trim())
        console.log(`\nAPKA PAIRING CODE YEH HAI: ${code}\n`)
    }

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return
        const msgText = m.message.conversation || m.message.extendedTextMessage?.text || ""
        const from = m.key.remoteJid

        if (msgText === '.test') {
            await sock.sendMessage(from, { text: 'Zidii Bot is Online! ✅' }, { quoted: m })
        }
        if (msgText === '.menu') {
            await sock.sendMessage(from, { 
                image: { url: 'https://picsum.photos/500' },
                caption: '*MR D-XNT ZIDII MENU*\n\n1. .test\n2. .menu' 
            }, { quoted: m })
        }
    })
}

startZidiiBot()
