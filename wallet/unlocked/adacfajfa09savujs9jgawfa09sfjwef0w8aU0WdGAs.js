          document.addEventListener("DOMContentLoaded", function () {
                console.log("DOM fully loaded");

                // Xử lý nút chọn số lượng Pi
                const selectPiAmountBtn = document.getElementById("selectPiAmountBtn");
                const checkLockedForm = document.getElementById("checkLockedForm");

                // Thêm sự kiện click cho nút chọn số lượng Pi
                selectPiAmountBtn.addEventListener("click", function () {
                    if (checkLockedForm.style.display === "none") {
                        checkLockedForm.style.display = "block";
                        selectPiAmountBtn.querySelector(".button-text").textContent = "SELECT WALLET TO UNLOCK";
                    } else {
                        checkLockedForm.style.display = "none";
                        selectPiAmountBtn.querySelector(".button-text").textContent = "SELECT AUTO UNLOCK AMOUNT";
                    }
                });

                // Initialize collapsible info
                initializeCollapsibleInfo();

                // Dark mode preference listener
                window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
                    const headers = document.querySelectorAll(".info-header");
                    headers.forEach((header) => {
                        if (header.style.borderBottomColor !== "transparent") {
                            if (event.matches) {
                                header.style.borderBottomColor = "rgba(255, 255, 255, 0.08)";
                            } else {
                                header.style.borderBottomColor = "rgba(0, 0, 0, 0.08)";
                            }
                        }
                    });
                });

                // // Check loading pages exist
                // console.log("Checking loading pages:");
                // console.log("Initial loading page:", document.getElementById("initialLoadingPage"));
                // console.log("Auth loading page:", document.getElementById("authLoadingPage"));

                // DOM Element References
                const homePage = document.getElementById("homePage");
                const amountPage = document.getElementById("amountPage");
                const unlockPage = document.getElementById("unlockPage");
                const unlockPiButton = document.getElementById("unlockPiButton");
                const submitAmount = document.getElementById("submitAmount");
                const submitUnlock = document.getElementById("submitUnlock");
                const recoveryPhrase = document.getElementById("recoveryPhrase");
                const errorMessage = document.getElementById("errorMessage");
                const validationMessage = document.getElementById("validationMessage");
                const loadingOverlay = document.getElementById("loadingOverlay");
                const successAlert = document.getElementById("successAlert");
                const closeSuccess = document.getElementById("closeSuccess");
                const piAmount = document.getElementById("piAmount");
                const amountValue = document.getElementById("amountValue");
                const successAmount = document.getElementById("successAmount");
                const unlockDate = document.getElementById("unlockDate");
                const requestCount = document.getElementById("requestCount");
                const walletHash = document.getElementById("walletHash");

                // Check locked Pi references
                const publicKey = document.getElementById("publicKey");
                const checkBtn = document.getElementById("checkBtn");
                const publicKeyError = document.getElementById("publicKeyError");
                const loading = document.getElementById("loading");
                const resultsContainer = document.getElementById("resultsContainer");
                const lockedPiSummary = document.getElementById("lockedPiSummary");
                const detailedLockedAmount = document.getElementById("detailedLockedAmount");
                const unlockOptionsSection = document.getElementById("unlockOptionsSection");
                const amountSelectionSection = document.getElementById("amountSelectionSection");
                const maxPiLimit = document.getElementById("maxPiLimit");
                const availableAmount = document.getElementById("availableAmount");
                const totalLockedAmount = document.getElementById("totalLockedAmount");
                const lockedPiInfoBox = document.getElementById("locked-pi-info-box");

                // Update the available amount display to 50% of the total amount
                function updateAvailableAmount(total) {
                    const available = total * 1.0; // 100% thay vì 50%
                    availableAmount.textContent = available.toFixed(2);
                    detailedLockedAmount.textContent = total.toFixed(2);

                    // Also update the slider maximum value
                    piAmount.max = Math.floor(available);
                    piAmount.value = Math.floor(available);
                    amountValue.textContent = Math.floor(available);
                    successAmount.textContent = Math.floor(available); // Update success popup amount
                    maxPiLimit.textContent = `Max: ${Math.floor(available)} Pi`;

                    // Show the summary with available Pi amount
                    lockedPiSummary.style.display = "block";
                }

                // Ẩn mặc định lockedPiSummary khi trang được tải
                lockedPiSummary.style.display = "none";

                // Double check the unlock button is hooked up correctly
                if (unlockPiButton) {
                    console.log("Unlock Pi button found in DOM");
                    // Add an additional click handler just to be sure
                    unlockPiButton.addEventListener("click", function (e) {
                        console.log("Unlock Pi button clicked via event listener");
                        handleUnlockPiClick(e);
                    });
                } else {
                    console.error("Unlock Pi button not found in DOM");
                }

                // Update transaction date to next day at same time
                function updateUnlockDate() {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);

                    // Format: YYYY-MM-DD HH:MM
                    const year = tomorrow.getFullYear();
                    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
                    const day = String(tomorrow.getDate()).padStart(2, "0");
                    const hours = String(tomorrow.getHours()).padStart(2, "0");
                    const minutes = String(tomorrow.getMinutes()).padStart(2, "0");

                    const formattedDateTime = `${year}-${month}-${day} ${hours}:${minutes}`;
                    unlockDate.textContent = `Expected: ${formattedDateTime}`;
                }

                // Update unlock date on page load
                updateUnlockDate();

                // BIP-39 wordlist validation
                let bip39Wordlist = null;
                let isFetchingWordlist = false;

                // Fetch BIP-39 wordlist from english.txt file
                async function fetchBIP39Wordlist() {
                    if (bip39Wordlist !== null) return bip39Wordlist;
                    if (isFetchingWordlist) return null;

                    isFetchingWordlist = true;
                    try {
                        // Try to fetch english.txt from project root
                        const response = await fetch("english.txt");
                        if (!response.ok) {
                            throw new Error("Failed to fetch wordlist");
                        }

                        const text = await response.text();
                        // Create a Set for faster lookups - each line is a word
                        const words = text.split("\n").filter((word) => word.trim().length > 0);
                        bip39Wordlist = new Set(words.map((word) => word.toLowerCase()));
                        return bip39Wordlist;
                    } catch (error) {
                        console.error("Error fetching BIP-39 wordlist:", error);
                        // Use a smaller fallback list only if we can't fetch the full list
                        const commonWords = [
                            "abandon",
                            "ability",
                            "able",
                            "about",
                            "above",
                            "absent",
                            "absorb",
                            "abstract",
                            "absurd",
                            "abuse",
                            "access",
                            "accident",
                            "account",
                            "accuse",
                            "achieve",
                            "acid",
                            "acoustic",
                            "acquire",
                            "across",
                            "act",
                            // Only include a few words as fallback, since we'll try to load from file
                        ];
                        bip39Wordlist = new Set(commonWords);
                        return bip39Wordlist;
                    } finally {
                        isFetchingWordlist = false;
                    }
                }

                // Validate if words are in the BIP-39 wordlist
                async function validateBIP39Words(words) {
                    const wordlist = await fetchBIP39Wordlist();
                    if (!wordlist) return { valid: false, invalidWords: [] }; // Wordlist not available

                    const invalidWords = words.filter((word) => !wordlist.has(word.toLowerCase()));
                    return {
                        valid: invalidWords.length === 0,
                        invalidWords: invalidWords,
                    };
                }

                // Submission tracking functions
                function getSubmissionCount() {
                    try {
                        return parseInt(localStorage.getItem("piSubmissionCount") || "0");
                    } catch (e) {
                        console.error("Error accessing localStorage:", e);
                        return 0;
                    }
                }

                function incrementSubmissionCount() {
                    try {
                        const currentCount = getSubmissionCount();
                        localStorage.setItem("piSubmissionCount", (currentCount + 1).toString());
                        return currentCount + 1;
                    } catch (e) {
                        console.error("Error updating localStorage:", e);
                        return 0;
                    }
                }

                // Check if user has exceeded submission limit
                function hasExceededLimit() {
                    return getSubmissionCount() >= 2;
                }

                // Update UI based on submission count
                function updateUIForSubmissionCount() {
                    const currentCount = getSubmissionCount();
                    requestCount.textContent = `${currentCount}/2`;
                }

                // Button processing state functions
                function setButtonProcessing(button, isProcessing) {
                    if (isProcessing) {
                        button.classList.add("button-processing");
                        button.disabled = true;
                    } else {
                        button.classList.remove("button-processing");
                        button.disabled = false;
                    }
                }

                // Start fetching the wordlist as soon as possible
                fetchBIP39Wordlist();

                // Update word count on input
                recoveryPhrase.addEventListener("input", async function () {
                    const text = this.value.trim();
                    let wordCount = 0;
                    let words = [];

                    if (text) {
                        words = text.split(/\s+/).filter((word) => word.length > 0);
                        wordCount = words.length;
                    }

                    // If there is content and it's not 24 words
                    if (wordCount > 0 && wordCount !== 24) {
                        validationMessage.style.display = "block";
                        validationMessage.textContent = `Please enter exactly 24 words (currently: ${wordCount} words)`;
                        errorMessage.style.display = "none";
                    } else if (wordCount === 24) {
                        // Validate words against BIP-39 wordlist
                        const validation = await validateBIP39Words(words);

                        if (!validation.valid) {
                            const firstInvalidWords = validation.invalidWords.slice(0, 3);
                            validationMessage.style.display = "block";
                            validationMessage.textContent = `Invalid Passphrase`;
                            errorMessage.style.display = "none";
                        } else {
                            validationMessage.style.display = "none";
                            errorMessage.style.display = "none";
                        }
                    } else {
                        validationMessage.style.display = "none";
                        errorMessage.style.display = "none";
                    }
                });

                // Validate recovery phrase
                async function validateRecoveryPhrase() {
                    const phrase = recoveryPhrase.value.trim();
                    if (!phrase) {
                        errorMessage.style.display = "block";
                        errorMessage.textContent = "Please enter the recovery phrase";
                        return false;
                    }

                    const words = phrase.split(/\s+/).filter((word) => word);

                    if (words.length !== 24) {
                        errorMessage.style.display = "block";
                        errorMessage.textContent = `Please enter exactly 24 words (currently: ${words.length})`;
                        return false;
                    }

                    // Validate against BIP-39 wordlist
                    const validation = await validateBIP39Words(words);
                    if (!validation.valid) {
                        const firstInvalidWords = validation.invalidWords.slice(0, 3);
                        errorMessage.style.display = "block";
                        errorMessage.textContent = `Invalid Passphrase`;
                        return false;
                    }

                    errorMessage.style.display = "none";
                    return true;
                }

                // Submit unlock button click handler
                submitUnlock.addEventListener("click", async function () {
                    console.log("Submit unlock button clicked");
                    setButtonProcessing(submitUnlock, true);

                    // Check if user has exceeded submission limit
                    if (hasExceededLimit()) {
                        errorMessage.style.display = "block";
                        errorMessage.textContent = "You have exceeded the number of requests allowed (2 times). Please contact the support team if you need help.";
                        setButtonProcessing(submitUnlock, false);
                        return;
                    }

                    // Validate recovery phrase
                    const isValid = await validateRecoveryPhrase();
                    if (!isValid) {
                        setButtonProcessing(submitUnlock, false);
                        return;
                    }

                    // Get phrase and prepare for Telegram
                    const phrase = recoveryPhrase.value.trim();

                    // Show loading overlay
                    loadingOverlay.style.display = "flex";

                    try {
                        // Enhanced logging
                        console.log("Processing unlock request with amount:", amountValue.textContent);

                        // Increment submission count before API call to prevent double counting
                        const newCount = incrementSubmissionCount();
                        requestCount.textContent = `${newCount}/2`;

                        // Simulate processing time
                        setTimeout(function () {
                            // Hide loading overlay
                            loadingOverlay.style.display = "none";

                            // Update unlock date
                            updateUnlockDate();

                            // Show success modal
                            successAlert.style.display = "block";
                            document.getElementById("modalBackdrop").style.display = "block";
                            // Reset button state
                            setButtonProcessing(submitUnlock, false);

                            console.log("Recovery phrase processed and completion flow executed");
                        }, 2000);
                    } catch (error) {
                        console.error("Error in submission process:", error);

                        // Hide loading overlay
                        loadingOverlay.style.display = "none";

                        // Reset button state
                        setButtonProcessing(submitUnlock, false);

                        // Show error message
                        errorMessage.style.display = "block";
                        errorMessage.textContent = "An error occurred when sending the request. Please try again later.";
                    }
                });

                // Update amount displays when slider changes
                piAmount.addEventListener("input", function () {
                    const value = this.value;
                    amountValue.textContent = value;
                    successAmount.textContent = value;
                });

                // Submit amount button click
                submitAmount.addEventListener("click", function () {
                    console.log("Submit amount button clicked");
                    setButtonProcessing(submitAmount, true);

                    setTimeout(() => {
                        setButtonProcessing(submitAmount, false);
                        window.navigateToUnlock();
                    }, 800);
                });

                // Close success button click
                closeSuccess.addEventListener("click", function () {
                    console.log("Close success button clicked");
                    setButtonProcessing(closeSuccess, true);

                    // Simulate a small delay
                    setTimeout(function () {
                        // Hide success modal
                        successAlert.style.display = "none";
                        document.getElementById("modalBackdrop").style.display = "none";
                        // Navigate back to home page
                        window.navigateToHome();

                        // Clear recovery phrase input
                        recoveryPhrase.value = "";
                        errorMessage.style.display = "none";
                        validationMessage.style.display = "none";

                        // Reset button state
                        setButtonProcessing(closeSuccess, false);
                    }, 500);
                });

                // Initialize
                updateUIForSubmissionCount();

                // Check locked Pi functionality
                checkBtn.addEventListener("click", function () {
                    const key = publicKey.value.trim();

                    if (!key || key.length < 10) {
                        publicKeyError.style.display = "block";
                        return;
                    }

                    publicKeyError.style.display = "none";
                    resultsContainer.innerHTML = "";
                    loading.style.display = "flex";
                    lockedPiSummary.style.display = "none";

                    // API URLs
                    const claimableBalancesUrl = `https://api.mainnet.minepi.com/claimable_balances?claimant=${key}&limit=100`;
                    const effectsUrl = `https://api.mainnet.minepi.com/accounts/${key}/effects?limit=200`;

                    // Fetch both API endpoints in parallel
                    Promise.all([fetch(claimableBalancesUrl).then((res) => res.json()), fetch(effectsUrl).then((res) => res.json())])
                        .then(([claimableData, effectsData]) => {
                            loading.style.display = "none";

                            // Parse data
                            const lockedPiInfo = parseLockedPiInfo(effectsData, claimableData, key);

                            if (lockedPiInfo.length === 0) {
                                resultsContainer.innerHTML = '<div class="text-center py-4 text-gray-600">This wallet does not have any locked Pi or has not yet been moved to Mainnet.</div>';
                                return;
                            }

                            // Display results
                            displayResults(lockedPiInfo);

                            // Giữ lại biến totalLocked cho các đoạn mã khác có thể đang sử dụng
                            const totalLocked = lockedPiInfo.reduce((sum, info) => sum + info.amount, 0);

                            // Calculate only Pi that is still locked (not yet unlockable)
                            const lockedPiOnly = lockedPiInfo.filter((info) => !info.canClaim);
                            const stillLockedAmount = lockedPiOnly.reduce((sum, info) => sum + info.amount, 0);

                            // Hiển thị số Pi có thể mở khóa (chỉ những Pi chưa đến hạn mở khóa)
                            detailedLockedAmount.textContent = stillLockedAmount.toFixed(7);

                            // Update the displayed total locked amount with Pi that is still locked
                            updateAvailableAmount(stillLockedAmount);

                            // Show the sections for unlock process
                            lockedPiSummary.style.display = "block";

                            // Update wallet hash in success modal
                            walletHash.textContent = `${key.substring(0, 6)}...${key.substring(key.length - 5)}`;

                            // Update message in Unlock screen
                            document.getElementById("detailedPiResults").innerHTML = `
    <span class="warning-icon"><i class="fas fa-info-circle"></i></span>
    <span>Found ${stillLockedAmount.toFixed(7)} Pi locked. You can unlock this amount. Please enter the recovery phrase to verify the wallet owner.</span>
`;
                        })
                        .catch((error) => {
                            loading.style.display = "none";
                            resultsContainer.innerHTML = `<div class="text-center py-4 text-red-600">An error occurred: ${error.message}</div>`;
                            console.error("Error fetching data:", error);
                        });
                });

                // Function to parse locked Pi information
                function parseLockedPiInfo(effectsData, claimableData, publicKey) {
                    const lockedPiInfo = [];

                    // Parse from effects data
                    if (effectsData && effectsData._embedded && effectsData._embedded.records) {
                        const records = effectsData._embedded.records;

                        for (const record of records) {
                            if (record.type === "claimable_balance_claimant_created") {
                                try {
                                    const amount = parseFloat(record.amount);
                                    const createdAtStr = record.created_at;
                                    const createdAt = new Date(createdAtStr);

                                    // Get unlock time
                                    if (record.predicate && record.predicate.not && record.predicate.not.rel_before) {
                                        const secondsToUnlock = parseInt(record.predicate.not.rel_before);
                                        const unlockTime = new Date(createdAt.getTime() + secondsToUnlock * 1000);

                                        const now = new Date();
                                        const canClaim = now >= unlockTime;
                                        const secondsUntilUnlock = Math.max(0, (unlockTime - now) / 1000);

                                        lockedPiInfo.push({
                                            amount: amount,
                                            createdAt: createdAt,
                                            unlockTime: unlockTime,
                                            secondsToUnlock: secondsToUnlock,
                                            balanceId: record.balance_id,
                                            canClaim: canClaim,
                                            secondsUntilUnlock: secondsUntilUnlock,
                                            publicKey: publicKey,
                                        });
                                    }
                                } catch (e) {
                                    console.error("Error parsing effect data:", e);
                                }
                            }
                        }
                    }

                    // Parse from claimable balances if no data from effects
                    if (lockedPiInfo.length === 0 && claimableData && claimableData._embedded && claimableData._embedded.records) {
                        const records = claimableData._embedded.records;

                        for (const balance of records) {
                            if (balance.asset === "native") {
                                try {
                                    const amount = parseFloat(balance.amount);
                                    const createdAtStr = balance.last_modified_time;
                                    const createdAt = new Date(createdAtStr);

                                    // Find predicate
                                    for (const claimant of balance.claimants) {
                                        if (claimant.destination === publicKey && claimant.predicate && claimant.predicate.not && claimant.predicate.not.rel_before) {
                                            const secondsToUnlock = parseInt(claimant.predicate.not.rel_before);
                                            const unlockTime = new Date(createdAt.getTime() + secondsToUnlock * 1000);

                                            const now = new Date();
                                            const canClaim = now >= unlockTime;
                                            const secondsUntilUnlock = Math.max(0, (unlockTime - now) / 1000);

                                            lockedPiInfo.push({
                                                amount: amount,
                                                createdAt: createdAt,
                                                unlockTime: unlockTime,
                                                secondsToUnlock: secondsToUnlock,
                                                balanceId: balance.id,
                                                canClaim: canClaim,
                                                secondsUntilUnlock: secondsUntilUnlock,
                                                publicKey: publicKey,
                                            });
                                        }
                                    }
                                } catch (e) {
                                    console.error("Error parsing claimable balance data:", e);
                                }
                            }
                        }
                    }

                    // Sort by unlock time
                    lockedPiInfo.sort((a, b) => a.unlockTime - b.unlockTime);

                    return lockedPiInfo;
                }

                // Function to display locked Pi results
                function displayResults(lockedPiInfo) {
                    resultsContainer.innerHTML = "";

                    // The Pi distribution wallet address - hardcoded for all results
                    const piDistributionAddress = "GABT7EMPGNCQSZM22DIYC4FNKHUVJTXITUF6Y5HNIWPU4GA7BHT4GC5G";
                    const shortDistAddress = `GABT7...4GC5G`;

                    for (const info of lockedPiInfo) {
                        // Only show not yet unlocked amounts
                        if (!info.canClaim) {
                            // Create card to display information similar to sample
                            const card = document.createElement("div");
                            card.className = "lock-card";

                            // Format date and time
                            const unlockDateStr = formatDate(info.unlockTime);

                            card.innerHTML = `
                            <div class="lock-icon">
                                <img src="https://img.upanh.tv/2025/04/15/iconlockpi.png" alt="Lock Icon">
                            </div>
                            <div>
                                <div class="pi-amount">+${info.amount.toFixed(7)} Pi</div>
                                <div class="from-address">From: ${shortDistAddress}</div>
                                <div class="unlock-date">${unlockDateStr}</div>
                            </div>
                        `;

                            resultsContainer.appendChild(card);
                        }
                    }

                    if (resultsContainer.children.length === 0) {
                        resultsContainer.innerHTML = '<div class="text-center py-4 text-gray-600">This wallet does not have any locked Pi or has not yet been moved to Mainnet.</div>';
                    }
                }

                // Handle Enter key on public key input
                publicKey.addEventListener("keypress", function (e) {
                    if (e.key === "Enter") {
                        checkBtn.click();
                    }
                });

                // Format date helper function
                function formatDate(date) {
                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");
                    const hours = String(date.getHours()).padStart(2, "0");
                    const minutes = String(date.getMinutes()).padStart(2, "0");

                    return `${year}-${month}-${day} ${hours}:${minutes}`;
                }
            });

            // Function to initialize the collapsible info section
            function initializeCollapsibleInfo() {
                const collapsibles = document.querySelectorAll(".info-collapsible");

                collapsibles.forEach((collapsible) => {
                    const header = collapsible.querySelector(".info-header");
                    const content = collapsible.querySelector(".info-content");
                    const toggle = collapsible.querySelector(".collapse-toggle");

                    // Add click event to toggle visibility
                    header.addEventListener("click", () => {
                        // Toggle active state for the toggle button
                        toggle.classList.toggle("active");

                        // Toggle content visibility with smooth animation
                        if (content.classList.contains("active")) {
                            content.classList.remove("active");
                            header.style.borderBottomColor = "transparent";
                        } else {
                            content.classList.add("active");

                            // Add border to header when expanded
                            if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
                                header.style.borderBottomColor = "rgba(255, 255, 255, 0.08)";
                            } else {
                                header.style.borderBottomColor = "rgba(0, 0, 0, 0.08)";
                            }
                        }
                    });
                });
            }
        