// visitor counts (Vercel Web Analytics); the part after # holds a shared diary, so it is cut off before anything is sent
window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
window.va('beforeSend',e=>({...e,url:e.url.split('#')[0]}));
