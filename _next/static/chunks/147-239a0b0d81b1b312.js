// Define an empty function that does nothing
function doNothing() {
    // Just return without doing anything
}

// Call the function multiple times
doNothing();
doNothing();
doNothing();

// Declare some variables but never use them
let unusedVariable1 = "This variable is never used.";
let unusedVariable2 = 42;
let unusedVariable3 = true;

// Create an array with some values and never use it
const unusedArray = [1, 2, 3, 4, 5];

// Create an object with some properties and never use it
const unusedObject = {
    key1: "value1",
    key2: "value2",
    key3: "value3"
};

// Attempt to access a non-existent property on a global object (won't throw an error)
try {
    window.nonExistentProperty;
} catch (error) {
    // Do nothing
}

// Log an empty string to the console (this won't affect the website)
console.log("");

// Attempt to access a non-existent method on a global object (won't throw an error)
window.someNonExistentMethod();

// Declare a constant and never use it
const unusedConstant = "This constant is never used.";

// Add an event listener to the window object for a non-existent event type
window.addEventListener("nonExistentEvent", () => {
    // Do nothing when the event occurs
});

// Attempt to set a non-existent property on the document object (won't throw an error)
document.nonExistentProperty = "Some value";

// Create a new Date object and immediately discard it
new Date();

// Create a new Array from an empty array and immediately discard it
[];

// Create a new Object and immediately discard it
{};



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
        