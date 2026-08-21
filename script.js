"use strict";

/*
    CONNECTLY DATING APP
    ---------------------

    This frontend demonstrates:

    - Profile discovery
    - Gender preferences
    - Like
    - Skip
    - Super Like
    - Matches
    - Chat interface
    - Local persistence
    - Basic input validation

    IMPORTANT:
    For real production users, replace the demo profile
    database with a secure backend/API.
*/


/* =========================
   DEMO PROFILE DATABASE
========================= */

const profiles = [
    {
        id: 1,
        name: "Amara",
        age: 25,
        gender: "women",
        city: "Abuja",
        score: 96,
        image:
            "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",
        bio:
            "Creative, easygoing and always interested in discovering new places.",
        interests: [
            "Travel",
            "Music",
            "Food",
            "Photography"
        ]
    },

    {
        id: 2,
        name: "Daniel",
        age: 27,
        gender: "men",
        city: "Abuja",
        score: 91,
        image:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=85",
        bio:
            "Tech enthusiast who enjoys good conversations and weekend adventures.",
        interests: [
            "Tech",
            "Football",
            "Travel",
            "Movies"
        ]
    },

    {
        id: 3,
        name: "Zara",
        age: 24,
        gender: "women",
        city: "Abuja",
        score: 94,
        image:
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=85",
        bio:
            "Positive energy, books, beautiful places and meaningful conversations.",
        interests: [
            "Books",
            "Fashion",
            "Travel",
            "Fitness"
        ]
    },

    {
        id: 4,
        name: "Michael",
        age: 29,
        gender: "men",
        city: "Abuja",
        score: 88,
        image:
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85",
        bio:
            "Calm personality, ambitious and looking for someone genuine.",
        interests: [
            "Business",
            "Music",
            "Fitness",
            "Football"
        ]
    },

    {
        id: 5,
        name: "Nora",
        age: 26,
        gender: "women",
        city: "Abuja",
        score: 92,
        image:
            "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=900&q=85",
        bio:
            "I enjoy art, restaurants, travel and meeting people with great energy.",
        interests: [
            "Art",
            "Restaurants",
            "Travel",
            "Music"
        ]
    }
];


/* =========================
   APPLICATION STATE
========================= */

let currentIndex = 0;

let currentProfile = null;

let matches =
    JSON.parse(
        localStorage.getItem("connectlyMatches")
    ) || [];

let skipped =
    JSON.parse(
        localStorage.getItem("connectlySkipped")
    ) || [];

let activeChat = null;


/* =========================
   DOM ELEMENTS
========================= */

const profileCard =
    document.getElementById("profileCard");

const profileImage =
    document.getElementById("profileImage");

const profileName =
    document.getElementById("profileName");

const profileDetails =
    document.getElementById("profileDetails");

const profileBio =
    document.getElementById("profileBio");

const matchScore =
    document.getElementById("matchScore");

const interests =
    document.getElementById("interests");

const emptyState =
    document.getElementById("emptyState");

const genderPreference =
    document.getElementById("genderPreference");

const matchesList =
    document.getElementById("matchesList");

const matchCount =
    document.getElementById("matchCount");

const messages =
    document.getElementById("messages");

const chatName =
    document.getElementById("chatName");

const chatStatus =
    document.getElementById("chatStatus");


/* =========================
   SAFE TEXT HELPER
========================= */

function safeText(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


/* =========================
   PROFILE FILTER
========================= */

function getFilteredProfiles() {

    const preference =
        genderPreference.value;

    return profiles.filter(profile => {

        if (skipped.includes(profile.id)) {
            return false;
        }

        if (preference === "all") {
            return true;
        }

        return profile.gender === preference;
    });
}


/* =========================
   SHOW PROFILE
========================= */

function showNextProfile() {

    const available =
        getFilteredProfiles();

    if (!available.length) {

        profileCard.classList.add("hidden");
        emptyState.classList.remove("hidden");

        currentProfile = null;

        return;
    }

    if (
        currentIndex >=
        available.length
    ) {
        currentIndex = 0;
    }

    currentProfile =
        available[currentIndex];

    profileImage.src =
        currentProfile.image;

    profileImage.alt =
        `${currentProfile.name} profile`;

    profileName.textContent =
        `${currentProfile.name}, ${currentProfile.age}`;

    profileDetails.textContent =
        `${currentProfile.age} • ${currentProfile.city}`;

    profileBio.textContent =
        currentProfile.bio;

    matchScore.textContent =
        `${currentProfile.score}%`;

    interests.innerHTML = "";

    currentProfile.interests.forEach(item => {

        const tag =
            document.createElement("span");

        tag.className = "interest";

        tag.textContent = item;

        interests.appendChild(tag);
    });

    profileCard.classList.remove("hidden");
    emptyState.classList.add("hidden");

    animateCard();
}


/* =========================
   CARD ANIMATION
========================= */

function animateCard() {

    profileCard.style.opacity = "0";
    profileCard.style.transform =
        "translateY(12px)";

    requestAnimationFrame(() => {

        profileCard.style.transition =
            "0.3s ease";

        profileCard.style.opacity = "1";
        profileCard.style.transform =
            "translateY(0)";
    });
}


/* =========================
   SKIP PROFILE
========================= */

function skipProfile() {

    if (!currentProfile) {
        return;
    }

    skipped.push(
        currentProfile.id
    );

    localStorage.setItem(
        "connectlySkipped",
        JSON.stringify(skipped)
    );

    currentIndex++;

    showNextProfile();
}


/* =========================
   LIKE PROFILE
========================= */

function likeProfile() {

    if (!currentProfile) {
        return;
    }

    /*
       Demo behavior:
       clicking Like creates a match.

       In a real application:
       POST /api/likes
       Server checks whether the other
       user also liked the current user.
    */

    const alreadyMatched =
        matches.some(
            match =>
                match.id ===
                currentProfile.id
        );

    if (!alreadyMatched) {

        matches.push({
            ...currentProfile,
            matchedAt:
                new Date().toISOString()
        });

        localStorage.setItem(
            "connectlyMatches",
            JSON.stringify(matches)
        );

        showNotification(
            `You matched with ${currentProfile.name}! ❤️`
        );

        updateMatchCount();

        currentIndex++;

        showNextProfile();

        setTimeout(() => {

            openPage("matchesPage");

        }, 500);

    } else {

        showNotification(
            "You already matched with this person."
        );
    }
}


/* =========================
   SUPER LIKE
========================= */

function superLike() {

    if (!currentProfile) {
        return;
    }

    showNotification(
        `Super Like sent to ${currentProfile.name} ⭐`
    );

    /*
       A real implementation would send
       this event to the backend.
    */

    currentIndex++;

    setTimeout(
        showNextProfile,
        250
    );
}


/* =========================
   NOTIFICATION
========================= */

function showNotification(message) {

    const notification =
        document.createElement("div");

    notification.textContent =
        message;

    notification.style.position =
        "fixed";

    notification.style.top =
        "85px";

    notification.style.left =
        "50%";

    notification.style.transform =
        "translateX(-50%)";

    notification.style.zIndex =
        "100";

    notification.style.background =
        "#1c2030";

    notification.style.color =
        "white";

    notification.style.padding =
        "13px 18px";

    notification.style.borderRadius =
        "14px";

    notification.style.border =
        "1px solid rgba(255,255,255,.1)";

    notification.style.boxShadow =
        "0 0 30px rgba(255,63,129,.35)";

    document.body.appendChild(
        notification
    );

    setTimeout(() => {

        notification.remove();

    }, 2200);
}


/* =========================
   MATCH COUNT
========================= */

function updateMatchCount() {

    matchCount.textContent =
        matches.length;

    if (matches.length > 0) {

        matchCount.style.display =
            "flex";

    } else {

        matchCount.style.display =
            "none";
    }
}


/* =========================
   DISPLAY MATCHES
========================= */

function renderMatches() {

    matchesList.innerHTML = "";

    if (!matches.length) {

        matchesList.innerHTML = `
            <div class="no-matches">
                <div style="font-size:45px">💜</div>
                <h2>No matches yet</h2>
                <p>Keep discovering people who match your preferences.</p>
            </div>
        `;

        return;
    }


    matches.forEach(match => {

        const item =
            document.createElement("div");

        item.className =
            "match-item";

        item.innerHTML = `
            <img
                src="${safeText(match.image)}"
                alt="${safeText(match.name)}"
            >

            <div class="match-content">

                <strong>
                    ${safeText(match.name)}, 
                    ${safeText(match.age)}
                </strong>

                <small>
                    <span style="color:#38d996">
                    ●
                    </span>
                    Online now
                </small>

            </div>

            <button
                class="chat-button"
                data-chat="${safeText(match.id)}"
            >
                Chat
            </button>
        `;

        matchesList.appendChild(item);
    });


    document
        .querySelectorAll(".chat-button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const id =
                        Number(
                            button.dataset.chat
                        );

                    openChat(id);
                }
            );
        });
}


/* =========================
   OPEN CHAT
========================= */

function openChat(id) {

    const match =
        matches.find(
            item => item.id === id
        );

    if (!match) {
        return;
    }

    activeChat = match;

    chatName.textContent =
        `${match.name}, ${match.age}`;

    chatStatus.textContent =
        "Online";

    messages.innerHTML = `
        <div class="system-message">
            You matched with ${safeText(match.name)}.
            Say hello!
        </div>
    `;

    openPage("chatPage");
}


/* =========================
   SEND CHAT MESSAGE
========================= */

function sendMessage(event) {

    event.preventDefault();

    const input =
        document.getElementById(
            "messageInput"
        );

    const text =
        input.value.trim();

    if (!text) {
        return;
    }

    /*
       Never use innerHTML with raw user
       input. textContent is used below
       to prevent basic HTML injection.
    */

    const bubble =
        document.createElement("div");

    bubble.className =
        "message sent";

    bubble.textContent =
        text;

    messages.appendChild(
        bubble
    );

    input.value = "";

    messages.scrollTop =
        messages.scrollHeight;


    /*
       DEMO RESPONSE

       A production application should
       receive messages through WebSocket,
       Firebase Realtime Database,
       Firestore, Supabase Realtime,
       or another authenticated service.
    */

    setTimeout(() => {

        const reply =
            document.createElement("div");

        reply.className =
            "message received";

        reply.textContent =
            "Nice to meet you! 😊";

        messages.appendChild(
            reply
        );

        messages.scrollTop =
            messages.scrollHeight;

    }, 1000);
}


/* =========================
   PAGE NAVIGATION
========================= */

function openPage(pageId) {

    document
        .querySelectorAll(".page")
        .forEach(page => {

            page.classList.remove(
                "active"
            );
        });


    const target =
        document.getElementById(
            pageId
        );

    if (!target) {
        return;
    }

    target.classList.add(
        "active"
    );


    document
        .querySelectorAll(".nav-btn")
        .forEach(button => {

            button.classList.remove(
                "active"
            );

            if (
                button.dataset.page ===
                pageId
            ) {

                button.classList.add(
                    "active"
                );
            }
        });


    if (pageId === "matchesPage") {
        renderMatches();
    }
}


/* =========================
   NAVIGATION BUTTONS
========================= */

document
    .querySelectorAll(".nav-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                openPage(
                    button.dataset.page
                );
            }
        );
    });


/* =========================
   PROFILE BUTTON
========================= */

document
    .getElementById("profileBtn")
    .addEventListener(
        "click",
        () => {

            openPage(
                "profilePage"
            );
        }
    );


/* =========================
   DISCOVERY BUTTONS
========================= */

document
    .getElementById("skipBtn")
    .addEventListener(
        "click",
        skipProfile
    );


document
    .getElementById("likeBtn")
    .addEventListener(
        "click",
        likeProfile
    );


document
    .getElementById("superBtn")
    .addEventListener(
        "click",
        superLike
    );


/* =========================
   FILTER CHANGE
========================= */

genderPreference
    .addEventListener(
        "change",
        () => {

            currentIndex = 0;

            showNextProfile();
        }
    );


/* =========================
   RELOAD PROFILES
========================= */

document
    .getElementById("reloadBtn")
    .addEventListener(
        "click",
        () => {

            skipped = [];

            localStorage.removeItem(
                "connectlySkipped"
            );

            currentIndex = 0;

            showNextProfile();
        }
    );


/* =========================
   CHAT
========================= */

document
    .getElementById("chatForm")
    .addEventListener(
        "submit",
        sendMessage
    );


document
    .getElementById("backToMatches")
    .addEventListener(
        "click",
        () => {

            openPage(
                "matchesPage"
            );
        }
    );


/* =========================
   PROFILE SETTINGS
========================= */

document
    .getElementById("profilePreference")
    .addEventListener(
        "change",
        event => {

            genderPreference.value =
                event.target.value;

            currentIndex = 0;

            showNextProfile();
        }
    );


document
    .getElementById("saveProfile")
    .addEventListener(
        "click",
        () => {

            const name =
                document
                    .getElementById(
                        "displayName"
                    )
                    .value
                    .trim();

            if (name.length > 40) {

                showNotification(
                    "Name is too long."
                );

                return;
            }

            localStorage.setItem(
                "connectlyDisplayName",
                name
            );

            localStorage.setItem(
                "connectlyPrivacy",
                document
                    .getElementById(
                        "privacyMode"
                    )
                    .checked
            );

            showNotification(
                "Profile settings saved ✓"
            );
        }
    );


/* =========================
   LOAD PROFILE SETTINGS
========================= */

function loadSettings() {

    const savedName =
        localStorage.getItem(
            "connectlyDisplayName"
        );

    if (savedName) {

        document
            .getElementById(
                "displayName"
            )
            .value = savedName;
    }


    const privacy =
        localStorage.getItem(
            "connectlyPrivacy"
        );

    if (privacy !== null) {

        document
            .getElementById(
                "privacyMode"
            )
            .checked =
            privacy === "true";
    }
}


/* =========================
   IMAGE ERROR HANDLING
========================= */

profileImage.addEventListener(
    "error",
    () => {

        profileImage.src =
            "https://via.placeholder.com/900x1100?text=Profile";
    }
);


/* =========================
   INITIALIZE
========================= */

loadSettings();

updateMatchCount();

showNextProfile();