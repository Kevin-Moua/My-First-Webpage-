const COMICCON_SESSIONS = [
    { id: 1, title: "Intro to Multiverse Storytelling", fandom: "Sci-Fi", day: "Saturday", time: "9 AM", room: "Room A", description: "Panel on writing stories across parallel universes" },
    { id: 2, title: "Anime Opening Themes Live", fandom: "Anime", day: "Saturday", time: "11 AM", room: "Main Stage", description: "Live band performing iconic anime openings" },
    { id: 3, title: "Building Your First Indie Game", fandom: "Gaming", day: "Saturday", time: "1 PM", room: "Room C", description: "Workshop on tools and workflows for small game teams" },
    { id: 4, title: "Heroes Under the Mask", fandom: "Superheroes", day: "Saturday", time: "3 PM", room: "Room B", description: "Discussion on secret identities and modern storytelling" },
    { id: 5, title: "Worldbuilding for Epic Fantasy", fandom: "Fantasy", day: "Saturday", time: "5 PM", room: "Room A", description: "Tips and tricks for creating believable fantasy worlds" },
    { id: 6, title: "Cosplay Armor 101", fandom: "Gaming", day: "Sunday", time: "9 AM", room: "Room D", description: "Hands-on demo for foam and thermoplastic armor" },
    { id: 7, title: "Drawing Dynamic Superhero Poses", fandom: "Superheroes", day: "Sunday", time: "11 AM", room: "Art Hall", description: "Live drawing session with pro comic artists" },
    { id: 8, title: "Space vs. Magic: Crossover Worlds", fandom: "Sci-Fi", day: "Sunday", time: "1 PM", room: "Room B", description: "Panel comparing science-based and magic-based universes" },
    { id: 9, title: "Anime Villains We Secretly Love", fandom: "Anime", day: "Sunday", time: "3 PM", room: "Room C", description: "Audience discussion on complex antagonists" },
    { id: 10, title: "GM Roundtable: Running One-Shots", fandom: "Fantasy", day: "Sunday", time: "5 PM", room: "Room D", description: "Advice for running memorable tabletop RPG sessions" }
];

const STORAGE_KEY = "comicConSchedule";

const LAST_ADDED_KEY = "comicConLastAdded";

function getSavedSchedule() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveSchedule(scheduleArray) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduleArray));
}

function findSessionById(sessionId) {
    return COMICCON_SESSIONS.find(function (session) {
        return session.id === Number(sessionId);
    });
}

function timeToHour(timeText) {
    let parts = timeText.split(" ");
    let hour = parseInt(parts[0]);
    let amOrPm = parts[1];
    if (amOrPm === "PM" && hour !== 12) {
        hour = hour + 12;
    }
    return hour;
}

function dayToNumber(dayText) {
    return dayText === "Saturday" ? 1 : 2;
}

function fandomToClass(fandom) {
    return "fandom-" + fandom.toLowerCase();
}
function setUpRegistrationPage() {
    const registrationForm = document.getElementById("registrationForm");
    const sessionSelect = document.getElementById("sessionTitle");
    const fandomSelect = document.getElementById("fandomCategory");
    const timeSelect = document.getElementById("timeSlot");

    buildSessionOptions();
    buildLineupList();

    prefillAttendeeInfo();

    sessionSelect.addEventListener("change", function () {
        const chosenSession = findSessionById(sessionSelect.value);
        if (chosenSession) {
            fandomSelect.value = chosenSession.fandom;
            timeSelect.value = chosenSession.time;
            clearError("fandomCategory");
            clearError("timeSlot");
        }
        showSessionPreview();
        highlightLineupCard();
    });

    fandomSelect.addEventListener("change", filterSessionOptions);
    timeSelect.addEventListener("change", filterSessionOptions);

    registrationForm.addEventListener("submit", handleFormSubmit);

    registrationForm.addEventListener("reset", function () {
        setTimeout(function () {
            clearAllErrors();
            filterSessionOptions();
            showSessionPreview();
            highlightLineupCard();
        }, 0);
    });
}

function buildSessionOptions() {
    const sessionSelect = document.getElementById("sessionTitle");

    COMICCON_SESSIONS.forEach(function (session) {
        const option = document.createElement("option");
        option.value = session.id;
        option.textContent = session.title + " (" + session.day + ", " + session.time + ")";
        sessionSelect.appendChild(option);
    });
}

function filterSessionOptions() {
    const chosenFandom = document.getElementById("fandomCategory").value;
    const chosenTime = document.getElementById("timeSlot").value;
    const sessionSelect = document.getElementById("sessionTitle");

    for (let i = 1; i < sessionSelect.options.length; i++) {
        const option = sessionSelect.options[i];
        const session = findSessionById(option.value);

        const fandomMatches = chosenFandom === "" || session.fandom === chosenFandom;
        const timeMatches = chosenTime === "" || session.time === chosenTime;

        option.hidden = !(fandomMatches && timeMatches);
        option.disabled = !(fandomMatches && timeMatches);
    }

    const selectedOption = sessionSelect.options[sessionSelect.selectedIndex];
    if (selectedOption && selectedOption.disabled) {
        sessionSelect.value = "";
        showSessionPreview();
        highlightLineupCard();
    }
}

function showSessionPreview() {
    const preview = document.getElementById("sessionPreview");
    const chosenSession = findSessionById(document.getElementById("sessionTitle").value);

    if (!chosenSession) {
        preview.hidden = true;
        preview.innerHTML = "";
        return;
    }

    preview.hidden = false;
    preview.innerHTML =
        '<span class="badge ' + fandomToClass(chosenSession.fandom) + '">' + chosenSession.fandom + "</span>" +
        "<p><strong>" + chosenSession.day + " at " + chosenSession.time + "</strong> &middot; " + chosenSession.room + "</p>" +
        "<p>" + chosenSession.description + "</p>";
}

function buildLineupList() {
    const lineupList = document.getElementById("lineupList");
    const days = ["Saturday", "Sunday"];

    days.forEach(function (day) {
        const dayHeading = document.createElement("h3");
        dayHeading.textContent = day;
        lineupList.appendChild(dayHeading);

        COMICCON_SESSIONS.filter(function (session) {
            return session.day === day;
        }).forEach(function (session) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "lineup-card " + fandomToClass(session.fandom);
            card.dataset.sessionId = session.id;
            card.innerHTML =
                '<span class="lineup-time">' + session.time + "</span>" +
                '<span class="lineup-title">' + session.title + "</span>" +
                '<span class="lineup-meta">' + session.fandom + " &middot; " + session.room + "</span>";


            card.addEventListener("click", function () {
                selectSessionFromLineup(session.id);
            });

            lineupList.appendChild(card);
        });
    });
}


function selectSessionFromLineup(sessionId) {
    const session = findSessionById(sessionId);
    document.getElementById("fandomCategory").value = session.fandom;
    document.getElementById("timeSlot").value = session.time;
    filterSessionOptions();
    document.getElementById("sessionTitle").value = session.id;
    clearError("fandomCategory");
    clearError("timeSlot");
    clearError("sessionTitle");
    showSessionPreview();
    highlightLineupCard();


    document.getElementById("sessionTitle").scrollIntoView({ behavior: "smooth", block: "center" });
}


function highlightLineupCard() {
    const selectedId = document.getElementById("sessionTitle").value;
    document.querySelectorAll(".lineup-card").forEach(function (card) {
        card.classList.toggle("selected", card.dataset.sessionId === selectedId);
    });
}

function prefillAttendeeInfo() {
    const savedSchedule = getSavedSchedule();
    if (savedSchedule.length > 0) {
        const lastEntry = savedSchedule[savedSchedule.length - 1];
        document.getElementById("attendeeName").value = lastEntry.name;
        document.getElementById("attendeeEmail").value = lastEntry.email;
    }
}


function showError(fieldId, message) {
    document.getElementById(fieldId).classList.add("invalid");
    document.getElementById(fieldId + "-error").textContent = message;
}

function clearError(fieldId) {
    document.getElementById(fieldId).classList.remove("invalid");
    document.getElementById(fieldId + "-error").textContent = "";
}

function clearAllErrors() {
    ["attendeeName", "attendeeEmail", "fandomCategory", "timeSlot", "sessionTitle"].forEach(clearError);
}


function isValidEmail(emailText) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(emailText);
}

function validateForm() {
    let formIsValid = true;
    clearAllErrors();

    const attendeeName = document.getElementById("attendeeName").value.trim();
    const attendeeEmail = document.getElementById("attendeeEmail").value.trim();
    const fandom = document.getElementById("fandomCategory").value;
    const timeSlot = document.getElementById("timeSlot").value;
    const sessionId = document.getElementById("sessionTitle").value;

    if (attendeeName === "") {
        showError("attendeeName", "Please enter your name.");
        formIsValid = false;
    } else if (attendeeName.length < 2) {
        showError("attendeeName", "Name must be at least 2 characters.");
        formIsValid = false;
    }

    if (attendeeEmail === "") {
        showError("attendeeEmail", "Please enter your email.");
        formIsValid = false;
    } else if (!isValidEmail(attendeeEmail)) {
        showError("attendeeEmail", "Please enter a valid email, like name@example.com.");
        formIsValid = false;
    }

    if (fandom === "") {
        showError("fandomCategory", "Please choose a fandom category.");
        formIsValid = false;
    }
    if (timeSlot === "") {
        showError("timeSlot", "Please choose a time slot.");
        formIsValid = false;
    }


    const chosenSession = findSessionById(sessionId);
    if (!chosenSession) {
        if (fandom !== "" && timeSlot !== "") {
            showError("sessionTitle", "No " + fandom + " session at " + timeSlot + ". Try a different time or fandom.");
        } else {
            showError("sessionTitle", "Please choose a session.");
        }
        formIsValid = false;
    } else {
        if (fandom !== "" && chosenSession.fandom !== fandom) {
            showError("fandomCategory", "That session is in the " + chosenSession.fandom + " category.");
            formIsValid = false;
        }
        if (timeSlot !== "" && chosenSession.time !== timeSlot) {
            showError("timeSlot", "That session starts at " + chosenSession.time + ".");
            formIsValid = false;
        }

        const conflict = findScheduleConflict(chosenSession, attendeeEmail);
        if (conflict) {
            if (conflict.sessionId === chosenSession.id) {
                showError("sessionTitle", "This session is already on your schedule.");
            } else {
                showError("sessionTitle", "Time conflict! You already have \"" + conflict.title + "\" on " +
                    conflict.day + " at " + conflict.time + ".");
            }
            formIsValid = false;
        }
    }

    return formIsValid;
}

function findScheduleConflict(newSession, attendeeEmail) {
    const savedSchedule = getSavedSchedule();
    return savedSchedule.find(function (entry) {
        return entry.email.toLowerCase() === attendeeEmail.toLowerCase() &&
            entry.day === newSession.day &&
            entry.time === newSession.time;
    });
}

function handleFormSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {

        const firstInvalidField = document.querySelector(".invalid");
        if (firstInvalidField) {
            firstInvalidField.focus();
        }
        return;
    }

    const chosenSession = findSessionById(document.getElementById("sessionTitle").value);
    const newEntry = {
        entryId: Date.now(),                       // unique id so rows can be deleted later
        name: document.getElementById("attendeeName").value.trim(),
        email: document.getElementById("attendeeEmail").value.trim(),
        sessionId: chosenSession.id,
        title: chosenSession.title,
        fandom: chosenSession.fandom,
        day: chosenSession.day,
        time: chosenSession.time,
        room: chosenSession.room,
        notes: document.getElementById("cosplayNotes").value.trim(),
        highlighted: false
    };

    const savedSchedule = getSavedSchedule();


    savedSchedule.push(newEntry);

    saveSchedule(savedSchedule);
    localStorage.setItem(LAST_ADDED_KEY, newEntry.title);
    window.location.href = "schedule.html";
}




function setUpSchedulePage() {
    document.getElementById("filterFandom").addEventListener("change", renderScheduleTable);
    document.getElementById("sortBy").addEventListener("change", renderScheduleTable);
    document.getElementById("clearDataButton").addEventListener("click", clearAllData);

    showSuccessMessage();
    showGreeting();
    renderScheduleTable();
}

function showSuccessMessage() {
    const lastAddedTitle = localStorage.getItem(LAST_ADDED_KEY);
    if (lastAddedTitle) {
        const successMessage = document.getElementById("successMessage");
        successMessage.textContent = "BAM! \"" + lastAddedTitle + "\" was added to your schedule.";
        successMessage.hidden = false;
        localStorage.removeItem(LAST_ADDED_KEY);
    }
}

function showGreeting() {
    const savedSchedule = getSavedSchedule();
    const greeting = document.getElementById("scheduleGreeting");
    if (savedSchedule.length > 0) {
        const attendeeName = savedSchedule[savedSchedule.length - 1].name;
        greeting.textContent = "Here's your Comic-Con weekend, " + attendeeName + "!";
    } else {
        greeting.textContent = "Here are the sessions you've signed up for.";
    }
}

function sortSchedule(scheduleArray, sortOption) {
    const sortedSchedule = scheduleArray.slice();

    sortedSchedule.sort(function (a, b) {
        if (sortOption === "title") {
            return a.title.localeCompare(b.title);
        }
        if (sortOption === "fandom") {
            return a.fandom.localeCompare(b.fandom) || a.title.localeCompare(b.title);
        }

        return (dayToNumber(a.day) - dayToNumber(b.day)) || (timeToHour(a.time) - timeToHour(b.time));
    });

    return sortedSchedule;
}

function createCell(text, label) {
    const cell = document.createElement("td");
    cell.textContent = text;
    cell.dataset.label = label;
    return cell;
}


function renderScheduleTable() {
    const tableBody = document.getElementById("scheduleTableBody");
    const tableFooter = document.getElementById("tableFooter");
    const chosenFandom = document.getElementById("filterFandom").value;
    const sortOption = document.getElementById("sortBy").value;

    const savedSchedule = getSavedSchedule();

    const visibleSchedule = sortSchedule(
        savedSchedule.filter(function (entry) {
            return chosenFandom === "All" || entry.fandom === chosenFandom;
        }),
        sortOption
    );


    tableBody.innerHTML = "";


    if (visibleSchedule.length === 0) {
        const emptyRow = document.createElement("tr");
        emptyRow.className = "empty-row";
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 7;
        if (savedSchedule.length === 0) {
            emptyCell.innerHTML = 'Your schedule is empty. <a href="index.html">Register for a session</a> to get started!';
        } else {
            emptyCell.textContent = "No " + chosenFandom + " sessions on your schedule yet.";
        }
        emptyRow.appendChild(emptyCell);
        tableBody.appendChild(emptyRow);
    }


    visibleSchedule.forEach(function (entry) {
        const row = document.createElement("tr");
        if (entry.highlighted) {
            row.classList.add("highlighted-row");
        }

        row.appendChild(createCell(entry.day, "Day"));
        row.appendChild(createCell(entry.time, "Time"));

        const titleCell = createCell(entry.title, "Session");
        titleCell.classList.add("title-cell");
        row.appendChild(titleCell);

        // Fandom shown as a colored badge
        const fandomCell = createCell("", "Fandom");
        const badge = document.createElement("span");
        badge.className = "badge " + fandomToClass(entry.fandom);
        badge.textContent = entry.fandom;
        fandomCell.appendChild(badge);
        row.appendChild(fandomCell);

        row.appendChild(createCell(entry.room, "Room"));
        row.appendChild(createCell(entry.notes || "—", "Notes"));


        const actionsCell = createCell("", "Actions");
        actionsCell.classList.add("actions-cell");

        const highlightButton = document.createElement("button");
        highlightButton.type = "button";
        highlightButton.className = "btn-small btn-star";
        highlightButton.textContent = entry.highlighted ? "★ Must-See" : "☆ Star";
        highlightButton.setAttribute("aria-pressed", entry.highlighted ? "true" : "false");
        highlightButton.addEventListener("click", function () {
            toggleHighlight(entry.entryId);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn-small btn-delete";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete " + entry.title);
        deleteButton.addEventListener("click", function () {
            deleteSession(entry.entryId);
        });

        actionsCell.appendChild(highlightButton);
        actionsCell.appendChild(deleteButton);
        row.appendChild(actionsCell);

        tableBody.appendChild(row);
    });


    const starredCount = savedSchedule.filter(function (entry) { return entry.highlighted; }).length;
    let footerText = "Total sessions: " + savedSchedule.length;
    if (chosenFandom !== "All") {
        footerText += " (showing " + visibleSchedule.length + " " + chosenFandom + ")";
    }
    footerText += " · Must-see: " + starredCount;
    tableFooter.textContent = footerText;

    renderFandomStats(savedSchedule);
}


function renderFandomStats(savedSchedule) {
    const statsBox = document.getElementById("fandomStats");
    statsBox.innerHTML = "";

    if (savedSchedule.length === 0) {
        return;
    }

    const fandomCounts = {};
    savedSchedule.forEach(function (entry) {
        fandomCounts[entry.fandom] = (fandomCounts[entry.fandom] || 0) + 1;
    });

    const heading = document.createElement("h2");
    heading.textContent = "Sessions per Fandom";
    statsBox.appendChild(heading);

    const chipList = document.createElement("div");
    chipList.className = "stat-chips";
    Object.keys(fandomCounts).sort().forEach(function (fandom) {
        const chip = document.createElement("span");
        chip.className = "stat-chip " + fandomToClass(fandom);
        chip.textContent = fandom + ": " + fandomCounts[fandom];
        chipList.appendChild(chip);
    });
    statsBox.appendChild(chipList);
}


function toggleHighlight(entryId) {
    const savedSchedule = getSavedSchedule();
    savedSchedule.forEach(function (entry) {
        if (entry.entryId === entryId) {
            entry.highlighted = !entry.highlighted;
        }
    });
    saveSchedule(savedSchedule);
    renderScheduleTable();
}


function deleteSession(entryId) {
    const savedSchedule = getSavedSchedule();
    const entryToDelete = savedSchedule.find(function (entry) { return entry.entryId === entryId; });

    if (!confirm("Remove \"" + entryToDelete.title + "\" from your schedule?")) {
        return;
    }

    const updatedSchedule = savedSchedule.filter(function (entry) {
        return entry.entryId !== entryId;
    });
    saveSchedule(updatedSchedule);
    document.getElementById("successMessage").hidden = true;
    renderScheduleTable();
    showGreeting();
}

function clearAllData() {
    if (getSavedSchedule().length === 0) {
        return;
    }
    if (!confirm("Clear your whole schedule? This can't be undone.")) {
        return;
    }
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LAST_ADDED_KEY);
    document.getElementById("successMessage").hidden = true;
    renderScheduleTable();
    showGreeting();
}

document.addEventListener("DOMContentLoaded", function () {
    if (document.getElementById("registrationForm")) {
        setUpRegistrationPage();
    }
    if (document.getElementById("scheduleTable")) {
        setUpSchedulePage();
    }
});
