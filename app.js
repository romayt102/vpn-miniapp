// DOM элементы
const planScreen = document.getElementById('planScreen');
const formScreen = document.getElementById('formScreen');
const dashboardScreen = document.getElementById('dashboardScreen');
const buyNowBtn = document.getElementById('buyNowBtn');
const backToPlanBtn = document.getElementById('backToPlanBtn');
const orderForm = document.getElementById('orderForm');
const successModal = document.getElementById('successModal');
const refreshConfigBtn = document.getElementById('refreshConfigBtn');
const supportBtn = document.getElementById('supportBtn');

// Хранилище данных пользователя
let userSubscription = null;

// Генерация случайного логина
function generateLogin() {
    const prefixes = ['user', 'vpn', 'red', 'secure', 'private', 'hidden'];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const random = Math.floor(Math.random() * 10000);
    return `${prefix}_${random}`;
}

// Генерация случайного пароля
function generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

// Активация подписки
function activateSubscription(name) {
    const now = new Date();
    const activationDate = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const nextBilling = new Date(now.setMonth(now.getMonth() + 1)).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    
    userSubscription = {
        plan: 'База',
        name: name || 'Пользователь',
        login: generateLogin(),
        password: generatePassword(),
        server: 'ru1.redvpn.net',
        activationDate: activationDate,
        nextBilling: nextBilling,
        active: true,
        trafficUsed: Math.floor(Math.random() * 50),
        daysLeft: 30,
        devices: 5
    };
    
    // Сохраняем в localStorage
    localStorage.setItem('redvpn_subscription', JSON.stringify(userSubscription));
    
    return userSubscription;
}

// Проверка существующей подписки
function checkExistingSubscription() {
    const saved = localStorage.getItem('redvpn_subscription');
    if (saved) {
        userSubscription = JSON.parse(saved);
        showDashboard();
        return true;
    }
    return false;
}

// Обновление дашборда
function updateDashboard() {
    if (!userSubscription) return;
    
    // Приветствие
    const greeting = document.getElementById('userGreeting');
    greeting.textContent = `Добро пожаловать, ${userSubscription.name}!`;
    
    // Информация о подписке
    document.getElementById('dashboardPlan').textContent = userSubscription.plan;
    document.getElementById('activationDate').textContent = userSubscription.activationDate;
    document.getElementById('nextBilling').textContent = userSubscription.nextBilling;
    
    // Данные для подключения
    document.getElementById('serverAddress').textContent = userSubscription.server;
    document.getElementById('vpnLogin').textContent = userSubscription.login;
    document.getElementById('vpnPassword').textContent = userSubscription.password;
    
    // Статистика
    document.getElementById('trafficUsed').textContent = userSubscription.trafficUsed;
    document.getElementById('daysLeft').textContent = userSubscription.daysLeft;
    document.getElementById('devicesCount').textContent = userSubscription.devices;
}

// Показать дашборд
function showDashboard() {
    planScreen.style.display = 'none';
    formScreen.style.display = 'none';
    dashboardScreen.style.display = 'block';
    updateDashboard();
}

// Показать форму
function showForm() {
    planScreen.style.display = 'none';
    formScreen.style.display = 'block';
    dashboardScreen.style.display = 'none';
}

// Показать экран с тарифом
function showPlan() {
    planScreen.style.display = 'block';
    formScreen.style.display = 'none';
    dashboardScreen.style.display = 'none';
}

// Показать модалку успеха и перейти в дашборд
function showSuccessAndRedirect() {
    successModal.style.display = 'flex';
    
    // Через 2 секунды закрываем модалку и показываем дашборд
    setTimeout(() => {
        successModal.style.display = 'none';
        showDashboard();
    }, 2000);
}

// Обработка покупки
function processPurchase(formData) {
    const name = formData.get('name');
    const paymentMethod = formData.get('payment');
    
    // Активируем подписку
    activateSubscription(name || 'Пользователь');
    
    // Логируем покупку
    console.log('✅ Покупка оформлена!');
    console.log(`👤 Имя: ${name || 'Не указано'}`);
    console.log(`💳 Оплата: ${paymentMethod === 'card' ? 'Карта' : paymentMethod === 'sbp' ? 'СБП' : 'Криптовалюта'}`);
    
    return true;
}

// Копирование в буфер обмена
function copyToClipboard(text, element) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = element.textContent;
        element.textContent = '✅';
        setTimeout(() => {
            element.textContent = originalText;
        }, 1000);
    });
}

// Обновление конфигурации
function refreshConfig() {
    if (userSubscription) {
        userSubscription.password = generatePassword();
        userSubscription.login = generateLogin();
        localStorage.setItem('redvpn_subscription', JSON.stringify(userSubscription));
        updateDashboard();
        
        // Показываем уведомление
        const btn = refreshConfigBtn;
        const originalText = btn.textContent;
        btn.textContent = '✅ Обновлено!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    }
}

// Поддержка
function showSupport() {
    alert('💬 Служба поддержки RED VPN\n\nEmail: support@redvpn.net\nTelegram: @redvpn_support\n\nМы онлайн 24/7!');
}

// Обработчики событий
buyNowBtn.addEventListener('click', showForm);

backToPlanBtn.addEventListener('click', showPlan);

orderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(orderForm);
    
    if (processPurchase(formData)) {
        showSuccessAndRedirect();
    }
});

refreshConfigBtn.addEventListener('click', refreshConfig);
supportBtn.addEventListener('click', showSupport);

// Инициализация кнопок копирования (делегирование)
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('copy-btn')) {
        const btn = e.target;
        const copyTarget = btn.dataset.copy;
        let textToCopy;
        
        if (copyTarget) {
            textToCopy = copyTarget;
        } else if (btn.dataset.copyId) {
            const element = document.getElementById(btn.dataset.copyId);
            textToCopy = element ? element.textContent : '';
        }
        
        if (textToCopy) {
            copyToClipboard(textToCopy, btn);
        }
    }
});

// Проверяем есть ли активная подписка
if (!checkExistingSubscription()) {
    showPlan();
}

// Добавляем красивые уведомления в консоль
console.log('%c🔥 RED VPN готов к работе!', 'color: #ff0000; font-size: 16px; font-weight: bold;');

// Интеграция с Telegram WebApp
if (window.Telegram && window.Telegram.WebApp) {
    const tg = window.Telegram.WebApp;
    tg.expand();
    tg.ready();
    
    // Отправка данных о покупке в Telegram
    orderForm.addEventListener('submit', () => {
        if (userSubscription) {
            tg.sendData(JSON.stringify({
                action: 'purchase',
                plan: userSubscription.plan,
                price: 99,
                currency: 'RUB'
            }));
        }
    });
}