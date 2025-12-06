// Survey Form - Day 63
// Multi-step form with validation

class SurveyForm {
  constructor() {
    this.currentSection = 1;
    this.totalSections = 5;
    this.formData = {};
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.updateProgress();
    this.updateNavigation();
  }

  setupEventListeners() {
    const form = document.getElementById("surveyForm");
    const nextBtn = document.getElementById("nextBtn");
    const prevBtn = document.getElementById("prevBtn");
    const submitBtn = document.getElementById("submitBtn");
    const resetBtn = document.getElementById("resetBtn");

    // Next button
    nextBtn.addEventListener("click", () => {
      if (this.validateCurrentSection()) {
        this.nextSection();
      }
    });

    // Previous button
    prevBtn.addEventListener("click", () => {
      this.previousSection();
    });

    // Form submission
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (this.validateCurrentSection()) {
        this.submitForm();
      }
    });

    // Reset button
    resetBtn.addEventListener("click", () => {
      this.resetForm();
    });

    // Real-time validation
    const requiredInputs = form.querySelectorAll("[required]");
    requiredInputs.forEach((input) => {
      input.addEventListener("blur", () => {
        this.validateField(input);
      });
    });
  }

  validateCurrentSection() {
    const currentSectionElement = document.querySelector(
      `.form-section[data-section="${this.currentSection}"]`
    );
    const requiredFields = currentSectionElement.querySelectorAll("[required]");
    let isValid = true;

    requiredFields.forEach((field) => {
      if (!this.validateField(field)) {
        isValid = false;
      }
    });

    return isValid;
  }

  validateField(field) {
    const errorId = field.id + "Error";
    const errorElement = document.getElementById(errorId);
    let isValid = true;
    let errorMessage = "";

    // Remove previous error styling
    field.classList.remove("error");

    // Check if field is required and empty
    if (field.hasAttribute("required") && !field.value.trim()) {
      isValid = false;
      errorMessage = "This field is required";
    }

    // Email validation
    if (field.type === "email" && field.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value)) {
        isValid = false;
        errorMessage = "Please enter a valid email address";
      }
    }

    // Radio button validation (check if any in group is selected)
    if (field.type === "radio" && field.hasAttribute("required")) {
      const radioGroup = document.querySelectorAll(
        `input[name="${field.name}"]`
      );
      const isChecked = Array.from(radioGroup).some((radio) => radio.checked);
      if (!isChecked) {
        isValid = false;
        errorMessage = "Please select an option";
      }
    }

    // Checkbox validation (for terms)
    if (field.type === "checkbox" && field.hasAttribute("required")) {
      if (!field.checked) {
        isValid = false;
        errorMessage = "You must agree to the terms";
      }
    }

    // Display error
    if (!isValid) {
      field.classList.add("error");
      if (errorElement) {
        errorElement.textContent = errorMessage;
      }
      // Add error styling to input
      field.style.borderColor = "var(--accent-error)";
    } else {
      if (errorElement) {
        errorElement.textContent = "";
      }
      field.style.borderColor = "";
    }

    return isValid;
  }

  nextSection() {
    if (this.currentSection < this.totalSections) {
      this.saveCurrentSectionData();
      this.currentSection++;
      this.showSection(this.currentSection);
      this.updateProgress();
      this.updateNavigation();
    }
  }

  previousSection() {
    if (this.currentSection > 1) {
      this.saveCurrentSectionData();
      this.currentSection--;
      this.showSection(this.currentSection);
      this.updateProgress();
      this.updateNavigation();
    }
  }

  showSection(sectionNumber) {
    // Hide all sections
    document.querySelectorAll(".form-section").forEach((section) => {
      section.classList.remove("active");
    });

    // Show current section
    const currentSection = document.querySelector(
      `.form-section[data-section="${sectionNumber}"]`
    );
    if (currentSection) {
      currentSection.classList.add("active");
      // Scroll to top of form container
      const form = document.getElementById("surveyForm");
      if (form) {
        form.scrollTop = 0;
      }
    }
  }

  saveCurrentSectionData() {
    const currentSectionElement = document.querySelector(
      `.form-section[data-section="${this.currentSection}"]`
    );

    // Get all form inputs in current section
    const inputs = currentSectionElement.querySelectorAll(
      "input, select, textarea"
    );

    inputs.forEach((input) => {
      if (input.type === "checkbox") {
        // Handle checkboxes (multiple values)
        if (!this.formData[input.name]) {
          this.formData[input.name] = [];
        }
        if (input.checked) {
          if (!this.formData[input.name].includes(input.value)) {
            this.formData[input.name].push(input.value);
          }
        } else {
          this.formData[input.name] = this.formData[input.name].filter(
            (val) => val !== input.value
          );
        }
      } else if (input.type === "radio") {
        // Handle radio buttons
        if (input.checked) {
          this.formData[input.name] = input.value;
        }
      } else {
        // Handle text inputs, selects, textareas
        this.formData[input.name] = input.value;
      }
    });
  }

  updateProgress() {
    const progress = (this.currentSection / this.totalSections) * 100;
    document.getElementById("progressFill").style.width = `${progress}%`;
    document.getElementById("currentStep").textContent = this.currentSection;
    document.getElementById("totalSteps").textContent = this.totalSections;
  }

  updateNavigation() {
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const submitBtn = document.getElementById("submitBtn");

    // Show/hide previous button
    if (this.currentSection === 1) {
      prevBtn.style.display = "none";
    } else {
      prevBtn.style.display = "block";
    }

    // Show/hide next/submit buttons
    if (this.currentSection === this.totalSections) {
      nextBtn.style.display = "none";
      submitBtn.style.display = "block";
    } else {
      nextBtn.style.display = "block";
      submitBtn.style.display = "none";
    }
  }

  submitForm() {
    // Save final section data
    this.saveCurrentSectionData();

    // Collect all form data
    const form = document.getElementById("surveyForm");
    const formData = new FormData(form);

    // Convert FormData to object
    const data = {};
    for (let [key, value] of formData.entries()) {
      if (data[key]) {
        // Handle multiple values (checkboxes)
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    }

    // Merge with saved section data
    const finalData = { ...this.formData, ...data };

    // Log form data (in real app, send to server)
    console.log("Form submitted with data:", finalData);

    // Show success message
    this.showSuccessMessage();
  }

  showSuccessMessage() {
    const form = document.getElementById("surveyForm");
    const successMessage = document.getElementById("successMessage");
    const container = document.querySelector(".container");

    form.style.display = "none";
    successMessage.style.display = "flex";

    // Scroll to top of container
    if (container) {
      container.scrollTop = 0;
    }
  }

  resetForm() {
    // Reset form data
    this.formData = {};
    this.currentSection = 1;

    // Reset form
    const form = document.getElementById("surveyForm");
    form.reset();

    // Remove error styles
    form.querySelectorAll(".error").forEach((field) => {
      field.classList.remove("error");
      field.style.borderColor = "";
    });

    // Clear error messages
    document.querySelectorAll(".error-message").forEach((error) => {
      error.textContent = "";
    });

    // Show first section
    this.showSection(1);
    this.updateProgress();
    this.updateNavigation();

    // Show form, hide success message
    form.style.display = "block";
    document.getElementById("successMessage").style.display = "none";
  }
}

// Initialize the form when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new SurveyForm();
});

