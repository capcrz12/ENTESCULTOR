const nodemailer = require('nodemailer')

// Cuenta de Gmail desde la que salen los correos de la web
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

// correo: { to, subject, text… }, como en nodemailer. Falla si no se ha podido enviar.
const enviarCorreo = (correo) => transporter.sendMail({ from: process.env.EMAIL_USER, ...correo })

module.exports = { enviarCorreo }
