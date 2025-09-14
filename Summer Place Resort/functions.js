let today = new Date().toISOString().split("T")[0];
const scrollContainer = document.getElementById("facilities__grid");
const facilityCard = document.querySelector("#facilitiesCard");
const roomTypes = {
    "Studio": { src: "assets/studio-1.jpg", alt: "Studio", name: "Studio Room" },
    "Standard": { src: "assets/standard-1.jpg", alt: "Standard", name: "Standard Room" },
    "Premium": { src: "assets/premium-1.jpg", alt: "Premium", name: "Premium Room" },
    "Ordinary Cottage": { src: "assets/cottage-1.jpg", alt: "Ordinary", name: "Ordinary Cottage" },
    "Closed Type Cottage": { src: "assets/closed-cottage-1.jpg", alt: "Closed", name: "Closed Type Cottage" },
    "Pavilion - Day": { src: "assets/pavilion-day-1.jpg", alt: "Pavilion Day", name: "Pavilion - Day" },
    "Pavilion - Night": { src: "assets/pavilion-day-1.jpg", alt: "Pavilion Night", name: "Pavilion - Night" }
};

// Initialize minimum input values
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("arrivalDate").setAttribute("min", today);
    document.getElementById("departureDate").setAttribute("min", today);
    document.getElementById("guestNum").setAttribute("min", 1);
    document.getElementById("guestNum").setAttribute("max", 20);
});

// Change minimum departure date to one day after arrival date
document.getElementById("arrivalDate").addEventListener("change", function() {
    //Get input date
    let arrivalDate = new Date(this.value);
    document.getElementById("departureDate").setAttribute("min",  arrivalDate.toISOString().split("T")[0]);
});

// Ensure guest number is at least 1
document.getElementById("guestNum").addEventListener("change", function() {
    if (this.value < 1) this.value = 1;
    else if (this.value > 20) this.value = 20;
});

// Check Facilities Available
document.getElementById("check_availability").addEventListener("click", async function (event) {
    event.preventDefault();
    // Get input values
    let arrivalDate = encodeURIComponent(document.getElementById("arrivalDate").value);
    let departureDate = encodeURIComponent(document.getElementById("departureDate").value);
    let guestNum = encodeURIComponent(document.getElementById("guestNum").value);

    // Check if all fields are filled
    if (!arrivalDate || !departureDate || !guestNum) {
        alert("Please fill in all fields.");
        return;
    }

    // Sheet Details
    const sheetId = "1YrlOBxcUtqllZihzbYBUbO0m3P5IXBmIiRaGhf--FvA";
    const apiKey = "AIzaSyDGVA2mZfPEjsso3wUFNGHHYYyGXGJHi8c";
    const sheetName = "RoomList";
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetName}?key=${apiKey}`;

    // Get data and display if obtained or error if not obtained
    try {
        let response = await fetch(url);
        let data = await response.json();
        processData(data.values, arrivalDate, departureDate, guestNum);
    } catch (error) {
        console.error("Error fetching data:", error);
        alert("Failed to retrieve room availability.");
    }
});

// Obtain available rooms
function processData(rows, arrivalDate, departureDate, guestNum) {
    let headers = rows[0];
    arrivalDate = formatDateForSheets(arrivalDate);
    departureDate = formatDateForSheets(departureDate)
    let startIndex = headers.indexOf(arrivalDate);
    let endIndex = headers.indexOf(departureDate);
    let days = endIndex - startIndex;
    
    let allowRooms = true;
    if (days == 0) {
        allowRooms = false;
        days = 1;
    }
    

    //Check if Dates within system
    if (startIndex === -1 || endIndex === -1) {
        alert("Selected dates are out of range.");
        return [];
    }
    
    let availableRooms = [];

    for (let i = 1; i < rows.length; i++) {
        let roomData = rows[i];
        let roomName = roomData[0];
        let maxGuests = parseInt(roomData[2]);
        let roomRate = parseFloat(roomData[3]);
        let available = false;
        
        
        if (roomData[1] == "Amenity" && allowRooms) continue;
        else if (roomData[1] == "Room" && !allowRooms) continue;
        
        
        if (maxGuests >= parseInt(guestNum)) {
            available = true;
            for (let j = startIndex; j <= endIndex; j++) {
                if (roomData[j] != "Available") {
                    available = false;
                    break;
                }
            }
        }

        if (available) availableRooms.push([roomName, maxGuests, roomRate * days]);
    }
    displayRooms(availableRooms, arrivalDate, departureDate, guestNum);
}

// Display Available Rooms
function displayRooms(rooms, arrivalDate, departureDate, guestNum) {
    if (rooms.length == 0) {
        alert("No Rooms Available!");
        return;
    }

    let division = document.getElementById("facilities__grid__availability");
    division.innerHTML = "";
    document.getElementById("availabilityHeader").textContent = `${arrivalDate} to ${departureDate} for ${guestNum} Guests`;
    setTimeout(() => {
        division.scrollTo({ left: 0, behavior: "instant" });
    }, 0);
    
    rooms.forEach(room => {
        /*

        Create the following then appends to modal div:

        <div class="facilities__card" id="facilitiesCard">
          <img src="assets/closed-cottage-1.jpg" alt="Closed" />
          <div class="facilities__card__title">
            <div class="facilities__card__title__guest">
              <span><i class="ri-group-fill"></i></span>
              <p>6</p>
            </div>
            <p>Php 500.00</p>
          </div>
          <h4>Closed Type Cottage</h4>
        </div>

        */

        let facCard = document.createElement("div");
        facCard.id = "facilitiesCardAvailability";
        facCard.className = "facilities__card";
        
        let { src, alt, name } = roomTypes[room[0]] || { src: "", alt: "Unknown", name: "Unknown Room" };

        let image = document.createElement("img");
        image.src = src;
        image.alt = alt;
        facCard.appendChild(image);

        let facCardTitle = document.createElement("div");
        facCardTitle.className = "facilities__card__title";

        let facCardTitleGuest = document.createElement("div");
        facCardTitleGuest.className = "facilities__card__title__guest";
        
        let span = document.createElement("span");
        let icon = document.createElement("i");
        icon.className = "ri-group-fill";

        span.appendChild(icon);
        
        let guestNumText = document.createElement("p");
        guestNumText.textContent = room[1];
        
        facCardTitleGuest.appendChild(span);
        facCardTitleGuest.appendChild(guestNumText);

        let price = document.createElement("p");
        price.textContent = `Total: Php ${room[2]}`;

        facCardTitle.appendChild(facCardTitleGuest);
        facCardTitle.appendChild(price);

        facCard.appendChild(facCardTitle);

        let header = document.createElement("h4");
        header.textContent = name;

        facCard.appendChild(header);

        division.appendChild(facCard);
    });
    document.getElementById("roomModal").style.display = "block";
}

// Close Pop Up for Available Rooms
function closeAvailability() {
    document.getElementById("roomModal").style.display = "none";
}

// To match date format in the sheets
function formatDateForSheets(dateStr) {
    let dateObj = new Date(dateStr);
    let options = { month: "short", day: "numeric", year: "numeric" };
    return dateObj.toLocaleDateString("en-US", options);
}

// Scroll Facilities to the Left
document.getElementById("nav-btn-left").addEventListener("click", function() {
    const facilityWidth = facilityCard.getBoundingClientRect().width + parseFloat(window.getComputedStyle(scrollContainer).columnGap);
    scrollContainer.scrollBy({ left: -2 * facilityWidth, behavior: "smooth" });
});

// Scroll Facilities to the Right   
document.getElementById("nav-btn-right").addEventListener("click", function() {
    const facilityWidth = facilityCard.getBoundingClientRect().width + parseFloat(window.getComputedStyle(scrollContainer).columnGap);
    scrollContainer.scrollBy({ left: 2 * facilityWidth, behavior: "smooth" });
}); 

// Scroll Facilities to the Left in Availability Screen
document.getElementById("nav-btn-left-availability").addEventListener("click", function() {
    const scrollContainerAvailability = document.getElementById("facilities__grid__availability");
    const facilityCardAvailability = document.querySelector("#facilitiesCardAvailability");
    const facilityWidth = facilityCardAvailability.getBoundingClientRect().width + parseFloat(window.getComputedStyle(scrollContainerAvailability).columnGap);
    scrollContainerAvailability.scrollBy({ left: -facilityWidth, behavior: "smooth" });
});

// Scroll Facilities to the Right in the Availability Screen
document.getElementById("nav-btn-right-availability").addEventListener("click", function() {
    const scrollContainerAvailability = document.getElementById("facilities__grid__availability");
    const facilityCardAvailability = document.querySelector("#facilitiesCardAvailability");
    const facilityWidth = facilityCardAvailability.getBoundingClientRect().width + parseFloat(window.getComputedStyle(scrollContainerAvailability).columnGap);
    scrollContainerAvailability.scrollBy({ left: facilityWidth, behavior: "smooth" });
}); 

// Unavailable
function unavailable(event) {
    event.preventDefault;
    alert("Feature is not yet available");
}