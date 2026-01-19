const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const qrcode = require('qrcode-terminal')

async function startZidiiBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info')
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const m = messages[0]
        if (!m.message || m.key.fromMe) return

        const msgText = m.message.conversation || m.message.extendedTextMessage?.text || ""
        const from = m.key.remoteJid

        // 1. TEST COMMAND
        if (msgText === '.test') {
            await sock.sendMessage(from, { text: 'Zidii Bot is Online! ✅' }, { quoted: m })
        }

        // 2. MENU COMMAND WITH PIC
        if (msgText === '.menu') {
            await sock.sendMessage(from, { 
                image: { url: 'https://picsum.photos/500' }, // Ye ek random test image hai
                caption: '*MR D-XNT ZIDII MENU*\n\n1. .test\n2. .menu' 
            }, { quoted: m })
        }
    })
}

startZidiiBot()
