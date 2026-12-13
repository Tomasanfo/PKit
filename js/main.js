/* Sitio público: carga data/content.json y dibuja la página. */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await Site.load();
    document.title = Site.data.meta.title;
    Site.mount();
  } catch (e) {
    console.error('Error al iniciar el sitio:', e);
    document.getElementById('app').innerHTML = '<p style="padding:40px">No se pudo mostrar el contenido. Probá recargar en unos minutos.</p>';
  }
});
