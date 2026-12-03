// Сайт-поздравление: единый файл JavaScript
document.addEventListener("DOMContentLoaded", () => {
  // Вкладки поздравлений
  const tabs = document.querySelectorAll(".tab");
  const tabContents = document.querySelectorAll(".tab-content");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((item) => item.classList.remove("active"));
      tabContents.forEach((item) => item.classList.remove("active"));

      tab.classList.add("active");
      const target = document.getElementById(tab.dataset.tab);
      if (target) target.classList.add("active");
    });
  });

  // Галерея: 13 фото, по 4 на странице
  const photoGrid = document.getElementById("photoGrid");
  const prevPhotos = document.getElementById("prevPhotos");
  const nextPhotos = document.getElementById("nextPhotos");
  const pageIndicator = document.getElementById("pageIndicator");

  const totalPhotos = 13;
  const perPage = 4;
  const totalPages = Math.ceil(totalPhotos / perPage);
  let currentPage = 0;

  function renderPhotos() {
    photoGrid.replaceChildren();

    const first = currentPage * perPage + 1;
    const last = Math.min(first + perPage - 1, totalPhotos);

    for (let i = first; i <= last; i++) {
      const card = document.createElement("div");
      card.className = "photo-card";

      const placeholder = document.createElement("div");
      placeholder.className = "photo-placeholder";
      placeholder.textContent = `Фотка ${i}`;

      const image = document.createElement("img");
      image.className = "photo-image";
      image.src = `photos/photo-${i}.jpg`;
      image.alt = `Фотография ${i}`;
      image.onerror = () => {
        image.remove();
        if (!card.contains(placeholder)) card.prepend(placeholder);
      };

      const number = document.createElement("span");
      number.textContent = String(i).padStart(2, "0");

      card.append(placeholder, number);
      image.onload = () => placeholder.replaceWith(image);
      photoGrid.append(card);
    }

    pageIndicator.textContent = `${currentPage + 1} / ${totalPages}`;
    prevPhotos.disabled = currentPage === 0;
    nextPhotos.disabled = currentPage === totalPages - 1;
    nextPhotos.textContent = currentPage === totalPages - 1
      ? "Это все фотографии"
      : "Следующие фотографии →";
  }

  nextPhotos.addEventListener("click", () => {
    if (currentPage < totalPages - 1) {
      currentPage++;
      renderPhotos();
    }
  });

  prevPhotos.addEventListener("click", () => {
    if (currentPage > 0) {
      currentPage--;
      renderPhotos();
    }
  });

  renderPhotos();

  // Конверт и QR-модальное окно
  const qrModal = document.getElementById("qrModal");
  document.getElementById("openEnvelope").addEventListener("click", () => {
    qrModal.classList.add("show");
  });
  document.getElementById("closeModal").addEventListener("click", () => {
    qrModal.classList.remove("show");
  });
  qrModal.addEventListener("click", (event) => {
    if (event.target === qrModal) qrModal.classList.remove("show");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") qrModal.classList.remove("show");
  });

  // Громкость YouTube
  const volume = document.getElementById("volume");
  const volumeValue = document.getElementById("volumeValue");
  volume.addEventListener("input", () => {
    volumeValue.textContent = `${volume.value}%`;
    if (window.musicPlayerReady && window.musicPlayer) {
      window.musicPlayer.setVolume(Number(volume.value));
    }
  });

  // Конфетти
  const confettiContainer = document.getElementById("confetti");
  const symbols = ["🎉", "✨", "💗", "🌸", "🎊", "⭐"];
  function createConfetti() {
    const item = document.createElement("div");
    item.className = "confetti";
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    item.style.left = `${Math.random() * 100}vw`;
    item.style.fontSize = `${Math.random() * 15 + 12}px`;
    item.style.animationDuration = `${Math.random() * 4 + 4}s`;
    confettiContainer.append(item);
    setTimeout(() => item.remove(), 8500);
  }
  setInterval(createConfetti, 700);

  // Плавная прокрутка для ссылок-якорей
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
});

// YouTube API вызывает эту функцию после загрузки своего скрипта
window.musicPlayer = null;
window.musicPlayerReady = false;

window.onYouTubeIframeAPIReady = function () {
  const playButton = document.getElementById("playButton");
  const volume = document.getElementById("volume");
  if (!playButton || !window.YT) return;

  let playing = false;
  playButton.disabled = true;
  playButton.textContent = "Загрузка плеера...";

  window.musicPlayer = new YT.Player("youtubePlayer", {
    videoId: "oZYK7PaZTUE",
    playerVars: { autoplay: 0, controls: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: (event) => {
        window.musicPlayerReady = true;
        event.target.setVolume(Number(volume.value));
        playButton.disabled = false;
        playButton.textContent = "▶ Включить музыку";
      },
      onStateChange: (event) => {
        if (event.data === YT.PlayerState.PLAYING) {
          playing = true;
          playButton.textContent = "⏸ Поставить на паузу";
        } else if (
          event.data === YT.PlayerState.PAUSED ||
          event.data === YT.PlayerState.ENDED
        ) {
          playing = false;
          playButton.textContent = "▶ Включить музыку";
        }
      }
    }
  });

  playButton.addEventListener("click", () => {
    if (!window.musicPlayerReady || !window.musicPlayer) return;
    if (playing) window.musicPlayer.pauseVideo();
    else window.musicPlayer.playVideo();
  });
};
