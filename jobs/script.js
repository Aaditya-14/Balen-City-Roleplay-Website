const WEBHOOK_URL =
  "https://discord.com/api/webhooks/1432286704450146387/0Ugaby6A8oV6Xf1uZvPm3lYZzLV0O3ZZmYrJvdrtFvdbW8E22MIvQ-yeekrHbKKOij-z";
const DUAL_CHARACTER_WEBHOOK_URL =
  "https://discord.com/api/webhooks/1432291293949853726/G9CiD6UQzvCCm85BM7s1IYHGd2__-qErmuU8A8M4JORtuLZKO4-DtFdGcVZa8jVUzvL4";

let selectedDepartment = "";

const commonQuestions = [
  {
    id: "rpName",
    label: "What is your in-game name (RP Name)?",
    type: "text",
    required: true,
  },
  {
    id: "discordId",
    label: "What is your Discord ID?",
    type: "text",
    required: true,
  },
  {
    id: "age",
    label: "What is your age (OOC)?",
    type: "number",
    required: true,
  },
  {
    id: "experience",
    label: "How many hours of GTARP experience do you have?",
    type: "select",
    options: ["0–50", "50–100", "100–300", "300+"],
    required: true,
  },
  {
    id: "whyJoin",
    label: "Why do you want to join this department? (Minimum 4–5 sentences)",
    type: "textarea",
    required: true,
  },
  {
    id: "activeTime",
    label: "What is your daily active time?",
    type: "select",
    options: ["1–2 hrs", "2–4 hrs", "4–6 hrs", "6+"],
    required: true,
  },
  {
    id: "agreeRules",
    label:
      "Do you understand and agree to follow all server rules and department SOPs?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
];

const pdQuestions = [
  {
    id: "pdExperience",
    label:
      "Do you have any previous PD experience in other servers? If yes, explain.",
    type: "textarea",
    required: true,
  },
  {
    id: "trafficStop",
    label:
      "How would you handle a non-compliant suspect during a traffic stop?",
    type: "textarea",
    required: true,
  },
  {
    id: "disrespect",
    label: "What will you do if a civilian is disrespecting you in RP?",
    type: "select",
    options: [
      "Ignore and follow SOP",
      "Warn them",
      "Call backup",
      "Arrest them according to law",
    ],
    required: true,
  },
  {
    id: "bankRobbery",
    label:
      "A bank robbery has 3 armed suspects inside. What is your first step as an officer? (Short answer)",
    type: "textarea",
    required: true,
  },
  {
    id: "officerBreaksRules",
    label: "If your fellow officer breaks rules, what action will you take?",
    type: "textarea",
    required: true,
  },
  {
    id: "importantQuality",
    label: "What is the most important quality of a police officer?",
    type: "select",
    options: ["Discipline", "Patience", "Communication", "Leadership"],
    required: true,
  },
  {
    id: "skillsRating",
    label: "On a scale of 1–10, rate your driving and weapon-handling skills.",
    type: "number",
    min: 1,
    max: 10,
    required: true,
  },
  {
    id: "understandRules",
    label:
      "Do you understand that Fail-RP, Powergaming, and RDM rules strictly apply to PD?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
];

const emsQuestions = [
  {
    id: "medicalExperience",
    label: "Do you have any Medical RP experience? If yes, explain.",
    type: "textarea",
    required: true,
  },
  {
    id: "firstCheck",
    label: "What is the first thing you check on an unconscious patient?",
    type: "select",
    options: ["Pulse", "ID", "Pocket", "Bandage"],
    required: true,
  },
  {
    id: "panicResponse",
    label: "How will you respond if a patient is shouting or panicking?",
    type: "textarea",
    required: true,
  },
  {
    id: "twoPatients",
    label:
      "Two players are down at the same time. Who do you treat first and why?",
    type: "textarea",
    required: true,
  },
  {
    id: "gunfightZone",
    label:
      "What will you do if someone requests EMS in an active gunfight zone?",
    type: "textarea",
    required: true,
  },
  {
    id: "rpLine",
    label:
      "Write a short RP line of reviving a patient (not only /me, 1–2 lines expected).",
    type: "textarea",
    required: true,
  },
  {
    id: "noWeapons",
    label:
      "Do you understand that EMS cannot carry weapons or be involved in crime?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
];

const dojQuestions = [
  {
    id: "whyDoj",
    label: "Why do you want to join DOJ? (Short answer)",
    type: "textarea",
    required: true,
  },
  {
    id: "lawExperience",
    label: "Do you have any knowledge or experience in law RP or court RP?",
    type: "textarea",
    required: true,
  },
  {
    id: "noProofArrest",
    label:
      "A PD officer arrests a suspect without proof. As DOJ, what will you do?",
    type: "textarea",
    required: true,
  },
  {
    id: "controlSituation",
    label:
      "If both sides (PD and Civilian) are shouting, how will you control the situation?",
    type: "textarea",
    required: true,
  },
  {
    id: "mostImportant",
    label: "What is most important in DOJ?",
    type: "select",
    options: ["Fairness", "Evidence", "Neutrality", "RP Quality"],
    required: true,
  },
  {
    id: "innocentUntilGuilty",
    label:
      'Explain in your own words what "Innocent until proven guilty" means.',
    type: "textarea",
    required: true,
  },
  {
    id: "friendSuspect",
    label:
      "If your friend is the suspect, will you remain unbiased? (YES/NO — explain)",
    type: "textarea",
    required: true,
  },
];

const finalOath = [
  {
    id: "misusePower",
    label:
      "Do you understand that if you misuse your power, you can be suspended or removed from duty?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
];

const dualCharacterQuestions = [
  {
    id: "primaryCharacter",
    label: "What is your Primary Character Name (Main RP Name)?",
    type: "text",
    required: true,
  },
  {
    id: "secondaryCharacter",
    label: "What is your Secondary / Dual Character Name you want to create?",
    type: "text",
    required: true,
  },
  {
    id: "discordName",
    label: "What is your Discord Name / Discord ID?",
    type: "text",
    required: true,
  },
  {
    id: "backgroundStory",
    label:
      "What is the background story of your second character? (Minimum 4–5 sentences)",
    type: "textarea",
    required: true,
  },
  {
    id: "dualRole",
    label:
      "What role or job will your dual character have? (Example: Civilian, Mechanic, DOJ, Taxi Driver, etc.)",
    type: "text",
    required: true,
  },
  {
    id: "whyDualCharacter",
    label:
      "Why do you need a dual character in the city? Explain how it benefits RP.",
    type: "textarea",
    required: true,
  },
  {
    id: "metagameQuestion",
    label:
      "Will your dual character ever mix information or metagame from your main character? (YES/NO — Explain)",
    type: "textarea",
    required: true,
  },
  {
    id: "separatePersonalities",
    label:
      "Do you understand that dual characters must have separate personalities, separate stories, and no connection in RP?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
  {
    id: "noGangActivity",
    label:
      "Do you understand that your dual character is NOT allowed to be in any gang, criminal group, or illegal organization?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
  {
    id: "terminationAgreement",
    label:
      "Do you agree that if you break dual character rules, your second character can be terminated immediately?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
  {
    id: "conflictPrevention",
    label:
      "How will you ensure no conflict of interest and no mixing between both characters? (Short answer)",
    type: "textarea",
    required: true,
  },
  {
    id: "playtimeSplit",
    label:
      "What is your daily playtime split between both characters? (Example: 50/50, 60/40, etc.)",
    type: "text",
    required: true,
  },
  {
    id: "dualCharacterOath",
    label:
      "I understand that my dual character must follow all city rules, must not be involved in any gang or illegal activity, and will remain completely separate from my main character in terms of identity, information, and RP storyline. I agree that any misuse, metagaming, or conflict of interest will result in the immediate removal of my dual character. Do you agree to this oath?",
    type: "radio",
    options: ["YES", "NO"],
    required: true,
  },
];

function showHome() {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById("homePage").classList.add("active");
}

function showDualCharacterForm() {
  buildDualCharacterForm();
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById("dualCharacterPage").classList.add("active");
}

function showDepartments() {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById("departmentPage").classList.add("active");
}

function selectDepartment(dept) {
  selectedDepartment = dept;
  buildForm(dept);
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.getElementById("formPage").classList.add("active");

  const titles = {
    PD: "🚓 Police Department Application",
    EMS: "🚑 EMS Application",
    DOJ: "⚖️ Department of Justice Application",
  };
  document.getElementById("formTitle").textContent = titles[dept];
}

function buildForm(dept) {
  const formContent = document.getElementById("formContent");
  formContent.innerHTML = "";

  // Section 1 - Basic Information
  const section1 = document.createElement("div");
  section1.innerHTML =
    '<div class="section-title">SECTION 1 — BASIC INFORMATION</div>';
  formContent.appendChild(section1);

  commonQuestions.forEach((q) => {
    formContent.appendChild(createFormField(q));
  });

  // Section 2 - Department Specific
  let deptQuestions = [];
  let sectionTitle = "";

  if (dept === "PD") {
    deptQuestions = pdQuestions;
    sectionTitle = "SECTION 2 — POLICE DEPARTMENT APPLICATION";
  } else if (dept === "EMS") {
    deptQuestions = emsQuestions;
    sectionTitle = "SECTION 3 — EMS (MEDICAL SERVICES) APPLICATION";
  } else if (dept === "DOJ") {
    deptQuestions = dojQuestions;
    sectionTitle = "SECTION 4 — DOJ / LAWYER / JUDGE APPLICATION";
  }

  const section2 = document.createElement("div");
  section2.innerHTML = `<div class="section-title">${sectionTitle}</div>`;
  formContent.appendChild(section2);

  deptQuestions.forEach((q) => {
    formContent.appendChild(createFormField(q));
  });

  // Section 3 - Final Oath
  const section3 = document.createElement("div");
  section3.innerHTML =
    '<div class="section-title">SECTION 5 — FINAL OATH (MANDATORY)</div>';
  formContent.appendChild(section3);

  finalOath.forEach((q) => {
    formContent.appendChild(createFormField(q));
  });
}

function createFormField(question) {
  const div = document.createElement("div");
  div.className = "form-group";

  const label = document.createElement("label");
  label.textContent = question.label;
  if (question.required) {
    label.innerHTML += ' <span class="required">*</span>';
  }
  div.appendChild(label);

  if (question.type === "text" || question.type === "number") {
    const input = document.createElement("input");
    input.type = question.type;
    input.name = question.id;
    input.required = question.required;
    if (question.min) input.min = question.min;
    if (question.max) input.max = question.max;
    div.appendChild(input);
  } else if (question.type === "textarea") {
    const textarea = document.createElement("textarea");
    textarea.name = question.id;
    textarea.required = question.required;
    div.appendChild(textarea);
  } else if (question.type === "select") {
    const select = document.createElement("select");
    select.name = question.id;
    select.required = question.required;

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Select an option";
    select.appendChild(defaultOption);

    question.options.forEach((opt) => {
      const option = document.createElement("option");
      option.value = opt;
      option.textContent = opt;
      select.appendChild(option);
    });
    div.appendChild(select);
  } else if (question.type === "radio") {
    const radioGroup = document.createElement("div");
    radioGroup.className = "radio-group";

    question.options.forEach((opt) => {
      const radioDiv = document.createElement("div");
      radioDiv.className = "radio-option";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = question.id;
      input.value = opt;
      input.id = `${question.id}_${opt}`;
      input.required = question.required;

      const optLabel = document.createElement("label");
      optLabel.htmlFor = `${question.id}_${opt}`;
      optLabel.textContent = opt;

      radioDiv.appendChild(input);
      radioDiv.appendChild(optLabel);
      radioGroup.appendChild(radioDiv);
    });
    div.appendChild(radioGroup);
  }

  return div;
}

function buildDualCharacterForm() {
  const formContent = document.getElementById("dualFormContent");
  formContent.innerHTML = "";

  const section = document.createElement("div");
  section.innerHTML =
    '<div class="section-title">🎭 DUAL CHARACTER REQUEST FORM</div>';
  formContent.appendChild(section);

  dualCharacterQuestions.forEach((q) => {
    formContent.appendChild(createFormField(q));
  });

  const oathSection = document.createElement("div");
  oathSection.innerHTML =
    '<div class="section-title">✅ DUAL CHARACTER OATH (MUST AGREE)</div>';
  formContent.appendChild(oathSection);
}

document
  .getElementById("dualCharacterForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {};

    for (let [key, value] of formData.entries()) {
      data[key] = value;
    }

    const embed = {
      title: "🎭 New Dual Character Request",
      color: 0x6b46c1,
      fields: [],
      timestamp: new Date().toISOString(),
    };

    embed.fields.push({
      name: "🎭 DUAL CHARACTER REQUEST",
      value: "━━━━━━━━━━━━━━━━━━━━",
      inline: false,
    });

    dualCharacterQuestions.forEach((q) => {
      if (data[q.id]) {
        let value = data[q.id];
        if (value.length > 1000) {
          value = value.substring(0, 997) + "...";
        }
        embed.fields.push({
          name: q.label.substring(0, 256),
          value: value,
          inline: false,
        });
      }
    });

    try {
      const payload = {
        content: "**New Dual Character Request Received**",
        embeds: [embed],
      };

      console.log("Sending to Discord:", payload);

      const response = await fetch(DUAL_CHARACTER_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("Response status:", response.status);

      if (response.ok || response.status === 204) {
        document
          .querySelectorAll(".page")
          .forEach((p) => p.classList.remove("active"));
        document.getElementById("successPage").classList.add("active");
        e.target.reset();
      } else {
        const errorText = await response.text();
        console.error("Discord API Error:", response.status, errorText);
        alert(
          `Failed to submit request. Error ${response.status}. Check console for details.`
        );
      }
    } catch (error) {
      console.error("Error:", error);
      alert(
        `An error occurred: ${error.message}. Check the browser console for details.`
      );
    }
  });

document
  .getElementById("applicationForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const data = {};

    for (let [key, value] of formData.entries()) {
      data[key] = value;
    }

    // Build Discord embed
    const embed = {
      title: `New ${selectedDepartment} Application`,
      color: 0x6b46c1,
      fields: [],
      timestamp: new Date().toISOString(),
    };

    // Add all form data to embed
    embed.fields.push({
      name: "📋 BASIC INFORMATION",
      value: "━━━━━━━━━━━━━━━━━━━━",
      inline: false,
    });

    commonQuestions.forEach((q) => {
      if (data[q.id]) {
        embed.fields.push({
          name: q.label,
          value: data[q.id],
          inline: false,
        });
      }
    });

    embed.fields.push({
      name: `\n${
        selectedDepartment === "PD"
          ? "🚓"
          : selectedDepartment === "EMS"
          ? "🚑"
          : "⚖️"
      } ${selectedDepartment} SPECIFIC QUESTIONS`,
      value: "━━━━━━━━━━━━━━━━━━━━",
      inline: false,
    });

    let deptQuestions =
      selectedDepartment === "PD"
        ? pdQuestions
        : selectedDepartment === "EMS"
        ? emsQuestions
        : dojQuestions;

    deptQuestions.forEach((q) => {
      if (data[q.id]) {
        embed.fields.push({
          name: q.label,
          value: data[q.id],
          inline: false,
        });
      }
    });

    embed.fields.push({
      name: "\n🛑 FINAL OATH",
      value: "━━━━━━━━━━━━━━━━━━━━",
      inline: false,
    });

    finalOath.forEach((q) => {
      if (data[q.id]) {
        embed.fields.push({
          name: q.label,
          value: data[q.id],
          inline: false,
        });
      }
    });

    // Truncate field values to Discord limits
    embed.fields = embed.fields.map((field) => ({
      name: field.name.substring(0, 256),
      value:
        field.value.length > 1024
          ? field.value.substring(0, 1021) + "..."
          : field.value,
      inline: field.inline,
    }));

    try {
      const payload = {
        content: `**New ${selectedDepartment} Application Received**`,
        embeds: [embed],
      };

      console.log("Sending to Discord:", payload);

      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("Response status:", response.status);

      if (response.ok || response.status === 204) {
        document
          .querySelectorAll(".page")
          .forEach((p) => p.classList.remove("active"));
        document.getElementById("successPage").classList.add("active");
        e.target.reset();
      } else {
        const errorText = await response.text();
        console.error("Discord API Error:", response.status, errorText);
        alert(
          `Failed to submit application. Error ${response.status}. Check console for details.`
        );
      }
    } catch (error) {
      console.error("Error:", error);
      alert(
        `An error occurred: ${error.message}. Check the browser console for details.`
      );
    }
  });
