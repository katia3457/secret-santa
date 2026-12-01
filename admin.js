const API_URL = "https://secret-santa-backend-6iqc.onrender.com";

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("login-section");
const adminPanel = document.getElementById("admin-panel");
const loginMessage = document.getElementById("login-message");

let adminAuth = "";

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("admin-password").value;

    loginMessage.textContent = "Проверяем пароль...";

    try {
        adminAuth = "Basic " + btoa("admin:" + password);

        const response = await fetch(`${API_URL}/admin/settings`, {
            headers: {
                "Authorization": adminAuth
            }
        });

        if (!response.ok) {
            throw new Error("Ошибка входа");
        }

        loginSection.hidden = true;
        adminPanel.hidden = false;
        await loadDashboard();
        loginForm.reset();
        loginMessage.textContent = "";

    } catch (error) {
        adminAuth = "";
        loginMessage.textContent = "Не удалось войти. Проверь пароль и соединение.";
    }
});

document.getElementById("logout-button").addEventListener("click", () => {
    adminAuth = "";
    adminPanel.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();
});

async function loadDashboard() {
    try {
        await loadVisits();
        const settingsResponse = await fetch(
            `${API_URL}/admin/settings`,
            {
                headers: {
                    "Authorization": adminAuth
                }
            }
        );

        if (!settingsResponse.ok) {
            throw new Error("Ошибка загрузки настроек");
        }

        const settings = await settingsResponse.json();

        document.getElementById("gift-budget").textContent =
            settings.gift_budget + " ₽";

        document.getElementById("registration-status").textContent =
            settings.registration_open
                ? "🟢 Регистрация открыта"
                : "🔴 Регистрация закрыта";

        const participantsResponse = await fetch(
            `${API_URL}/admin/participants`,
            {
                headers: {
                    "Authorization": adminAuth
                }
            }
        );

        if (!participantsResponse.ok) {
            throw new Error("Ошибка загрузки участников");
        }

        const data = await participantsResponse.json();
const participants = Array.isArray(data)
    ? data
    : data.participants;

        document.getElementById("participants-count").textContent =
          participants.length; 
        const participantsList = document.getElementById(
    "participants-list"
);

participantsList.replaceChildren();

participants.forEach((participant, index) => {
    const card = document.createElement("div");
    card.className = "participant-card";

    const name = document.createElement("h4");
    name.textContent = `${index + 1}. ${participant.name}`;

    const telegram = document.createElement("p");
    telegram.textContent =
        `Telegram: ${participant.telegram_username || "Не указан"}`;

    const wishes = document.createElement("p");
    wishes.textContent =
        `Пожелания: ${participant.wishes || "Не указаны"}`;

    card.append(name, telegram, wishes);
    participantsList.appendChild(card);
});

    } catch (error) {
        console.error(error);
        alert("Ошибка: " + error.message);
    }
}

async function changeRegistration(isOpen) {
    try {
        const response = await fetch(
            `${API_URL}/admin/registration?is_open=${isOpen}`,
            {
                method: "POST",
                headers: {
                    "Authorization": adminAuth
                }
            }
        );

        if (!response.ok) {
            throw new Error("Ошибка");
        }

        await loadDashboard();

        alert(
            isOpen
                ? "Регистрация открыта!"
                : "Регистрация закрыта!"
        );

    } catch (error) {
        alert("Не удалось изменить статус регистрации");
    }
}

document.getElementById("open-registration")
    .addEventListener("click", () => {
        changeRegistration(true);
    });

document.getElementById("close-registration")
    .addEventListener("click", () => {
        changeRegistration(false);
    });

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
   document.getElementById("results-button")
    .addEventListener("click", async () => {

        const resultsBlock =
            document.getElementById("draw-results");

        resultsBlock.textContent = "Загрузка...";

        try {
            const response = await fetch(
                `${API_URL}/admin/results`,
                {
                    headers: {
                        "Authorization": adminAuth
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Ошибка загрузки"
                );
            }

            resultsBlock.replaceChildren();

            if (data.results.length === 0) {
                resultsBlock.textContent =
                    "Жеребьёвка ещё не проведена";
                return;
            }

            data.results.forEach((result, index) => {
                const card = document.createElement("div");

                card.className = "participant-card";

                card.textContent =
                    `${index + 1}. ${result.giver_telegram_username} → ${result.receiver_telegram_username}`;

                resultsBlock.appendChild(card);
            });

        } catch (error) {
            resultsBlock.textContent = error.message;
        }
    }); 

    async function loadVisits() {
    const count = document.getElementById("visits-count");
    const list = document.getElementById("visits-list");

    try {
        const response = await fetch(
            `${API_URL}/admin/visits`,
            {
                headers: {
                    "Authorization": adminAuth
                }
            }
        );

        if (!response.ok) {
            throw new Error("Ошибка загрузки статистики");
        }

        const data = await response.json();

        count.textContent = data.total;
        list.innerHTML = "";

        data.visits.forEach(visit => {
            const date = new Date(visit.visited_at);

            const time = date.toLocaleString("ru-RU", {
                timeZone: "Europe/Moscow"
            });

            const item = document.createElement("p");
            item.textContent = "🕒 " + time + " (МСК)";

            list.appendChild(item);
        });

        if (data.visits.length === 0) {
            list.textContent = "Посещений пока нет";
        }

    } catch (error) {
        count.textContent = "—";
        list.textContent = "Не удалось загрузить статистику";
        console.error(error);
    }
}

document.getElementById("reset-button")
    .addEventListener("click", async function () {

    const confirmed = confirm(
        "Удалить всех участников и результаты жеребьёвки?"
    );

    if (!confirmed) return;

    const answer = prompt(
        "Для подтверждения напиши СБРОС"
    );

    if (answer !== "СБРОС") {
        alert("Сброс отменён");
        return;
    }

    this.disabled = true;

    try {
        const response = await fetch(
            `${API_URL}/admin/reset?confirm_reset=true`,
            {
                method: "POST",
                headers: {
                    "Authorization": adminAuth
                }
            }
        );

        if (!response.ok) {
            throw new Error("Ошибка сброса игры");
        }

        document.getElementById("draw-results")
            .textContent = "";

        alert("Игра успешно сброшена!");
        await loadDashboard();

    } catch (error) {
        alert(error.message);
    } finally {
        this.disabled = false;
    }
});

document.getElementById("add-participant-form")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("manual-name").value.trim();
        const telegram = document.getElementById("manual-telegram").value.trim();
        const telegram_id = document.getElementById("manual-telegram-id").value.trim();
        const wishes = document.getElementById("manual-wishes").value.trim();

        const button = this.querySelector("button");
        button.disabled = true;

        try {
            const response = await fetch(
                `${API_URL}/admin/add-participant`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": adminAuth
                    },
                    body: JSON.stringify({
                        name,
                        telegram,
                        telegram_id,
                        wishes
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Ошибка добавления"
                );
            }

            alert("Участник успешно добавлен!");
            this.reset();
            await loadDashboard();

        } catch (error) {
            alert(error.message);
        } finally {
            button.disabled = false;
        }
    });