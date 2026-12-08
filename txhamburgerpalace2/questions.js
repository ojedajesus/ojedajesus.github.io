// Use the same menu cards that visitors see on the page.
function getAnswer(question, menuItems) {
    const words = question.toLowerCase().trim();

    if (/allerg|gluten|cross.contact/.test(words)) {
        return "Please call (713) 981-5151 to check ingredients and food preparation with the restaurant.";
    }

    if (/hours|open|clos|saturday|sunday|weekday/.test(words)) {
        return "Posted hours are Monday–Friday 10:30 a.m.–5 p.m. and Saturday 11 a.m.–4 p.m. Sunday is closed. Call to confirm holiday hours.";
    }

    if (/address|where|location|direction/.test(words)) {
        return "Visit 5757 Ranchester Dr., Suite 1700, Houston, TX 77036, at Harwin and Ranchester.";
    }

    if (/take.?out|pickup|pick up|cater|phone|contact/.test(words)) {
        return "Call (713) 981-5151 for takeout, catering questions, or to speak with the restaurant.";
    }

    // Check longer names first so Cheeseburger doesn't match Bacon Cheeseburger.
    for (const item of menuItems) {
        const name = item.name.toLowerCase();
        if (words.includes(name) && !words.includes(name + " palace")) {
            const askAboutIngredients = /ingredient|come with|have in|what.s in/.test(words);
            if (askAboutIngredients) {
                return item.details || "The supplied menu does not list ingredients for that item. Please call to confirm.";
            }
            return item.name + " is listed at " + item.price + ". " + item.details;
        }
    }

    if (/menu|prices/.test(words)) {
        return "See the Menu section for popular dishes, prices, and a link to the original menu.";
    }

    return "I couldn't find an answer in the restaurant information. Please call (713) 981-5151 for help.";
}

const form = document.querySelector("#question-form");
const question = document.querySelector("#question");
const answer = document.querySelector("#answer");
const menuItems = Array.from(document.querySelectorAll(".menu-card"), function (card) {
    const paragraphs = card.querySelectorAll("p");
    return {
        name: card.querySelector("h3").textContent,
        price: paragraphs[0].textContent,
        details: paragraphs[1] ? paragraphs[1].textContent + "." : ""
    };
});

menuItems.sort(function (first, second) {
    return second.name.length - first.name.length;
});

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const message = question.value.trim();
    const localPreview = location.hostname === "127.0.0.1" && location.port === "8787";
    const publicSite = location.origin === "https://ojedajesus.github.io";
    if ((!localPreview && !publicSite) || /allerg|gluten|cross.contact/i.test(message)) {
        answer.textContent = getAnswer(message, menuItems);
        return;
    }

    const button = form.querySelector("button");
    button.disabled = true;
    answer.textContent = "Looking up your answer…";
    try {
        const endpoint = localPreview ? "/api/ask" : "https://hamburger-palace-group2.ojeda04jesus.workers.dev/api/ask";
        const response = await fetch(endpoint, { method: "POST", body: message, signal: AbortSignal.timeout(20000) });
        if (!response.ok) throw new Error("AI unavailable");
        const reply = (await response.text()).trim();
        if (!/[.!?)]$/.test(reply)) throw new Error("Incomplete answer");
        answer.textContent = reply;
    } catch {
        answer.textContent = getAnswer(message, menuItems);
    } finally {
        button.disabled = false;
    }
});

form.hidden = false;
