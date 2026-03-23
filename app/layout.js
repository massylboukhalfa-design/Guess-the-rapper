import './globals.css'

export const metadata = {
  title: 'Guess the Rapper',
  description: 'Qui connaît le mieux le rap ? Joue en duel !',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
