// Находим модальное окно и элементы внутри него
const modal = document.getElementById("projectModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");

// Помечаем, что JS включён (нужно для CSS: .js .card ...)
document.documentElement.classList.add("js");

// Элементы слайдера (стрелки и счётчик в модальном окне)
const sliderPrev = document.getElementById("sliderPrev");
const sliderNext = document.getElementById("sliderNext");
const sliderCounter = document.getElementById("sliderCounter");

// Все карточки проектов
const cards = document.querySelectorAll(".card");

// === АНИМАЦИЯ ПОЯВЛЕНИЯ КАРТОЧЕК ПРИ СКРОЛЛЕ ====================

function initCardRevealOnScroll() {
  if (cards.length === 0) return;

  // Если пользователь просит меньше анимаций — просто показываем карточки
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduceMotion) {
    cards.forEach((card) => card.classList.add("card--visible"));
    return;
  }

  // Если IntersectionObserver не поддерживается — просто показываем карточки
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("card--visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("card--visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  cards.forEach((card) => observer.observe(card));
}

initCardRevealOnScroll();

// === ФИЛЬТРЫ ПО КАТЕГОРИИ ====================================

// Кнопки-фильтры над галереей
const filterButtons = document.querySelectorAll(".filter-btn");

// Функция: показать только нужную категорию
function applyFilter(category) {
  cards.forEach((card) => {
    const cardCategory = card.dataset.category;

    if (category === "all" || category === cardCategory) {
      card.style.display = "";
    } else {
      card.style.display = "none";
    }
  });
}

// Вешаем клик на каждую кнопку-фильтр
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedCategory = button.dataset.filter;

    // Подсветить активную кнопку
    filterButtons.forEach((btn) => btn.classList.remove("filter-btn--active"));
    button.classList.add("filter-btn--active");

    // Применить фильтр
    applyFilter(selectedCategory);
  });
});

// === МОДАЛЬНОЕ ОКНО ДЛЯ ПРОСМОТРА ПРОЕКТА ====================

// === СЛАЙДЕР В МОДАЛЬНОМ ОКНЕ =================================

// Здесь храним картинки текущего проекта и текущий индекс
let currentImages = [];
let currentImageIndex = 0;

function parseImagesFromCard(cardElement) {
  // data-images: "url1, url2, url3"
  const raw = (cardElement.dataset.images || "").trim();

  if (raw) {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Если data-images нет, используем старый формат (одна картинка)
  if (cardElement.dataset.image) {
    return [cardElement.dataset.image];
  }

  return [];
}

function renderSlide() {
  if (!modalImage || currentImages.length === 0) return;

  // Делает индекс "безопасным" и зацикливает слайдер
  currentImageIndex =
    (currentImageIndex + currentImages.length) % currentImages.length;

  modalImage.src = currentImages[currentImageIndex];

  if (sliderCounter) {
    sliderCounter.textContent = `${currentImageIndex + 1} / ${currentImages.length}`;
  }

  // Если изображение одно — отключаем стрелки
  const hasMany = currentImages.length > 1;
  if (sliderPrev) sliderPrev.disabled = !hasMany;
  if (sliderNext) sliderNext.disabled = !hasMany;
}

function nextSlide() {
  currentImageIndex += 1;
  renderSlide();
}

function prevSlide() {
  currentImageIndex -= 1;
  renderSlide();
}

function openModalFromCard(cardElement) {
  modalTitle.textContent = cardElement.dataset.title;
  modalDescription.textContent = cardElement.dataset.description;
  modalImage.alt = cardElement.dataset.title;

  // Готовим изображения для слайдера
  currentImages = parseImagesFromCard(cardElement);
  currentImageIndex = 0;
  renderSlide();

  modal.classList.add("modal--open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("modal--open");
  modal.setAttribute("aria-hidden", "true");
  modalImage.src = "";

  // Сбрасываем состояние слайдера
  currentImages = [];
  currentImageIndex = 0;
  if (sliderCounter) sliderCounter.textContent = "";
}

cards.forEach((card) => {
  card.addEventListener("click", () => {
    openModalFromCard(card);
  });
});

const modalCloseElements = document.querySelectorAll("[data-modal-close]");
modalCloseElements.forEach((element) => {
  element.addEventListener("click", () => {
    closeModal();
  });
});

// Кнопки слайдера (если они есть на странице)
if (sliderPrev) {
  sliderPrev.addEventListener("click", () => {
    prevSlide();
  });
}

if (sliderNext) {
  sliderNext.addEventListener("click", () => {
    nextSlide();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("modal--open")) {
    closeModal();
  }

  // Листаем в модалке стрелками клавиатуры
  if (!modal.classList.contains("modal--open")) return;

  if (event.key === "ArrowLeft") {
    prevSlide();
  }

  if (event.key === "ArrowRight") {
    nextSlide();
  }
});

// === ПЕРЕКЛЮЧЕНИЕ ТЕМЫ (тёмная ↔ светлая) =====================

// Создаём кнопку в шапке через JS, чтобы не править index.html
const headerInner = document.querySelector(".header__inner");

if (headerInner) {
  const themeToggleButton = document.createElement("button");
  themeToggleButton.type = "button";
  themeToggleButton.className = "theme-toggle";
  themeToggleButton.textContent = "Светлая тема";
  headerInner.appendChild(themeToggleButton);

  // Включает нужную тему и обновляет текст кнопки
  function setTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("theme-light", isLight);
    themeToggleButton.textContent = isLight ? "Тёмная тема" : "Светлая тема";
    localStorage.setItem("theme", theme);
  }

  // При загрузке пробуем восстановить прошлый выбор
  const savedTheme = localStorage.getItem("theme") || "dark";
  setTheme(savedTheme);

  // Клик переключает тему
  themeToggleButton.addEventListener("click", () => {
    const isLightNow = document.body.classList.contains("theme-light");
    setTheme(isLightNow ? "dark" : "light");
  });
}