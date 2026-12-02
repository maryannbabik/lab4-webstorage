// ==========================================
// 1. ТЕМА (localStorage) - без изменений
// ==========================================
const themeBtn = document.getElementById('themeBtn');

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeBtn.textContent = 'Переключить светлую тему ☀️';
}

themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
        themeBtn.textContent = 'Переключить светлую тему ☀️';
    } else {
        localStorage.setItem('theme', 'light');
        themeBtn.textContent = 'Переключить темную тему 🌙';
    }
});

// ==========================================
// 2. ЧЕРНОВИК КОММЕНТАРИЯ (sessionStorage) - без изменений
// ==========================================
const commentInput = document.getElementById('commentInput');
commentInput.value = sessionStorage.getItem('commentDraft') || '';

commentInput.addEventListener('input', (e) => {
    sessionStorage.setItem('commentDraft', e.target.value);
});

// ==========================================
// 3. ДОБАВЛЕНИЕ КОММЕНТАРИЕВ И ГОЛОСОВАНИЕ (localStorage)
// ==========================================
const addBtn = document.getElementById('addBtn');
const commentsList = document.getElementById('commentsList');

const defaultComments = [
    { id: 1, text: 'Отличный форум! Очень удобно.' },
    { id: 2, text: 'А как сохраняются лайки? Работает супер!' }
];

let comments = JSON.parse(localStorage.getItem('forumComments')) || defaultComments;

function renderComments() {
    commentsList.innerHTML = '';

    comments.forEach(comment => {
        // Получаем данные о голосах
        const userVote = localStorage.getItem(`vote_${comment.id}`) || 'none'; // 'like', 'dislike', 'none'
        const likes = parseInt(localStorage.getItem(`likes_${comment.id}`) || 0);
        const dislikes = parseInt(localStorage.getItem(`dislikes_${comment.id}`) || 0);

        const div = document.createElement('div');
        div.className = 'comment';
        
        // Добавляем кнопки лайка и дизлайка. Класс 'active' подсвечивает выбранный голос.
        div.innerHTML = `
            <p>${comment.text}</p>
            <div class="vote-container">
                <button class="vote-btn like-btn ${userVote === 'like' ? 'active-like' : ''}" data-id="${comment.id}" data-type="like">
                    👍 <span>${likes}</span>
                </button>
                <button class="vote-btn dislike-btn ${userVote === 'dislike' ? 'active-dislike' : ''}" data-id="${comment.id}" data-type="dislike">
                    👎 <span>${dislikes}</span>
                </button>
            </div>
        `;
        
        commentsList.appendChild(div);
    });

    // Обработка кликов по кнопкам голосования
    document.querySelectorAll('.vote-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // e.currentTarget нужен, потому что мы кликаем по span внутри кнопки
            const id = e.currentTarget.getAttribute('data-id');
            const type = e.currentTarget.getAttribute('data-type'); // 'like' или 'dislike'

            const currentVote = localStorage.getItem(`vote_${id}`) || 'none';
            let currentLikes = parseInt(localStorage.getItem(`likes_${id}`) || 0);
            let currentDislikes = parseInt(localStorage.getItem(`dislikes_${id}`) || 0);

            // Логика голосования
            if (currentVote === type) {
                // Если пользователь нажал на то же самое (отмена голоса)
                localStorage.setItem(`vote_${id}`, 'none');
                if (type === 'like') currentLikes--;
                if (type === 'dislike') currentDislikes--;
            } else {
                // Если пользователь меняет голос
                if (currentVote === 'like') currentLikes--; // убираем старый лайк
                if (currentVote === 'dislike') currentDislikes--; // убираем старый дизлайк

                localStorage.setItem(`vote_${id}`, type);
                if (type === 'like') currentLikes++;
                if (type === 'dislike') currentDislikes++;
            }

            // Сохраняем новые значения
            localStorage.setItem(`likes_${id}`, currentLikes);
            localStorage.setItem(`dislikes_${id}`, currentDislikes);

            renderComments(); // Перерисовываем
        });
    });
}

addBtn.addEventListener('click', () => {
    const text = commentInput.value.trim();
    if (!text) return;

    const newComment = {
        id: Date.now(),
        text: text
    };

    comments.push(newComment);
    localStorage.setItem('forumComments', JSON.stringify(comments));
    commentInput.value = '';
    sessionStorage.removeItem('commentDraft');
    renderComments();
});

renderComments();