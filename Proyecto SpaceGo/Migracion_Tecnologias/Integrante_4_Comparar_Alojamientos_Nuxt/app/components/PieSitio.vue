<script setup lang="ts">
const logoUrl = `${useRuntimeConfig().app.baseURL}Imagenes/logo-cuarto.png`
</script>

<template>
  <footer class="footer">
    <div class="footer-container container">
      <div class="footer-box">
        <div class="footer-logo">
          <img :src="logoUrl" alt="Logo SpaceGo">
        </div>
        <p>Una plataforma pensada para ayudarte a encontrar el espacio que necesitas.</p>
      </div>

      <div class="footer-box">
        <h3>Información</h3>
        <p>SpaceGo es una plataforma creada para facilitar la búsqueda de espacios de alojamiento de manera sencilla, clara y práctica.</p>
        <p>Conectamos a personas que buscan un lugar donde vivir con propietarios que desean publicar sus espacios.</p>
      </div>

      <div class="footer-box">
        <h3>Páginas</h3>
        <ul>
          <li><a href="/">Inicio</a></li>
          <li><a href="/buscar">Buscar alojamiento</a></li>
          <li><a href="/publicar">Publicar alojamiento</a></li>
          <li><a href="/favoritos">Favoritos</a></li>
          <li><a href="/mi-perfil">Mi perfil</a></li>
          <li><a href="/administrar-publicaciones">Administrar publicaciones</a></li>
          <li><a href="/centro-ayuda">Centro de ayuda</a></li>
          <li><a class="pagina-activa" href="/comparar-alojamientos/">Comparar alojamientos</a></li>
          <li><a href="/mis-solicitudes">Mis solicitudes</a></li>
        </ul>
      </div>

      <div class="footer-box">
        <h3>Contacto</h3>
        <p><i class="fa-solid fa-phone"></i> +51 987 654 321</p>
        <p><i class="fa-solid fa-envelope"></i> contacto@spacego.pe</p>
        <p><i class="fa-solid fa-location-dot"></i> Perú</p>
        <div class="redes">
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook"></i></a>
          <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
          <a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 SpaceGo - Todos los derechos reservados</p>
    </div>
  </footer>
</template>
