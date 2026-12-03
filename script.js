
"use strict";

document.addEventListener("DOMContentLoaded", function () {

  const upload = document.getElementById("meme-upload");
  const topText = document.getElementById("top-text");
  const bottomText = document.getElementById("bottom-text");
  const canvas = document.getElementById("meme-canvas");
  const createButton = document.getElementById("create-meme");
  const downloadButton = document.getElementById("download-meme");
  const status = document.getElementById("meme-status");

  // Check that all required HTML elements exist
  if (
    !upload || !topText || !bottomText ||
    !canvas || !createButton ||
    !downloadButton || !status
  ) {
    console.error("CHILL Meme Studio: Required HTML elements are missing.");
    return;
  }

  const ctx = canvas.getContext("2d");

  let memeImage = null;
  let imageReady = false;

  canvas.width = 800;
  canvas.height = 600;

  downloadButton.disabled = true;

  // Draw an empty welcome screen
  function drawWelcome() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#dff4ff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#17354b";
    ctx.font = "bold 32px Arial";
    ctx.fillText("🧊 CHILL MEME STUDIO", 400, 275);

    ctx.font = "20px Arial";
    ctx.fillText("Upload an image to get started!", 400, 325);
  }

  drawWelcome();

  // Draw captions with automatic sizing and wrapping
  function drawCaption(text, y, maxWidth) {
    if (!text.trim()) return;

    let fontSize = 48;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#ffffff";

    text = text.toUpperCase();

    // Reduce font size for long captions
    ctx.font = `900 ${fontSize}px Impact, Arial`;

    while (
      ctx.measureText(text).width > maxWidth &&
      fontSize > 22
    ) {
      fontSize -= 2;
      ctx.font = `900 ${fontSize}px Impact, Arial`;
    }

    ctx.strokeText(text, canvas.width / 2, y);
    ctx.fillText(text, canvas.width / 2, y);
  }

  // Generate meme
  function createMeme() {
    if (!imageReady || !memeImage) {
      status.textContent = "Please upload an image first!";
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scale = Math.max(
      canvas.width / memeImage.width,
      canvas.height / memeImage.height
    );

    const width = memeImage.width * scale;
    const height = memeImage.height * scale;

    const x = (canvas.width - width) / 2;
    const y = (canvas.height - height) / 2;

    // Draw image without stretching
    ctx.drawImage(memeImage, x, y, width, height);

    // Add captions
    drawCaption(topText.value, 55, 740);
    drawCaption(bottomText.value, 545, 740);

    downloadButton.disabled = false;

    status.textContent = "Your CHILL meme is ready! 😎";
  }

  // Handle image uploads
  upload.addEventListener("change", function () {

    const file = upload.files && upload.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      status.textContent = "Please upload a valid image.";
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      status.textContent = "Image is too large. Maximum size is 8 MB.";
      return;
    }

    status.textContent = "Loading your image...";

    const reader = new FileReader();

    reader.onload = function (event) {

      const image = new Image();

      image.onload = function () {
        memeImage = image;
        imageReady = true;

        createMeme();

        status.textContent = "Image uploaded! Customize your captions.";
      };

      image.onerror = function () {
        imageReady = false;
        status.textContent = "Could not load this image. Try another.";
      };

      image.src = event.target.result;
    };

    reader.onerror = function () {
      status.textContent = "Could not read your image.";
    };

    reader.readAsDataURL(file);

  });

  // Create button
  createButton.addEventListener("click", createMeme);

  // Update preview when captions change
  topText.addEventListener("input", function () {
    if (imageReady) createMeme();
  });

  bottomText.addEventListener("input", function () {
    if (imageReady) createMeme();
  });

  // Download meme
  downloadButton.addEventListener("click", function () {

    if (!imageReady) {
      status.textContent = "Create a meme before downloading.";
      return;
    }

    try {
      canvas.toBlob(function (blob) {

        if (!blob) {
          status.textContent = "Download failed. Please try again.";
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "CHILL-MEME.png";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1000);

        status.textContent = "Your CHILL meme has been downloaded! 🎉";

      }, "image/png");

    } catch (error) {
      console.error(error);
      status.textContent = "Something went wrong during download.";
    }

  });

  console.log("CHILL Meme Studio successfully initialized! 🧊");

});

// CHILL MEME GALLERY

const gallery = document.getElementById("meme-gallery");
const createButton = document.getElementById("create-meme");
const canvas = document.getElementById("meme-canvas");

let savedMemes = JSON.parse(
  localStorage.getItem("chillMemes") || "[]"
);

function displayMemes() {
  gallery.innerHTML = "";

  if (savedMemes.length === 0) {
    gallery.innerHTML = "<p>No memes saved yet. Be the first!</p>";
    return;
  }

  savedMemes.forEach((meme, index) => {
    const card = document.createElement("div");
    card.className = "gallery-card";

    const image = document.createElement("img");
    image.src = meme;
    image.alt = "CHILL community meme";

    const download = document.createElement("a");
    download.href = meme;
    download.download = "chill-meme.png";
    download.textContent = "Download Meme";

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => {
      savedMemes.splice(index, 1);
      localStorage.setItem("chillMemes", JSON.stringify(savedMemes));
      displayMemes();
    };

    card.appendChild(image);
    card.appendChild(download);
    card.appendChild(document.createElement("br"));
    card.appendChild(remove);

    gallery.appendChild(card);
  });
}

const saveButton = document.createElement("button");
saveButton.textContent = "❤️ Save to Gallery";
saveButton.type = "button";
saveButton.onclick = () => {
  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    alert("Create a meme first!");
    return;
  }

  savedMemes.push(canvas.toDataURL("image/png"));

  try {
    localStorage.setItem("chillMemes", JSON.stringify(savedMemes));
    displayMemes();
    alert("Your meme has been saved! 😎");
  } catch (error) {
    savedMemes.pop();
    alert("Gallery storage is full. Delete some memes and try again.");
  }
};

if (createButton && gallery) {
  createButton.insertAdjacentElement("afterend", saveButton);
  displayMemes();
                          }
                     
// CHILL COMMUNITY VOTING SYSTEM

const voteButton = document.getElementById("submit-vote");
const voteMessage = document.getElementById("vote-message");

let chillVotes = JSON.parse(
  localStorage.getItem("chillVotes") || "{}"
);

function updateVoteResults() {
  let results = "<h3>📊 Current Results</h3>";

  const options = [
    "Meme Studio",
    "Capybara NFTs",
    "Community Games"
  ];

  options.forEach(option => {
    const count = chillVotes[option] || 0;
    results += `<p>${option}: ${count} votes</p>`;
  });

  voteMessage.innerHTML = results;
}

if (voteButton && voteMessage) {
  updateVoteResults();

  voteButton.addEventListener("click", () => {
    const selected = document.querySelector(
      'input[name="chill-vote"]:checked'
    );

    if (!selected) {
      alert("Choose an option first!");
      return;
    }

    if (localStorage.getItem("chillHasVoted")) {
      alert("You've already voted on this browser!");
      return;
    }

    chillVotes[selected.value] =
      (chillVotes[selected.value] || 0) + 1;

    localStorage.setItem(
      "chillVotes",
      JSON.stringify(chillVotes)
    );

    localStorage.setItem("chillHasVoted", "true");

    updateVoteResults();

    alert("Your vote has been counted! 🦫");
  });
    }
                  
// CHILL LEADERBOARD

let chillPlayers = JSON.parse(
  localStorage.getItem("chillLeaderboard") || "[]"
);

let currentPlayer = localStorage.getItem("chillPlayer");

const playerName = document.getElementById("player-name");
const joinButton = document.getElementById("join-leaderboard");
const pointButton = document.getElementById("earn-point");
const results = document.getElementById("leaderboard-results");
const message = document.getElementById("leaderboard-message");

function saveLeaderboard() {
  localStorage.setItem(
    "chillLeaderboard",
    JSON.stringify(chillPlayers)
  );
}

function showLeaderboard() {
  if (!results) return;

  chillPlayers.sort((a, b) => b.points - a.points);

  results.innerHTML = "";

  if (chillPlayers.length === 0) {
    results.innerHTML = "<p>No players yet. Be the first!</p>";
    return;
  }

  chillPlayers.forEach((player, index) => {
    const item = document.createElement("div");
    item.className = "leaderboard-player";

    item.textContent =
      `${index + 1}. ${player.name} — ${player.points} points`;

    results.appendChild(item);
  });
}

if (joinButton && pointButton) {
  joinButton.onclick = () => {
    const name = playerName.value.trim();

    if (!name) {
      message.textContent = "Enter a username first!";
      return;
    }

    if (currentPlayer) {
      message.textContent = "You have already joined!";
      return;
    }

    currentPlayer = name;

    chillPlayers.push({
      name: currentPlayer,
      points: 0
    });

    localStorage.setItem("chillPlayer", currentPlayer);
    saveLeaderboard();
    showLeaderboard();

    message.textContent = "Welcome to CHILL! 🦫";
    playerName.value = "";
  };

  pointButton.onclick = () => {
    if (!currentPlayer) {
      message.textContent = "Join the leaderboard first!";
      return;
    }

    const player = chillPlayers.find(
      p => p.name === currentPlayer
    );

    if (player) {
      player.points++;
      saveLeaderboard();
      showLeaderboard();
      message.textContent = "+1 CHILL point! ⭐";
    }
  };

  showLeaderboard();
      }
      
// CHILL PROFILE SYSTEM

const profileAvatar = document.getElementById("profile-avatar");
const saveProfileButton = document.getElementById("save-profile");

const avatarDisplay = document.getElementById("profile-avatar-display");
const nameDisplay = document.getElementById("profile-name-display");
const pointsDisplay = document.getElementById("profile-points-display");
const rankDisplay = document.getElementById("profile-rank-display");
const profileMessage = document.getElementById("profile-message");

function updateChillProfile() {
  if (!avatarDisplay) return;

  const username = localStorage.getItem("chillPlayer");
  const avatar = localStorage.getItem("chillAvatar") || "🦫";

  const players = JSON.parse(
    localStorage.getItem("chillLeaderboard") || "[]"
  );

  const sortedPlayers = [...players].sort(
    (a, b) => b.points - a.points
  );

  const playerIndex = sortedPlayers.findIndex(
    player => player.name === username
  );

  const player = sortedPlayers[playerIndex];

  avatarDisplay.textContent = avatar;
  nameDisplay.textContent = username || "Guest";
  pointsDisplay.textContent =
    `⭐ ${player ? player.points : 0} CHILL points`;

  rankDisplay.textContent = player
    ? `🏆 Rank: #${playerIndex + 1}`
    : "🏆 Rank: Not ranked";
}

if (saveProfileButton) {
  saveProfileButton.addEventListener("click", () => {
    if (!localStorage.getItem("chillPlayer")) {
      profileMessage.textContent =
        "Join the leaderboard first to create your profile!";
      return;
    }

    localStorage.setItem(
      "chillAvatar",
      profileAvatar.value
    );

    profileMessage.textContent = "Profile saved! 😎";
    updateChillProfile();
  });

  updateChillProfile();
}

// CHILL REWARDS SYSTEM

const rewardPoints = document.getElementById("reward-points");
const challengeButton = document.getElementById("complete-challenge");
const rewardMessage = document.getElementById("reward-message");
const rewardBadges = document.getElementById("reward-badges");

let rewards = JSON.parse(
  localStorage.getItem("chillRewards") || '{"points":0,"days":0,"lastClaim":""}'
);

function displayRewards() {
  if (!rewardPoints) return;

  rewardPoints.textContent = rewards.points + " points";

  const badges = [];

  if (rewards.points >= 10) badges.push("🌱 Chill Starter");
  if (rewards.points >= 50) badges.push("😎 Chill Master");
  if (rewards.points >= 100) badges.push("🦫 Capybara Legend");

  rewardBadges.innerHTML = badges.length
    ? badges.map(badge =>
        `<span class="reward-badge">${badge}</span>`
      ).join("")
    : "No badges earned yet.";
}

if (challengeButton) {
  displayRewards();

  challengeButton.addEventListener("click", () => {
    if (!localStorage.getItem("chillPlayer")) {
      rewardMessage.textContent =
        "Join the leaderboard first!";
      return;
    }

    const today = new Date().toLocaleDateString();

    if (rewards.lastClaim === today) {
      rewardMessage.textContent =
        "You've already completed today's challenge!";
      return;
    }

    rewards.points += 10;
    rewards.days++;
    rewards.lastClaim = today;

    localStorage.setItem(
      "chillRewards",
      JSON.stringify(rewards)
    );

    displayRewards();

    rewardMessage.textContent =
      "Amazing! You earned 10 CHILL points! 🎉";
  });
}
