// Находим модальное окно и элементы внутри него
const modal = document.getElementById("projectModal");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");

// Находим все карточки проектов
const cards = document.querySelectorAll(".card");

// Функция показывает модальное окно с данными проекта
function openModalFromCard(cardElement) {
  // Читаем данные из data-* атрибутов
  const title = cardElement.dataset.title;
  const image = cardElement.dataset.image;
  const description = cardElement.dataset.description;

  // Подставляем данные в элементы модального окна
  modalTitle.textContent = title;
  modalDescription.textContent = description;
  modalImage.src = image;
  modalImage.alt = title;

  // Добавляем класс, который делает модальное окно видимым
  modal.classList.add("modal--open");
  modal.setAttribute("aria-hidden", "false");
}

// Функция закрывает модальное окно
function closeModal() {
  modal.classList.remove("modal--open");
  modal.setAttribute("aria-hidden", "true");
  modalImage.src = ""; // очищаем src, чтобы не грузить картинку в фоне
}

// Вешаем обработчик клика на каждую карточку
cards.forEach((card) => {
  card.addEventListener("click", () => {
    openModalFromCard(card);
  });
});

// Находим все элементы, которые должны закрывать модальное окно
const modalCloseElements = document.querySelectorAll("[data-modal-close]");

// Вешаем обработчики на крестик и тёмный фон
modalCloseElements.forEach((element) => {
  element.addEventListener("click", () => {
    closeModal();
  });
});

// Дополнительно: закрываем модальное окно по нажатию Esc
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("modal--open")) {
    closeModal();
  }
});