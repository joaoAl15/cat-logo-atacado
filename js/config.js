// Ligação com o banco de dados. Vazio = só a demonstração funciona.
// Pegue os dois valores no Supabase, em Project Settings > API.
// Use SEMPRE a chave pública (publishable / anon). Nunca coloque aqui a chave secreta (service_role).
const CONFIG = {
  url: '',    // ex.: https://abcdefgh.supabase.co
  chave: '',  // ex.: sb_publishable_...
  linkCurto: false,  // true só com o site no Cloudflare Pages pelo GitHub: usa seusite.com/l/nome-da-loja
};

// Quem vende o catálogo (aparece só na apresentação).
const VENDEDOR = { nome: 'Tokanu', zap: '5563992153978' };
