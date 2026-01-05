(function () {
  const mediaLinks = new Set();

  // Lista de parámetros que vamos a ignorar
  const ignoredParams = ['bytestart', 'byteend', 'range'];

  // Función para verificar si es imagen o video
  function isMediaUrl(url) {
    return /\.(jpg|jpeg|png|gif|webp|svg|mp4|webm|mov|avi|mkv)(\?.*)?$/i.test(url);
  }

  // Limpia parámetros ignorados de la URL
  function normalizeUrl(rawUrl) {
    try {
      const url = new URL(rawUrl);
      ignoredParams.forEach(param => url.searchParams.delete(param));
      return url.toString();
    } catch (e) {
      // Si no es una URL válida, solo la devolvemos tal cual
      return rawUrl;
    }
  }

  // Interceptar fetch
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const rawUrl = args[0];
    if (typeof rawUrl === 'string' && isMediaUrl(rawUrl)) {
      const cleanUrl = normalizeUrl(rawUrl);
      if (!mediaLinks.has(cleanUrl)) {
        mediaLinks.add(cleanUrl);
        console.log('[fetch] Media URL added:', cleanUrl);
      }
    }
    return originalFetch.apply(this, args);
  };

  // Interceptar XMLHttpRequest
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, rawUrl, ...rest) {
    if (typeof rawUrl === 'string' && isMediaUrl(rawUrl)) {
      const cleanUrl = normalizeUrl(rawUrl);
      if (!mediaLinks.has(cleanUrl)) {
        mediaLinks.add(cleanUrl);
        console.log('[XHR] Media URL added:', cleanUrl);
      }
    }
    return originalOpen.call(this, method, rawUrl, ...rest);
  };

  // Exponer para la consola
  window.__mediaLinks__ = mediaLinks;

  console.log('Interceptores activos (fetch y XHR). Los enlaces están en `window.__mediaLinks__`');
})();
