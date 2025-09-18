// Team name collections
// Team name collections
const teamNames = {
    fantasy: [
        "Dragons", "Phoenixes", "Griffins", "Unicorns", "Basilisks", "Hydras",
        "Centaurs", "Pegasus", "Manticores", "Krakens", "Merfolk", "Chimeras"
    ],
    animals: [
        "Lions", "Tigers", "Eagles", "Wolves", "Bears", "Panthers",
        "Falcons", "Hawks", "Jaguars", "Sharks", "Ravens", "Cobras"
    ],
    nature: [
        "Thunder", "Lightning", "Hurricanes", "Avalanche", "Tornadoes", "Earthquakes",
        "Volcanoes", "Tsunamis", "Blizzards", "Cyclones", "Storm", "Inferno"
    ],
    space: [
        "Nebulas", "Supernovas", "Galaxies", "Comets", "Asteroids", "Pulsars",
        "Quasars", "Stars", "Meteors", "Novas", "Cosmos", "Eclipse"
    ],
    custom: []
};

let currentTeams = [];
const participants = [];
let isTeamCountSet = false;
let areTeamNamesConfirmed = false;

// Initialize the page
window.onload = function () {
    // Reset everything to initial state
    document.getElementById('teamNamesSection').style.display = 'none';
    document.getElementById('participantSection').style.display = 'none';
    document.getElementById('teamThemeSelect').disabled = true;
    document.getElementById('confirmTeamNamesBtn').disabled = true;
    document.querySelector('.secondary-button').disabled = true;
    document.getElementById('nameInput').disabled = true;
    document.querySelector('.name-input button').disabled = true;

    // Initial team preview setup
    updateTeamNamePreview();
};

// Set the number of teams
function setTeamCount() {
    const teamCountInput = document.getElementById('teamCount');
    const count = parseInt(teamCountInput.value);

    if (count < 2 || count > 10) {
        alert('Please enter a number between 2 and 10');
        return;
    }

    // Initialize teams array
    currentTeams = Array(count).fill(null).map((_, index) => ({
        name: `Team ${index + 1}`,
        members: []
    }));

    // Show team names section and enable its controls
    document.getElementById('teamNamesSection').style.display = 'block';
    document.getElementById('teamThemeSelect').disabled = false;
    document.getElementById('confirmTeamNamesBtn').disabled = false;
    document.querySelector('.secondary-button').disabled = false;

    // Disable team count section
    document.getElementById('teamCount').disabled = true;
    document.querySelector('.team-count-selector button').disabled = true;

    isTeamCountSet = true;
    updateTeamNamePreview();
}

// Update custom team names
function updateCustomTeams() {
    const customInput = document.getElementById('customTeamList');
    const names = customInput.value.split(',').map(name => name.trim()).filter(name => name !== '');

    if (names.length < currentTeams.length) {
        alert(`Please enter at least ${currentTeams.length} team names separated by commas`);
        return;
    }

    teamNames.custom = names;
    updateTeamNamePreview();
}

// Confirm team names and proceed to participant entry
function confirmTeamNames() {
    areTeamNamesConfirmed = true;

    // Disable team names section controls
    document.getElementById('teamThemeSelect').disabled = true;
    document.getElementById('confirmTeamNamesBtn').disabled = true;
    document.querySelector('.secondary-button').disabled = true;
    if (document.getElementById('customTeamList')) {
        document.getElementById('customTeamList').disabled = true;
    }

    // Enable participant section
    document.getElementById('participantSection').style.display = 'block';
    document.getElementById('nameInput').disabled = false;
    document.querySelector('.name-input button').disabled = false;
}// Handle theme selection change
function updateTeamNamePreview() {
    const theme = document.getElementById('teamThemeSelect').value;
    const customSection = document.getElementById('customTeamNames');

    customSection.style.display = theme === 'custom' ? 'block' : 'none';

    if (!currentTeams.length) {
        return; // Don't try to randomize if teams aren't set up yet
    }

    if (theme !== 'custom' || (theme === 'custom' && teamNames.custom.length >= currentTeams.length)) {
        randomizeTeamNames();
    }
}

// Randomize team names
function randomizeTeamNames() {
    const theme = document.getElementById('teamThemeSelect').value;
    const availableNames = [...teamNames[theme]];

    if (availableNames.length < currentTeams.length) {
        if (theme === 'custom') {
            alert(`Please enter at least ${currentTeams.length} team names`);
        } else {
            alert('Error: Not enough team names available');
        }
        return;
    }

    shuffleArray(availableNames);
    const selectedNames = availableNames.slice(0, currentTeams.length);

    currentTeams = currentTeams.map((team, index) => ({
        ...team,
        name: selectedNames[index]
    }));

    updateTeamPreview();
}

// Update team preview display
function updateTeamPreview() {
    const preview = document.getElementById('teamPreview');
    preview.innerHTML = currentTeams.map(team => `
        <p class="team-preview name-change-animation">
            <strong>TEAM ${currentTeams.indexOf(team) + 1}:</strong> 
            ${team.name}
        </p>
    `).join('');
}

// Add a new participant
function addParticipant() {
    if (!isTeamCountSet || !areTeamNamesConfirmed) {
        alert('Please set the number of teams and confirm team names first');
        return;
    }

    const nameInput = document.getElementById('nameInput');
    const name = nameInput.value.trim();

    if (name === '') {
        alert('Please enter a name');
        return;
    }

    if (participants.includes(name)) {
        alert('This name has already been added');
        return;
    }

    participants.push(name);
    updateParticipantsList();
    nameInput.value = '';

    // Enable sort button if we have enough participants (at least same as number of teams)
    document.getElementById('sortButton').disabled = participants.length < currentTeams.length;
}

// Remove a participant
function removeParticipant(index) {
    participants.splice(index, 1);
    updateParticipantsList();
    document.getElementById('sortButton').disabled = participants.length < currentTeams.length;
}

// Update the participants list display
function updateParticipantsList() {
    const list = document.getElementById('participantsList');
    const count = document.getElementById('participantCount');

    list.innerHTML = participants.map((name, index) => `
        <li>
            ${name}
            <button class="remove-participant" onclick="removeParticipant(${index})">✕</button>
        </li>
    `).join('');

    count.textContent = `Total participants: ${participants.length}`;
}

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Sort participants into balanced teams
function sortTeams() {
    // Reset team members
    currentTeams.forEach(team => team.members = []);

    // Create a copy and shuffle the participants
    const shuffledParticipants = shuffleArray([...participants]);

    // Calculate how many members should be in each team
    const minMembersPerTeam = Math.floor(participants.length / currentTeams.length);
    const extraMembers = participants.length % currentTeams.length;

    // Distribute participants evenly
    let currentIndex = 0;
    currentTeams.forEach((team, teamIndex) => {
        // Calculate how many members this team should get
        const membersForThisTeam = teamIndex < extraMembers ?
            minMembersPerTeam + 1 : minMembersPerTeam;

        // Add members to the team
        for (let i = 0; i < membersForThisTeam; i++) {
            team.members.push(shuffledParticipants[currentIndex]);
            currentIndex++;
        }
    });

    displayResults();
}

// Display the results in a grid
function displayResults() {
    const resultsSection = document.getElementById('results-section');
    const teamsGrid = document.getElementById('teamsGrid');

    resultsSection.style.display = 'block';

    teamsGrid.innerHTML = currentTeams.map(team => `
        <div class="team-card fade-in">
            <h3>${team.name}</h3>
            <ul>
                ${team.members.map(member => `<li>${member}</li>`).join('')}
            </ul>
        </div>
    `).join('');

    // Hide the input section and sort button
    document.querySelector('.input-section').style.display = 'none';
    document.getElementById('sortButton').style.display = 'none';
}

// Reset everything to start over
function resetAll() {
    participants.length = 0;
    currentTeams = [];
    isTeamCountSet = false;
    areTeamNamesConfirmed = false;

    // Reset display
    document.getElementById('results-section').style.display = 'none';
    document.getElementById('teamNamesSection').style.display = 'none';
    document.getElementById('participantSection').style.display = 'none';
    document.querySelector('.setup-section').style.display = 'block';

    // Reset inputs
    document.getElementById('teamCount').value = '4';
    document.getElementById('teamCount').disabled = false;
    document.querySelector('.team-count-selector button').disabled = false;
    document.getElementById('nameInput').value = '';
    if (document.getElementById('customTeamList')) {
        document.getElementById('customTeamList').value = '';
    }

    // Reset controls
    document.getElementById('teamThemeSelect').disabled = true;
    document.getElementById('confirmTeamNamesBtn').disabled = true;
    document.querySelector('.secondary-button').disabled = true;
    document.getElementById('nameInput').disabled = true;
    document.querySelector('.name-input button').disabled = true;
    document.getElementById('sortButton').disabled = true;

    updateParticipantsList();
}

// Add enter key support for the name input
document.getElementById('nameInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addParticipant();
    }
});
