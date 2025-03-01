// script.js

document.getElementById('fileInput').addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            try {
                const data = JSON.parse(content);
                renderChat(data);
            } catch (error) {
                alert("Ошибка при парсинге JSON файла.");
            }
        };
        reader.readAsText(file);
    }
});

function renderChat(data) {
    const chatContainer = document.getElementById('chatContainer');
    chatContainer.innerHTML = ''; // Очищаем контейнер перед рендерингом

    // Предполагается, что структура JSON содержит массив messages
    const messages = data[0].chat.messages;

    messages.forEach(msg => {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');

        if (msg.role === 'user') {
            messageDiv.classList.add('user');
        } else if (msg.role === 'assistant') {
            messageDiv.classList.add('assistant');
        }

        messageDiv.innerHTML = `
            <p>${msg.content}</p>
            <span class="timestamp">${new Date(msg.timestamp).toLocaleTimeString()}</span>
        `;

        chatContainer.appendChild(messageDiv);
    });

    // Прокрутка вниз после рендеринга
    chatContainer.scrollTop = chatContainer.scrollHeight;
}