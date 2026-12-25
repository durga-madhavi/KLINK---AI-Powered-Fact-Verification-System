
"use strict";

/* =====================================
   KLINK - JAVASCRIPT FUNCTIONALITY
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    // GET ELEMENTS

    const input = document.getElementById("newsInput");
    const verifyBtn = document.getElementById("verifyBtn");
    const clearBtn = document.getElementById("clearBtn");
    const themeBtn = document.getElementById("themeBtn");

    const score = document.getElementById("score");
    const scoreBar = document.getElementById("scoreBar");
    const resultStatus = document.getElementById("resultStatus");
    const resultMessage = document.getElementById("resultMessage");
    const reasonList = document.getElementById("reasonList");

    const historyList = document.getElementById("historyList");

    // ==================================
    // 1. CHARACTER COUNTER
    // ==================================

    input.addEventListener("input", function () {

        document.getElementById("charCount").textContent =
            input.value.length + " / 5000";

    });


    // ==================================
    // 2. THEME SWITCHING
    // ==================================

    function updateTheme() {

        const light = document.body.classList.contains("light");

        themeBtn.textContent = light ? "☾ Dark" : "☀ Light";

    }

    if (localStorage.getItem("klinkTheme") === "light") {
        document.body.classList.add("light");
    }

    updateTheme();

    themeBtn.addEventListener("click", function () {

        document.body.classList.toggle("light");

        const theme = document.body.classList.contains("light")
            ? "light"
            : "dark";

        localStorage.setItem("klinkTheme", theme);

        updateTheme();

    });


    // ==================================
    // 3. ANALYSIS KEYWORDS
    // ==================================

    const patterns = [

        ["earn money", 25, "Promises easy money without sufficient explanation."],
        ["without work", 25, "Promises income without work."],
        ["click here", 20, "Uses a call to action that may be suspicious."],
        ["urgent", 12, "Uses urgency to pressure the reader."],
        ["free", 10, "Contains a free offer that needs checking."],
        ["no experience", 15, "Contains a job-related claim that needs verification."],
        ["win", 10, "Contains a winning claim without clear details."],
        ["limited offer", 15, "Uses a limited-time offer."],
        ["guaranteed", 15, "Makes a guarantee without supporting evidence."],
        ["all countries", 25, "Makes a very broad geographical claim."],
        ["worldwide", 15, "Makes a worldwide claim requiring verification."],
        ["everyone", 12, "Uses an absolute claim about everyone."],
        ["forever", 15, "Uses a permanent or absolute statement."],
        ["cancelled all exams", 35, "Makes a major exam cancellation claim."],
        ["no visas", 35, "Makes a major visa policy claim."],
        ["no exams", 25, "Makes a broad examination-related claim."],
        ["immediately", 10, "Uses an immediate-action claim."]

    ];


    // ==================================
    // 4. URL CHECK
    // ==================================

    function checkURL(value) {

        try {

            const url = new URL(value);

            if (!["http:", "https:"].includes(url.protocol)) {
                return false;
            }

            const domain = url.hostname.toLowerCase();

            const trustedExamples = [
                "youtube.com",
                "instagram.com",
                "facebook.com",
                "linkedin.com"
            ];

            const impersonation = trustedExamples.some(function (site) {

                return domain.includes(site) &&
                    domain !== site &&
                    !domain.endsWith("." + site);

            });

            const suspiciousExtension = domain.endsWith(".xyz");

            return impersonation || suspiciousExtension;

        } catch {

            return false;

        }

    }


    // ==================================
    // 5. VERIFY NEWS
    // ==================================

    verifyBtn.addEventListener("click", function () {

        const originalText = input.value.trim();

        if (!originalText) {

            alert("Please enter a news statement first!");

            input.focus();

            return;

        }

        if (originalText.length < 5) {

            alert("Please enter a longer statement for analysis.");

            return;

        }

        // Start loading

        verifyBtn.disabled = true;
        verifyBtn.innerHTML = "<span>ANALYZING...</span>";

        resultStatus.textContent = "Analyzing content...";
        resultMessage.textContent = "Please wait while we check for warning signs.";

        reasonList.innerHTML = "<li>Checking content...</li>";

        score.textContent = "...";
        scoreBar.style.width = "0%";


        // Analyze

        setTimeout(function () {

            try {

                const text = originalText.toLowerCase();

                let risk = 0;

                const reasons = [];


                // Check keyword patterns

                patterns.forEach(function (item) {

                    if (text.includes(item[0])) {

                        risk += item[1];

                        reasons.push(item[2]);

                    }

                });


                // Check direct URLs

                if (/^https?:\/\//i.test(originalText)) {

                    if (checkURL(originalText)) {

                        risk += 45;

                        reasons.push(
                            "The URL has a suspicious domain pattern. Verify the website before opening it."
                        );

                    }

                }


                // Limit score

                risk = Math.min(risk, 100);

                const factScore = 100 - risk;


                // Classify the result

                let status;
                let message;
                let color;

                if (risk >= 40) {

                    status = "HIGH RISK - VERIFY BEFORE SHARING";

                    message =
                        "Several warning patterns were detected. " +
                        "Check the original source before trusting or sharing this content.";

                    color = "#ff526d";

                } else if (risk >= 20) {

                    status = "MODERATE RISK - NEEDS REVIEW";

                    message =
                        "Some warning patterns were detected. " +
                        "Review the source and look for supporting evidence.";

                    color = "#ffbd55";

                } else {

                    status = "LOW DETECTED RISK";

                    message =
                        "Few configured warning patterns were detected. " +
                        "This does not prove the news is genuine.";

                    color = "#9bff8b";

                }


                // Display score

                score.textContent = factScore + "%";

                score.style.color = color;

                score.style.textShadow = "0 0 15px " + color;

                scoreBar.style.width = factScore + "%";

                scoreBar.style.background = color;

                resultStatus.textContent = status;

                resultStatus.style.color = color;

                resultMessage.textContent = message;


                // Display warning signs

                reasonList.innerHTML = "";

                if (reasons.length === 0) {

                    const li = document.createElement("li");

                    li.textContent =
                        "No configured suspicious patterns were detected.";

                    reasonList.appendChild(li);

                } else {

                    reasons.forEach(function (reason) {

                        const li = document.createElement("li");

                        li.textContent = reason;

                        reasonList.appendChild(li);

                    });

                }


                // Save history

                saveHistory({
                    text: originalText,
                    score: factScore,
                    date: new Date().toLocaleString()
                });

            } catch (error) {

                console.error("Analysis error:", error);

                alert("Something went wrong. Please try again.");

                resultMessage.textContent =
                    "Unable to complete the analysis.";

            } finally {

                verifyBtn.disabled = false;

                verifyBtn.innerHTML =
                    "<span>✦ VERIFY NEWS</span><span>→</span>";

            }

        }, 500);

    });


    // ==================================
    // 6. CLEAR INPUT
    // ==================================

    clearBtn.addEventListener("click", function () {

        input.value = "";

        document.getElementById("charCount").textContent =
            "0 / 5000";

        input.focus();

    });


    // ==================================
    // 7. SAVE HISTORY
    // ==================================

    function saveHistory(record) {

        try {

            let history = JSON.parse(
                localStorage.getItem("klinkHistory") || "[]"
            );

            history.unshift(record);

            history = history.slice(0, 20);

            localStorage.setItem(
                "klinkHistory",
                JSON.stringify(history)
            );

            displayHistory();

        } catch (error) {

            console.error("History saving error:", error);

        }

    }


    // ==================================
    // 8. DISPLAY HISTORY
    // ==================================

    function displayHistory() {

        let history = [];

        try {

            history = JSON.parse(
                localStorage.getItem("klinkHistory") || "[]"
            );

            if (!Array.isArray(history)) {
                history = [];
            }

        } catch {

            history = [];

        }

        historyList.innerHTML = "";

        if (history.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-history";

            empty.textContent =
                "Your verification history will appear here.";

            historyList.appendChild(empty);

            return;

        }

        history.forEach(function (item) {

            const card = document.createElement("div");

            card.className = "history-item";

            const details = document.createElement("div");

            const statement = document.createElement("p");

            statement.textContent =
                item.text.length > 100
                    ? item.text.substring(0, 100) + "..."
                    : item.text;

            const date = document.createElement("small");

            date.textContent = item.date;

            details.appendChild(statement);

            details.appendChild(date);

            const percentage = document.createElement("div");

            percentage.className = "history-score";

            percentage.textContent = item.score + "%";

            card.appendChild(details);

            card.appendChild(percentage);

            historyList.appendChild(card);

        });

    }


    // ==================================
    // 9. CLEAR HISTORY
    // ==================================

    document.getElementById("clearHistoryBtn")
        .addEventListener("click", function () {

            if (confirm("Do you want to delete all verification history?")) {

                localStorage.removeItem("klinkHistory");

                displayHistory();

            }

        });


    // ==================================
    // 10. READ RESULT ALOUD
    // ==================================

    document.getElementById("speakBtn")
        .addEventListener("click", function () {

            if (!("speechSynthesis" in window)) {

                alert("Your browser does not support voice reading.");

                return;

            }

            const message =
                resultStatus.textContent + ". " +
                resultMessage.textContent;

            window.speechSynthesis.cancel();

            const speech = new SpeechSynthesisUtterance(message);

            speech.lang = "en-US";

            window.speechSynthesis.speak(speech);

        });


    // ==================================
    // 11. INITIALIZE HISTORY
    // ==================================

    displayHistory();

});
