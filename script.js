const sampleProfiles = [
  {
    alias: "Cynthia",
    descriptor: "Thumbs up mug",
    age: "33",
    vesselType: "mug",
    material: "ceramic",
    duration: "5+ years",
    origin: "hand made",
    memory: "I feel very motivated when I look at this mug",
    image: "mug1.jpg"
  },
  {
    alias: "Cindy",
    descriptor: "Long handle mug",
    age: "22",
    vesselType: "mug",
    material: "ceramic",
    duration: "1 year",
    origin: "gift from a friend",
    drink: "ice water",
    image: "mug2.jpg"
  },
  {
    alias: "Celene",
    descriptor: "Tea cups",
    age: "18",
    vesselType: "tea cup",
    material: "ceramic",
    duration: "a few months",
    origin: "home kitchen shelf",
    image: "mug3.jpg"
  },
  {
    alias: "Celeste",
    descriptor: "Cat cup",
    age: "60",
    vesselType: "mug",
    material: "ceramic",
    duration: "2-5 years",
    origin: "work event",
    lifePart: "work",
    image: "Mug4.jpg"
  }
];

const SAVED_MUGS_KEY = "my-favorite-mug-uploads";
const DECISION_STEP_INDEX = 7;
const OPTIONAL_STEP_INDEXES = [8, 9, 10, 11, 12, 13];
const BASIC_STEP_INDEXES = [0, 1, 2, 3, 4, 5, 6];
const NO_MOVE_LIMIT = 3;
const WELCOME_TRANSITION_MS = 1000;
const WELCOME_TRANSITION_FADE_MS = 700;

const elements = {
  welcomeScreen: document.getElementById("welcome-screen"),
  mainSite: document.getElementById("main-site"),
  welcomePrompt: document.getElementById("welcome-prompt"),
  welcomeNameStep: document.getElementById("welcome-name-step"),
  welcomeNameInput: document.getElementById("welcome-name"),
  welcomeContinueButton: document.getElementById("welcome-continue"),
  welcomeQuestion: document.getElementById("welcome-question"),
  welcomeYesButton: document.getElementById("welcome-yes"),
  welcomeNoButton: document.getElementById("welcome-no"),
  welcomeActions: document.getElementById("welcome-actions"),
  welcomeFollowup: document.getElementById("welcome-followup"),
  whyNoInput: document.getElementById("why-no"),
  submitWhyButton: document.getElementById("submit-why"),
  leavePageButton: document.getElementById("leave-page"),
  continueHomeButton: document.getElementById("continue-home"),
  welcomeTransition: document.getElementById("welcome-transition"),
  welcomeTransitionImage: document.getElementById("welcome-transition-image"),
  homeView: document.getElementById("home-view"),
  uploadPage: document.getElementById("upload-page"),
  archiveGrid: document.getElementById("archive-grid"),
  openFormButton: document.getElementById("open-form"),
  closeFormButton: document.getElementById("close-form"),
  formBackdrop: document.getElementById("form-backdrop"),
  vesselForm: document.getElementById("vessel-form"),
  nextButton: document.getElementById("next-button"),
  backButton: document.getElementById("back-button"),
  skipButton: document.getElementById("skip-button"),
  finalSubmitButton: document.getElementById("final-submit"),
  submitBasicButton: document.getElementById("submit-basic"),
  continueOptionalButton: document.getElementById("continue-optional"),
  progressFill: document.getElementById("progress-fill"),
  progressLabel: document.getElementById("progress-label"),
  imageInput: document.getElementById("vessel-image"),
  selectedFileName: document.getElementById("selected-file-name"),
  ageSelect: document.getElementById("age"),
  mugLoveInput: document.getElementById("mug-love"),
  mugLoveValue: document.getElementById("mug-love-value"),
  imagePreview: document.getElementById("image-preview"),
  previewPlaceholder: document.getElementById("preview-placeholder"),
  profileCard: document.getElementById("profile-card"),
  profileModal: document.getElementById("profile-modal"),
  profileModalBackdrop: document.getElementById("profile-modal-backdrop"),
  closeProfileButton: document.getElementById("close-profile"),
  startRecordingButton: document.getElementById("start-recording"),
  stopRecordingButton: document.getElementById("stop-recording"),
  audioPlayback: document.getElementById("audio-playback"),
  recordStatus: document.getElementById("record-status"),
  filterOptions: Array.from(document.querySelectorAll(".filter-option")),
  steps: Array.from(document.querySelectorAll(".step"))
};

const state = {
  currentStep: 0,
  reachedOptional: false,
  uploadedImageData: "",
  audioDataUrl: "",
  mediaRecorder: null,
  audioChunks: [],
  savedMugs: loadSavedMugs(),
  activeMaterialFilter: "",
  welcomeIntroActive: true,
  noMoveCount: 0
};

init();

function init() {
  populateAgeOptions();
  renderArchive(getFilteredMugs());
  updateStepUI();
  bindEvents();
}

function bindEvents() {
  if (elements.mugLoveInput && elements.mugLoveValue) {
    elements.mugLoveInput.addEventListener("input", updateLoveValue);
  }

  elements.filterOptions.forEach((option) => {
    option.addEventListener("click", () => setMaterialFilter(option));
  });

  window.addEventListener("keydown", handleWelcomeIntroKey, true);
  elements.welcomeContinueButton.addEventListener("click", continueFromWelcomeName);
  elements.welcomeNameInput.addEventListener("keydown", handleWelcomeNameKeydown);
  elements.welcomeYesButton.addEventListener("click", handleWelcomeYes);
  elements.welcomeNoButton.addEventListener("mouseenter", handleWelcomeNoMouseEnter);
  elements.welcomeNoButton.addEventListener("click", handleWelcomeNoClick);
  elements.submitWhyButton.addEventListener("click", submitWhyResponse);
  elements.leavePageButton.addEventListener("click", leavePage);
  elements.continueHomeButton.addEventListener("click", enterHomePage);

  elements.openFormButton.addEventListener("click", openUploadPage);
  elements.closeFormButton.addEventListener("click", closeUploadPage);
  elements.formBackdrop.addEventListener("click", closeUploadPage);

  document.addEventListener("keydown", handleGlobalKeydown);

  elements.nextButton.addEventListener("click", goToNextStep);
  elements.skipButton.addEventListener("click", skipStep);
  elements.backButton.addEventListener("click", goToPreviousStep);
  elements.submitBasicButton.addEventListener("click", submitBasicProfile);
  elements.continueOptionalButton.addEventListener("click", continueOptionalProfile);
  elements.imageInput.addEventListener("change", handleImagePreview);
  elements.vesselForm.addEventListener("submit", handleFormSubmit);

  elements.startRecordingButton.addEventListener("click", startRecording);
  elements.stopRecordingButton.addEventListener("click", stopRecording);

  elements.closeProfileButton.addEventListener("click", closeProfileModal);
  elements.profileModalBackdrop.addEventListener("click", closeProfileModal);
}

function updateLoveValue() {
  elements.mugLoveValue.textContent = elements.mugLoveInput.value;
}

function setMaterialFilter(option) {
  state.activeMaterialFilter = option.dataset.material || "";
  elements.filterOptions.forEach((item) => {
    item.classList.toggle("active", item === option);
  });
  renderArchive(getFilteredMugs());
}

function handleWelcomeIntroKey(event) {
  if (!state.welcomeIntroActive || elements.welcomeScreen.classList.contains("hidden")) {
    return;
  }

  if (event.key === "Tab" || event.metaKey || event.ctrlKey || event.altKey) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  revealWelcomeNameStep();
}

function revealWelcomeNameStep() {
  if (!state.welcomeIntroActive) {
    return;
  }

  state.welcomeIntroActive = false;
  elements.welcomePrompt.classList.add("hidden");
  elements.welcomeNameStep.classList.remove("hidden");
  elements.welcomeContinueButton.classList.remove("hidden");
  elements.welcomeNameInput.focus();
}

function handleWelcomeNameKeydown(event) {
  if (event.key !== "Enter") {
    return;
  }

  event.preventDefault();
  continueFromWelcomeName();
}

function continueFromWelcomeName() {
  if (!elements.welcomeNameInput.value.trim()) {
    elements.welcomeNameInput.focus();
    return;
  }

  elements.welcomeNameStep.classList.add("hidden");
  elements.welcomeContinueButton.classList.add("hidden");
  elements.welcomeQuestion.classList.remove("hidden");
}

function handleWelcomeYes() {
  showWelcomeTransition("yay.jpg", () => {
    elements.welcomeScreen.classList.add("hidden");
    elements.mainSite.classList.remove("hidden");
    openUploadPage();
  });
}

function handleWelcomeNoMouseEnter() {
  if (state.noMoveCount >= NO_MOVE_LIMIT) {
    elements.welcomeNoButton.classList.add("is-free");
    return;
  }

  state.noMoveCount += 1;
  moveNoButton();

  if (state.noMoveCount >= NO_MOVE_LIMIT) {
    elements.welcomeNoButton.classList.add("is-free");
  }
}

function handleWelcomeNoClick() {
  if (state.noMoveCount < NO_MOVE_LIMIT) {
    moveNoButton();
    return;
  }

  elements.welcomeActions.classList.add("hidden");
  elements.welcomeFollowup.classList.remove("hidden");
}

function leavePage() {
  window.location.href = "about:blank";
}

function submitWhyResponse() {
  const response = elements.whyNoInput.value.trim();
  if (!response) {
    elements.whyNoInput.focus();
    return;
  }

  elements.whyNoInput.value = "";
  enterHomePage();
}

function enterHomePage() {
  elements.welcomeScreen.classList.add("hidden");
  elements.mainSite.classList.remove("hidden");
}

function handleGlobalKeydown(event) {
  if (event.key !== "Escape") {
    return;
  }

  if (!elements.uploadPage.classList.contains("hidden")) {
    closeUploadPage();
  }

  if (!elements.profileModal.classList.contains("hidden")) {
    closeProfileModal();
  }
}

function goToNextStep() {
  if (!validateStep(state.currentStep)) {
    return;
  }

  if (state.currentStep === DECISION_STEP_INDEX) {
    state.reachedOptional = true;
    state.currentStep = OPTIONAL_STEP_INDEXES[0];
  } else if (state.currentStep < elements.steps.length - 1) {
    state.currentStep += 1;
  }

  updateStepUI();
}

function skipStep() {
  if (state.currentStep >= elements.steps.length - 1 || state.currentStep === DECISION_STEP_INDEX) {
    return;
  }

  state.currentStep += 1;
  updateStepUI();
}

function goToPreviousStep() {
  if (state.currentStep === OPTIONAL_STEP_INDEXES[0] && !state.reachedOptional) {
    state.currentStep = DECISION_STEP_INDEX;
  } else if (state.currentStep > 0) {
    state.currentStep -= 1;
  }

  updateStepUI();
}

function submitBasicProfile() {
  if (!validateBasicSteps()) {
    return;
  }

  handleSubmission(false);
}

function continueOptionalProfile() {
  if (!validateBasicSteps()) {
    return;
  }

  state.reachedOptional = true;
  state.currentStep = OPTIONAL_STEP_INDEXES[0];
  updateStepUI();
}

function handleFormSubmit(event) {
  event.preventDefault();

  if (state.reachedOptional) {
    const invalidOptionalStep = OPTIONAL_STEP_INDEXES.find((index) => !validateStep(index, false));
    if (invalidOptionalStep !== undefined) {
      state.currentStep = invalidOptionalStep;
      updateStepUI();
      return;
    }
  }

  if (validateBasicSteps()) {
    handleSubmission(state.reachedOptional);
  }
}

function validateBasicSteps() {
  const invalidBasicStep = BASIC_STEP_INDEXES.find((index) => !validateStep(index, true));
  if (invalidBasicStep === undefined) {
    return true;
  }

  state.currentStep = invalidBasicStep;
  updateStepUI();
  return false;
}

function validateStep(stepIndex, focusInvalid = true) {
  const step = elements.steps[stepIndex];
  const fields = Array.from(step.querySelectorAll("input, select, textarea"));
  let isValid = true;
  let firstInvalidField = null;

  fields.forEach((field) => {
    field.classList.remove("is-invalid");

    if (field.type === "radio" || field.type === "checkbox") {
      const group = Array.from(elements.vesselForm.querySelectorAll(`input[name="${field.name}"]`));
      const groupHasValue = group.some((input) => input.checked);

      if (field.required && !groupHasValue) {
        isValid = false;
        group.forEach((input) => {
          input.nextElementSibling.classList.add("is-invalid");
        });
        firstInvalidField ||= field;
      } else {
        group.forEach((input) => {
          input.nextElementSibling.classList.remove("is-invalid");
        });
      }

      return;
    }

    if (!field.checkValidity()) {
      isValid = false;
      field.classList.add("is-invalid");
      firstInvalidField ||= field;
    }
  });

  if (!isValid && focusInvalid && firstInvalidField) {
    firstInvalidField.focus();
  }

  return isValid;
}

function updateStepUI() {
  elements.steps.forEach((step, index) => {
    step.classList.toggle("active", index === state.currentStep);
  });

  const activeStep = elements.steps[state.currentStep];
  const progress = ((state.currentStep + 1) / elements.steps.length) * 100;
  const isDecisionStep = state.currentStep === DECISION_STEP_INDEX;
  const isLastStep = state.currentStep === elements.steps.length - 1;

  elements.progressFill.style.width = `${progress}%`;
  elements.progressLabel.textContent = activeStep.dataset.label;

  elements.backButton.classList.toggle("hidden", state.currentStep === 0);
  elements.nextButton.classList.toggle("hidden", isDecisionStep || isLastStep);
  elements.skipButton.classList.toggle("hidden", isDecisionStep || isLastStep);
  elements.finalSubmitButton.classList.toggle("hidden", !isLastStep);
}

function handleImagePreview(event) {
  const [file] = event.target.files;

  if (!file) {
    state.uploadedImageData = "";
    elements.imagePreview.removeAttribute("src");
    elements.previewPlaceholder.classList.remove("hidden");
    elements.selectedFileName.textContent = "No file chosen";
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    state.uploadedImageData = reader.result;
    elements.imagePreview.src = state.uploadedImageData;
    elements.previewPlaceholder.classList.add("hidden");
    elements.selectedFileName.textContent = file.name;
  });
  reader.readAsDataURL(file);
}

function handleSubmission(includeOptional) {
  const formData = new FormData(elements.vesselForm);
  const selectedMaterials = formData.getAll("material");
  const originChoice = formData.get("originChoice");
  const originOther = formData.get("originOther")?.trim();

  const profile = {
    alias: elements.welcomeNameInput.value.trim(),
    age: formData.get("age"),
    vesselType: formData.get("vesselType"),
    material: selectedMaterials.join(", "),
    uploadDate: formData.get("uploadDate"),
    duration: formData.get("duration"),
    origin: originChoice === "Other" ? originOther : originChoice,
    routine: includeOptional ? formData.get("routine") : "",
    mugLove: includeOptional ? formData.get("mugLove") : "",
    drink: includeOptional ? formData.get("drinkChoice") : "",
    memory: includeOptional ? formData.get("memory") : "",
    mugName: includeOptional ? formData.get("mugName") : "",
    spotifyLink: includeOptional ? formData.get("spotifyLink") : "",
    audioUrl: includeOptional ? state.audioDataUrl : "",
    image: state.uploadedImageData || createPlaceholderSvg("#ece7df", "#b7b2a8", "Favorite Mug")
  };

  state.savedMugs.unshift(profile);
  saveMugs(state.savedMugs);
  renderArchive(getFilteredMugs());
  closeUploadPage();
  resetFormState();
}

function resetFormState() {
  elements.vesselForm.reset();
  state.currentStep = 0;
  state.reachedOptional = false;
  state.uploadedImageData = "";
  state.audioDataUrl = "";
  state.audioChunks = [];
  elements.imagePreview.removeAttribute("src");
  elements.previewPlaceholder.classList.remove("hidden");
  elements.selectedFileName.textContent = "No file chosen";
  elements.audioPlayback.hidden = true;
  elements.audioPlayback.removeAttribute("src");
  elements.recordStatus.textContent = "Microphone idle.";
  elements.startRecordingButton.disabled = false;
  elements.stopRecordingButton.disabled = true;
  if (elements.mugLoveValue) {
    elements.mugLoveValue.textContent = "5";
  }
  updateStepUI();
}

function renderArchive(items) {
  elements.archiveGrid.innerHTML = "";
  items.forEach((item) => {
    elements.archiveGrid.appendChild(createArchiveCard(item));
  });
}

function createArchiveCard(profile) {
  const card = document.createElement("article");
  const title = profile.mugName || profile.descriptor || "Untitled mug";
  const hoverText = profile.descriptor || profile.mugName || "Click to open profile.";

  card.className = "archive-card";
  card.innerHTML = `
    <button class="archive-toggle" type="button" aria-expanded="false">
      <div class="archive-media">
        <img src="${profile.image}" alt="${title}">
        <div class="archive-hover">
          <p>${hoverText}</p>
        </div>
      </div>
      <div class="archive-content">
        <h3>${profile.alias}</h3>
        <p class="archive-meta">${title}</p>
      </div>
    </button>
  `;

  const toggle = card.querySelector(".archive-toggle");
  toggle.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "true");
    openProfileModal(profile);
  });

  return card;
}

function openProfileModal(profile) {
  renderProfile(profile);
  elements.profileModal.classList.remove("hidden");
  elements.profileModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

function closeProfileModal() {
  elements.profileModal.classList.add("hidden");
  elements.profileModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function renderProfile(profile) {
  const detailItems = [
    profileItem("Age", profile.age),
    profileItem("Mug type", profile.vesselType),
    profileItem("Material", profile.material),
    profileItem("Upload date", profile.uploadDate),
    profileItem("Origin", profile.origin),
    profileItem("Duration", profile.duration),
    profile.descriptor ? profileItem("Descriptor", profile.descriptor) : "",
    profile.routine ? profileItem("Reached for", profile.routine) : "",
    profile.mugLove ? profileItem("Love level", `${profile.mugLove}/10`) : "",
    profile.drink ? profileItem("Usual drink", profile.drink) : "",
    profile.lifePart ? profileItem("Belongs to", profile.lifePart) : "",
    profile.mugName ? profileItem("Mug name", profile.mugName) : "",
    profile.spotifyLink ? profileLinkItem("Spotify", profile.spotifyLink) : ""
  ].filter(Boolean).join("");

  const memoryMarkup = profile.memory
    ? `<p>${profile.memory}</p>`
    : `<p class="empty-note">No reflective note was added to this entry.</p>`;

  const audioMarkup = profile.audioUrl
    ? `<audio controls src="${profile.audioUrl}"></audio>`
    : `<p class="empty-note">No voice note recorded.</p>`;

  elements.profileCard.innerHTML = `
    <div class="profile-image">
      <img src="${profile.image}" alt="${profile.mugName || profile.descriptor || "Mug profile"}">
    </div>
    <div class="profile-body">
      <div class="profile-header">
        <h3>${profile.alias}</h3>
        ${profile.mugName ? `<p class="profile-meta">${profile.mugName}</p>` : ""}
      </div>

      <div class="profile-grid">
        ${detailItems}
      </div>

      <div class="profile-story">
        ${memoryMarkup}
      </div>

      <div class="profile-story">
        <p class="profile-line">Voice note</p>
        ${audioMarkup}
      </div>
    </div>
  `;
}

function profileItem(label, value) {
  return `
    <div class="profile-item">
      <span>${label}</span>
      <strong>${value || "Not provided"}</strong>
    </div>
  `;
}

function profileLinkItem(label, value) {
  return `
    <div class="profile-item">
      <span>${label}</span>
      <strong><a href="${value}" target="_blank" rel="noreferrer">Open link</a></strong>
    </div>
  `;
}

async function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    elements.recordStatus.textContent = "Audio recording is not supported in this browser.";
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.audioChunks = [];
    state.mediaRecorder = new MediaRecorder(stream);

    state.mediaRecorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) {
        state.audioChunks.push(event.data);
      }
    });

    state.mediaRecorder.addEventListener("stop", () => {
      const blob = new Blob(state.audioChunks, { type: "audio/webm" });
      const reader = new FileReader();

      reader.addEventListener("load", () => {
        state.audioDataUrl = reader.result;
        elements.audioPlayback.src = state.audioDataUrl;
        elements.audioPlayback.hidden = false;
        elements.recordStatus.textContent = "Voice note captured.";
        elements.startRecordingButton.disabled = false;
        elements.stopRecordingButton.disabled = true;
        stream.getTracks().forEach((track) => track.stop());
      });

      reader.readAsDataURL(blob);
    });

    state.mediaRecorder.start();
    elements.recordStatus.textContent = "Recording...";
    elements.startRecordingButton.disabled = true;
    elements.stopRecordingButton.disabled = false;
  } catch (error) {
    elements.recordStatus.textContent = "Microphone access was denied or unavailable.";
  }
}

function stopRecording() {
  if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
    state.mediaRecorder.stop();
  }
}

function openUploadPage() {
  elements.homeView.classList.add("hidden");
  elements.uploadPage.classList.remove("hidden");
}

function closeUploadPage() {
  elements.uploadPage.classList.add("hidden");
  elements.homeView.classList.remove("hidden");
}

function getFilteredMugs() {
  const allMugs = [...state.savedMugs, ...sampleProfiles];
  if (!state.activeMaterialFilter) {
    return allMugs;
  }

  const query = state.activeMaterialFilter.toLowerCase();
  return allMugs.filter((item) => (item.material || "").toLowerCase().includes(query));
}

function showWelcomeTransition(imageSrc, onComplete) {
  elements.welcomeTransitionImage.src = imageSrc;
  elements.welcomeTransition.classList.remove("hidden", "is-fading");

  window.setTimeout(() => {
    elements.welcomeTransition.classList.add("is-fading");
  }, WELCOME_TRANSITION_FADE_MS);

  window.setTimeout(() => {
    elements.welcomeTransition.classList.add("hidden");
    elements.welcomeTransition.classList.remove("is-fading");
    if (typeof onComplete === "function") {
      onComplete();
    }
  }, WELCOME_TRANSITION_MS);
}

function moveNoButton() {
  const containerRect = elements.welcomeActions.getBoundingClientRect();
  const buttonRect = elements.welcomeNoButton.getBoundingClientRect();
  const minX = Math.max(containerRect.width * 0.52, 0);
  const maxX = Math.max(containerRect.width - buttonRect.width, minX);
  const maxY = Math.max(containerRect.height - buttonRect.height, 0);

  elements.welcomeNoButton.style.left = `${minX + (Math.random() * Math.max(maxX - minX, 0))}px`;
  elements.welcomeNoButton.style.right = "auto";
  elements.welcomeNoButton.style.top = `${Math.random() * maxY}px`;
}

function populateAgeOptions() {
  for (let age = 1; age <= 100; age += 1) {
    const option = document.createElement("option");
    option.value = String(age);
    option.textContent = String(age);
    elements.ageSelect.appendChild(option);
  }
}

function createPlaceholderSvg(bg, tone, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="${bg}"/>
      <rect x="84" y="96" width="632" height="808" rx="34" fill="rgba(255,255,255,0.32)" stroke="rgba(17,17,17,0.12)"/>
      <path d="M285 308h204c18 0 33 15 33 33v248c0 66-54 120-120 120h-30c-66 0-120-54-120-120V341c0-18 15-33 33-33Z" fill="${tone}" opacity="0.94"/>
      <path d="M522 380h54c39 0 71 32 71 71v52c0 39-32 71-71 71h-39" fill="none" stroke="${tone}" stroke-width="34" stroke-linecap="round"/>
      <text x="400" y="854" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" fill="#343434" letter-spacing="6">${label}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function loadSavedMugs() {
  try {
    const raw = localStorage.getItem(SAVED_MUGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveMugs(items) {
  try {
    localStorage.setItem(SAVED_MUGS_KEY, JSON.stringify(items));
  } catch (error) {
    // Ignore storage errors so the rest of the page still works.
  }
}
