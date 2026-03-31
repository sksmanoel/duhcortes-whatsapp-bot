import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import qrcode from 'qrcode-terminal'

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')

  const sock = makeWASocket({
    auth: state
  })

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update

    // 👇 AQUI GERAMOS O QR MANUALMENTE
    if (qr) {
      console.log('📱 Escaneie o QR abaixo:')
      qrcode.generate(qr, { small: true })
    }

    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error instanceof Boom) 
        ? lastDisconnect.error.output.statusCode 
        : 0

      const shouldReconnect = statusCode !== DisconnectReason.loggedOut

      console.log(`❌ Conexão fechada. Motivo: ${statusCode}`)
      
      if (statusCode === DisconnectReason.loggedOut) {
        console.log('⚠️ Sessão finalizada. Por favor, apague a pasta "auth" e escaneie o QR Code novamente.')
      }

      console.log('🔄 Reconectando...', shouldReconnect)

      if (shouldReconnect) {
        startBot()
      }
    } else if (connection === 'open') {
      console.log('✅ BOT CONECTADO AO WHATSAPP')
    }
  })

  sock.ev.on('creds.update', saveCreds)
}

startBot()