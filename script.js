
console.log("SCRIPT ЗАПУСТИЛСЯ!");

const form = document.querySelector(".registration-form");


form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.querySelector("#name").value.trim();
    const telegram = document.querySelector("#telegram").value.trim();
    const wishes = document.querySelector("#wishes").value.trim();

    const tg = window.Telegram?.WebApp;
    const initData = tg?.initData || "";

    if (!initData) {
        alert("Открой сайт через Telegram-бота, чтобы зарегистрироваться.");
        return;
    }

    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Отправляем...";

    try {
       const response = await fetch("https://secret-santa-backend-6iqc.onrender.com/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                telegram,
                wishes,
                initData
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Ошибка регистрации");
        }

    document.querySelector(".registration-form").hidden = true;

    document.getElementById("success-card").hidden = false;

    document.getElementById("success-card").scrollIntoView({
        behavior: "smooth"
});
        form.reset();

    } catch (error) {
        alert("Не удалось зарегистрироваться: " + error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Зарегистрироваться";
    }
});


const snowContainer = document.querySelector(".snow-container");

if (snowContainer) {
    for (let i = 0; i < 50; i++) {
        const snowflake = document.createElement("span");

        snowflake.classList.add("snowflake");
        snowflake.textContent = "❄";

        snowflake.style.left = Math.random() * 100 + "%";
        snowflake.style.fontSize = (Math.random() * 10 + 8) + "px";
        snowflake.style.opacity = Math.random() * 0.7 + 0.3;
        snowflake.style.animationDuration = (Math.random() * 8 + 7) + "s";
        snowflake.style.animationDelay = (Math.random() * 10) + "s";

        snowContainer.appendChild(snowflake);
    }
}

// Счётчик посещений сайта
fetch("https://secret-santa-backend-6iqc.onrender.com/visit", {
    method: "POST"
})
.then(response => response.json())
.then(data => {
    console.log("Посещение учтено!");
})
.catch(error => {
    console.log("Счётчик пока недоступен");
});

// Подключение Telegram Mini App
if (window.Telegram && window.Telegram.WebApp) {
    const tg = window.Telegram.WebApp;

    tg.ready();
    tg.expand();

    console.log("Telegram Mini App подключён!");
} else {
    console.log("Сайт открыт вне Telegram");
}

document.getElementById("back-home").addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Обратный отсчёт до Нового года 2027

function updateNewYearCountdown() {
    const newYear = new Date(
        "2027-01-01T00:00:00+03:00"
    ).getTime();

    const now = Date.now();
    const distance = Math.max(0, newYear - now);

    const days = Math.floor(distance / 86400000);
    const hours = Math.floor(distance / 3600000) % 24;
    const minutes = Math.floor(distance / 60000) % 60;
    const seconds = Math.floor(distance / 1000) % 60;

    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}

updateNewYearCountdown();
setInterval(updateNewYearCountdown, 1000);

document.getElementById("draw-button")
    .addEventListener("click", async () => {

        const confirmed = confirm(
            "Ты уверена, что хочешь провести жеребьёвку?"
        );

        if (!confirmed) return;

        const button = document.getElementById("draw-button");
        button.disabled = true;

        try {
            const response = await fetch(
                `${API_URL}/admin/draw`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": adminAuth
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Ошибка жеребьёвки");
            }

            alert("🎉 Жеребьёвка успешно проведена!");

            await loadDashboard();

        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
        }
    });
