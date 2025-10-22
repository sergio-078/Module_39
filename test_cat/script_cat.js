// Получаем элементы DOM
const loadButton = document.getElementById('loadButton');
const loader = document.getElementById('loader');
const errorMessage = document.getElementById('errorMessage');
const galleryContainer = document.getElementById('galleryContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// URL API для получения случайных фотографий кошек
const API_URL = 'https://api.thecatapi.com/v1/images/search?limit=5';

// Функция для обновления прогресса
function updateProgress(loaded, total) {
    const percentage = Math.round((loaded / total) * 100);
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `Загружаем фотографии... ${percentage}%`;
}

// Функция для загрузки одного изображения
function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(url);
        img.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${url}`));
        img.src = url;
    });
}

// Функция для получения данных с API и загрузки изображений
async function fetchDogImages() {
    try {
        // Показываем лоадер и скрываем сообщение об ошибке
        loader.classList.add('gallery__loader--active');
        errorMessage.classList.remove('gallery__error--active');
        loadButton.disabled = true;
        galleryContainer.innerHTML = '';
        
        // Сбрасываем прогресс
        updateProgress(0, 1);
        
        // Выполняем запрос к API
        const response = await fetch(API_URL);
        
        // Проверяем, успешен ли запрос
        if (!response.ok) {
            throw new Error(`Ошибка HTTP: ${response.status}`);
        }
        
        // Парсим JSON ответ
        const data = await response.json();
        
        // Проверяем статус ответа API
        if (data.status !== 'success') {
            throw new Error('API вернуло ошибку');
        }
        
        const imageUrls = data.message;
        const totalImages = imageUrls.length;
        let loadedImages = 0;
        
        // Обновляем прогресс после получения URL
        updateProgress(0, totalImages);
        
        // Загружаем все изображения с отслеживанием прогресса
        const imagePromises = imageUrls.map(url => 
            loadImage(url).then(() => {
                loadedImages++;
                updateProgress(loadedImages, totalImages);
                return url;
            })
        );
        
        // Ждем загрузки всех изображений
        const loadedUrls = await Promise.all(imagePromises);
        
        return loadedUrls;
        
    } catch (error) {
        // В случае ошибки показываем сообщение
        console.error('Ошибка при загрузке изображений:', error);
        errorMessage.classList.add('gallery__error--active');
        return null;
    } finally {
        // Скрываем лоадер и активируем кнопку
        setTimeout(() => {
            loader.classList.remove('gallery__loader--active');
            loadButton.disabled = false;
        }, 500); // Небольшая задержка для плавности
    }
}

// Функция для создания карточки изображения
function createImageCard(imageUrl) {
    const card = document.createElement('div');
    card.className = 'gallery__card';
    
    const image = document.createElement('img');
    image.className = 'gallery__image';
    image.src = imageUrl;
    image.alt = 'Случайная фотография собаки';
    
    card.appendChild(image);
    return card;
}

// Функция для отображения изображений в галерее
function displayImages(imageUrls) {
    // Очищаем контейнер галереи
    galleryContainer.innerHTML = '';
    
    // Если изображения не получены, выходим из функции
    if (!imageUrls) return;
    
    // Создаем и добавляем карточки для каждого изображения
    imageUrls.forEach((url, index) => {
        setTimeout(() => {
            const imageCard = createImageCard(url);
            galleryContainer.appendChild(imageCard);
        }, index * 100); // Небольшая задержка для анимации появления
    });
}

// Функция для обработки клика по кнопке
async function handleLoadButtonClick() {
    const imageUrls = await fetchDogImages();
    displayImages(imageUrls);
}

// Добавляем обработчик события для кнопки
loadButton.addEventListener('click', handleLoadButtonClick);