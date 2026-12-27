import './globals.css';
import Script from 'next/script';

const DEFAULT_AGENT_ID = 'agt_3bd12c579b510c5debf0c9c9';
const configuredAgentId = (process.env.NEXT_PUBLIC_CHATTERMATE_AGENT_ID || '').trim();
const chatterMateAgentId = /^agt_[a-zA-Z0-9_-]+$/.test(configuredAgentId)
  ? configuredAgentId
  : DEFAULT_AGENT_ID;

export const metadata = {
  title: 'Shopmate',
  description: 'A warm orange shop for audio, home and everyday carry.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,680&family=Outfit:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Script
          src="https://chattermate.ai/widget/v1/loader.js"
          data-agent={chatterMateAgentId}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
