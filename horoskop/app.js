document.addEventListener("DOMContentLoaded", function () {
  const langButtons = document.querySelectorAll(".lang-btn");
  const currentLang = localStorage.getItem("language") || "sr";
  const isLoggedIn = sessionStorage.getItem("isLoggedIn") === "true";
  const loginWarning = document.getElementById("login-warning");
  const zodiacCards = document.querySelectorAll(".zodiac-card");
  const modal = document.getElementById("horoscope-modal");
  const closeModal = document.querySelector(".close-modal");
  const modalOverlay = document.querySelector(".modal-overlay");

  setLanguage(currentLang);

  setupNavigation(isLoggedIn);

  langButtons.forEach((btn) => {
    if (btn.dataset.lang === currentLang) {
      btn.classList.add("active");
    }

    btn.addEventListener("click", function () {
      const lang = this.dataset.lang;
      setLanguage(lang);

      langButtons.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");

      localStorage.setItem("language", lang);
    });
  });

  if (!isLoggedIn) {
    loginWarning.classList.remove("hidden");
    zodiacCards.forEach((card) => {
      card.style.opacity = "0.5";
      card.style.pointerEvents = "none";
    });
  } else {
    loginWarning.classList.add("hidden");
    zodiacCards.forEach((card) => {
      card.style.opacity = "1";
      card.style.pointerEvents = "auto";

      const readBtn = card.querySelector(".read-btn");
      readBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        const sign = card.dataset.sign;
        fetchHoroscope(sign);
      });
    });
  }

  closeModal.addEventListener("click", hideModal);
  modalOverlay.addEventListener("click", hideModal);

  const signMapping = {
    aries: "Ovan",
    taurus: "Bik",
    gemini: "Blizanci",
    cancer: "Rak",
    leo: "Lav",
    virgo: "Devica",
    libra: "Vaga",
    scorpio: "Škorpija",
    sagittarius: "Strelac",
    capricorn: "Jarac",
    aquarius: "Vodolija",
    pisces: "Ribe",
  };

  const signIcons = {
    aries: "♈",
    taurus: "♉",
    gemini: "♊",
    cancer: "♋",
    leo: "♌",
    virgo: "♍",
    libra: "♎",
    scorpio: "♏",
    sagittarius: "♐",
    capricorn: "♑",
    aquarius: "♒",
    pisces: "♓",
  };

  async function fetchHoroscope(sign) {
    const lang = localStorage.getItem("language") || "sr";
    const signName = translations[lang][sign] || sign;
    const serbianSign = signMapping[sign];

    document.getElementById("modal-icon").textContent = signIcons[sign];
    document.getElementById("modal-title").textContent = signName;
    document.getElementById("modal-text").textContent =
      lang === "sr" ? "Učitavanje horoskopa..." : "Loading horoscope...";

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    try {
      const response = await fetch(
        `https://vebdizajn-4.onrender.com/api/vebdizajn/horoskop?znak=${serbianSign}`,
      );
      if (!response.ok) {
        throw new Error("API error");
      }

      const data = await response.json();

      if (data && data.poruka) {
        document.getElementById("modal-text").textContent = data.poruka;
      } else {
        throw new Error("No data");
      }
    } catch (error) {
      console.error("Error fetching horoscope:", error);
      document.getElementById("modal-text").textContent =
        lang === "sr"
          ? "Greška pri učitavanju horoskopa. Molimo pokušajte ponovo."
          : "Error loading horoscope. Please try again.";
    }
  }

  function hideModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "auto";
  }

  function setupNavigation(loggedIn) {
    const loginLink = document.querySelector('a[data-translate="navLogin"]');

    if (loggedIn) {
      loginLink.dataset.translate = "logoutLabel";
      loginLink.href = "#";
      loginLink.classList.add("logout-link");

      // const currentLang = localStorage.getItem("language") || "sr";
      loginLink.textContent = translations[currentLang]["logoutLabel"];

      loginLink.addEventListener("click", function (e) {
        e.preventDefault();
        logout();
      });
    }
  }
  function logout() {
    sessionStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("username");
    window.location.href = "../pocetna/index.html";
  }
});

function setLanguage(lang) {
  document.documentElement.lang = lang;

  const elements = document.querySelectorAll("[data-translate]");
  elements.forEach((element) => {
    const key = element.dataset.translate;
    if (translations[lang] && translations[lang][key]) {
      element.textContent = translations[lang][key];
    }
  });
}
