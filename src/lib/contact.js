export const SOLAR_WALLET_URL = 'https://sun-wallet.vercel.app/';

// Not wa.me: that address turns emojis into broken characters before it opens the chat
export const whatsappLink = (text) =>
  `https://api.whatsapp.com/send?phone=923442441880&text=${encodeURIComponent(text)}`;

export const QUOTE_LINK = whatsappLink(
  'Hi! I am interested in SunSpark Solar Solution. Can I get a quote?'
);
