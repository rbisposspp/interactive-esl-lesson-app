import { activateTabByPanelId } from "./tabs.js";

const APP_MANIFEST_PATH = "./content/manifests/app-manifest.json";
const TAB_ID_TO_PANEL_ID = {
  start: "panel-start",
  "in-my-country": "panel-country",
  "these-days": "panel-these-days",
  "your-habits": "panel-habits",
  "sports-survey": "panel-sports",
  "pronunciation-lab": "panel-pronunciation",
  "wrap-up": "panel-wrap-up"
};

const state = {
  manifest: null,
  teacherNotes: null,
  lessonsByTabId: {},
  lessonOrder: []
};

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function createElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

async function loadJson(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }

  return response.json();
}

function toContentPath(relativePath) {
  return `./content/${relativePath.replace(/^\.\.\//, "")}`;
}

function renderHeader(manifest) {
  qs(".lesson-header h1").textContent = manifest.title;
  qs(".lesson-subtitle").textContent =
    `Learner profile: ${manifest.learner_profile.audience}, CEFR ${manifest.learner_profile.cefr.replace("-", "–")}`;
}

function getCurrentTabId() {
  const activeTab = qs('[role="tab"][aria-selected="true"]');
  const currentPanelId = activeTab?.getAttribute("aria-controls");
  return Object.keys(TAB_ID_TO_PANEL_ID).find((tabId) => TAB_ID_TO_PANEL_ID[tabId] === currentPanelId);
}

function renderStatusBadge(activity) {
  const feedbackMode = activity.feedback_mode || "teacher_led";
  const badge = createElement("span", "activity-badge");
  const isAutoCheck = ["submit_check", "instant_check"].includes(feedbackMode);

  badge.textContent = isAutoCheck ? "Interactive now" : "Teacher-led / self-check";
  badge.dataset.state = isAutoCheck ? "ready" : "guided";
  return badge;
}

function renderHint(activity) {
  if (!activity.hint) {
    return null;
  }

  const details = createElement("details", "lesson-hint");
  const summary = createElement("summary", "", "Show hint");
  const body = createElement("p", "", activity.hint.text);
  details.append(summary, body);
  return details;
}

function normalizeText(value) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function renderPictureDescription(activity) {
  const section = createElement("section", "activity-body activity-body--speaking");
  const media = createElement("div", "activity-media activity-media--image");
  const image = createElement("img");
  image.src = activity.media.src;
  image.alt = activity.media.alt;
  image.loading = "lazy";
  image.onerror = () => {
    media.dataset.missing = "true";
    image.hidden = true;
    media.append(createElement("p", "media-placeholder", "Image placeholder pending."));
  };
  media.append(image);

  const promptsBlock = createElement("div", "prompt-stack");
  const promptTitle = createElement("h4", "activity-subtitle", "Speak in steps");
  const promptList = createElement("ol", "prompt-list");

  activity.prompts.forEach((prompt) => {
    const item = createElement("li", "prompt-item");
    item.innerHTML = `<strong>${prompt.stem}</strong><span>Aim for ${prompt.min_words}+ words</span>`;
    promptList.append(item);
  });

  promptsBlock.append(promptTitle, promptList);

  const scaffold = createElement("div", "scaffold-box");
  scaffold.innerHTML = `
    <h4 class="activity-subtitle">Use this flow</h4>
    <p>Model one answer. Guide the next one. Then let the learner answer more freely.</p>
  `;

  section.append(media, promptsBlock, scaffold);
  if (activity.expansion_prompts?.length) {
    const expansion = createElement("div", "scaffold-box");
    expansion.innerHTML = `
      <h4 class="activity-subtitle">Keep it going</h4>
      <ul class="prompt-list">${activity.expansion_prompts.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;
    section.append(expansion);
  }
  return section;
}

function audioMimeType(src) {
  if (src.endsWith(".wav")) {
    return "audio/wav";
  }
  if (src.endsWith(".mp3")) {
    return "audio/mpeg";
  }
  if (src.endsWith(".ogg")) {
    return "audio/ogg";
  }
  return "";
}

function renderAudioModel(model) {
  const article = createElement("article", "audio-model");
  const badgeText = model.chunks?.length ? "Chunked practice" : "Ready to listen";
  article.innerHTML = `
    <div class="audio-model__header">
      <h3>${model.title}</h3>
      <span class="activity-badge" data-state="guided">${badgeText}</span>
    </div>
  `;

  if (model.learner_copy?.length) {
    const learnerList = createElement("ul", "audio-model__steps");
    model.learner_copy.forEach((line) => {
      learnerList.append(createElement("li", "", line));
    });
    article.append(learnerList);
  }

  if (model.chunks?.length) {
    const chunkList = createElement("ol", "audio-chunk-list");
    model.chunks.forEach((chunk) => {
      const item = createElement("li", "audio-chunk-item");
      item.innerHTML = `
        <p class="audio-chunk-text">${chunk.text}</p>
        <audio controls preload="none">
          <source src="${chunk.media.src}" type="${audioMimeType(chunk.media.src)}" />
        </audio>
      `;
      chunkList.append(item);
    });
    article.append(chunkList);
    return article;
  }

  if (model.media?.src) {
    const audio = createElement("audio");
    audio.controls = true;
    audio.preload = "none";
    const source = createElement("source");
    source.src = model.media.src;
    source.type = audioMimeType(model.media.src);
    audio.append(source);
    article.append(audio);
  }

  const transcriptLines = model.transcript_lines || (model.transcript ? [model.transcript] : []);
  if (transcriptLines.length) {
    const details = createElement("details", "audio-model__transcript");
    const summary = createElement("summary", "", "Show transcript");
    const list = createElement("ol", "audio-transcript-list");
    transcriptLines.forEach((line) => {
      list.append(createElement("li", "", line));
    });
    details.append(summary, list);
    article.append(details);
  }

  return article;
}

function renderQuiz(activity) {
  const form = createElement("form", "activity-body activity-form");
  form.noValidate = true;

  activity.items.forEach((item, index) => {
    const fieldset = createElement("fieldset", "quiz-item");
    const legend = createElement("legend", "activity-subtitle", `${index + 1}. ${item.prompt}`);
    const choices = createElement("div", "choice-list");

    item.choices.forEach((choice, choiceIndex) => {
      const label = createElement("label", "choice-option");
      const input = createElement("input");
      input.type = "radio";
      input.name = item.id;
      input.value = choice;
      input.dataset.correctAnswer = item.correct_answer;
      input.id = `${item.id}-${choiceIndex}`;
      label.append(input, createElement("span", "", choice));
      choices.append(label);
    });

    fieldset.append(legend, choices);
    form.append(fieldset);
  });

  form.append(createActionRow(activity, "Check"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = createElement("div", "check-result");
    let correct = 0;

    activity.items.forEach((item) => {
      const selected = form.querySelector(`input[name="${item.id}"]:checked`);
      if (selected && normalizeText(selected.value) === normalizeText(item.correct_answer)) {
        correct += 1;
      }
    });

    if (correct === activity.items.length) {
      result.textContent = "Nice. Now say the correct answers aloud.";
      result.dataset.state = "correct";
    } else if (correct > 0) {
      result.textContent = `Good start: ${correct}/${activity.items.length}. Check the pattern and try again aloud.`;
      result.dataset.state = "review";
    } else {
      result.textContent = "Try again. Look for the pattern, then say the answer aloud.";
      result.dataset.state = "review";
    }
    replaceResultNode(form, result);
  });

  return form;
}

function renderRanking(activity) {
  const wrapper = createElement("section", "activity-body");
  const intro = createElement(
    "p",
    "activity-copy",
    activity.learner_task || "Use this order as a discussion prompt. Explain and personalize each choice."
  );
  const list = createElement("ol", "ranking-list");

  activity.items.forEach((item) => {
    const listItem = createElement("li", "ranking-item");
    listItem.textContent = item.text;
    list.append(listItem);
  });

  const rationale = createElement("details", "lesson-hint");
  rationale.innerHTML = `
    <summary>See one possible order</summary>
    <p>${activity.suggested_order_rationale}</p>
  `;

  wrapper.append(intro, list, rationale);
  if (activity.expansion_prompts?.length) {
    const extension = createElement("div", "scaffold-box");
    extension.innerHTML = `
      <h4 class="activity-subtitle">Say more</h4>
      <ul class="prompt-list">${activity.expansion_prompts.map((item) => `<li>${item}</li>`).join("")}</ul>
    `;
    wrapper.append(extension);
  }
  return wrapper;
}

function renderScramble(activity) {
  const form = createElement("form", "activity-body activity-form");
  form.noValidate = true;

  activity.items.forEach((item, index) => {
    const block = createElement("div", "scramble-item");
    const prompt = createElement("h4", "activity-subtitle", `Question ${index + 1}`);
    const tokens = createElement("div", "token-list");
    item.tokens.forEach((token) => {
      tokens.append(createElement("span", "token-chip", token));
    });

    const input = createElement("input", "response-input");
    input.type = "text";
    input.name = item.id;
    input.placeholder = "Type the full question in order";
    input.autocomplete = "off";

    block.append(prompt, tokens, input);
    form.append(block);
  });

  form.append(createActionRow(activity, "Check"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let correct = 0;

    activity.items.forEach((item) => {
      const value = form.elements[item.id].value || "";
      const answer = item.correct_order.join(" ");
      if (normalizeText(value) === normalizeText(answer)) {
        correct += 1;
      }
    });

    const result = createElement("div", "check-result");
    if (correct === activity.items.length) {
      result.textContent = "Good. Now ask and answer the questions naturally.";
      result.dataset.state = "correct";
    } else {
      result.textContent = `Almost there: ${correct}/${activity.items.length}. Fix the order, then ask it aloud.`;
      result.dataset.state = "review";
    }
    replaceResultNode(form, result);
  });

  return form;
}

function renderErrorCorrection(activity) {
  const form = createElement("form", "activity-body activity-form");
  form.noValidate = true;

  activity.items.forEach((item) => {
    const block = createElement("div", "error-item");
    block.innerHTML = `
      <p class="error-sentence">${item.sentence}</p>
      <p class="error-meta">Focus: ${item.error_type}</p>
    `;
    const input = createElement("input", "response-input");
    input.type = "text";
    input.name = item.id;
    input.placeholder = item.correct_form === "" ? "Type delete or rewrite the phrase" : "Type the correction";
    input.autocomplete = "off";
    block.append(input);
    form.append(block);
  });

  form.append(createActionRow(activity, "Check"));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let correct = 0;

    activity.items.forEach((item) => {
      const value = normalizeText(form.elements[item.id].value || "");
      const expected = normalizeText(item.correct_form);
      const deleteAccepted = expected === "" && ["delete", "remove", "nothing"].includes(value);

      if (value === expected || deleteAccepted) {
        correct += 1;
      }
    });

    const result = createElement("div", "check-result");
    if (correct === activity.items.length) {
      result.textContent = "Yes. Say the corrected forms smoothly now.";
      result.dataset.state = "correct";
    } else {
      result.textContent = `Close: ${correct}/${activity.items.length}. Check the form and say it again.`;
      result.dataset.state = "review";
    }
    replaceResultNode(form, result);
  });

  return form;
}

function createActionRow(activity, submitLabel) {
  const actionRow = createElement("div", "activity-actions");
  const submit = createElement("button", "button button--primary", submitLabel);
  submit.type = "submit";
  const reset = createElement("button", "button button--secondary", "Reset");
  reset.type = "reset";
  actionRow.append(submit, reset);

  const hint = renderHint(activity);
  if (hint) {
    actionRow.append(hint);
  }

  return actionRow;
}

function replaceResultNode(form, nextResult) {
  const existing = form.querySelector(".check-result");
  if (existing) {
    existing.replaceWith(nextResult);
  } else {
    form.append(nextResult);
  }
}

function renderTeacherFollowups(activity) {
  if (!activity.teacher_followups?.length && !activity.teacher_notes) {
    return null;
  }

  const aside = createElement("aside", "activity-side-notes");
  if (activity.teacher_notes) {
    aside.append(createElement("p", "teacher-note-inline", activity.teacher_notes));
  }
  if (activity.teacher_followups?.length) {
    const list = createElement("ul", "teacher-followup-list");
    activity.teacher_followups.forEach((item) => {
      list.append(createElement("li", "", item));
    });
    aside.append(list);
  }
  return aside;
}

function renderActivity(activity) {
  const article = createElement("article", "activity-card");
  article.dataset.activityType = activity.activity_type;
  article.innerHTML = `
    <div class="activity-head">
      <div>
        <p class="activity-kicker">${activity.activity_type.replaceAll("_", " ")}</p>
        <h3>${activity.title || activity.id.replaceAll("_", " ")}</h3>
      </div>
    </div>
  `;

  article.querySelector(".activity-head").append(renderStatusBadge(activity));
  if (activity.activity_purpose || activity.learner_task) {
    const intro = createElement("div", "activity-intro");
    if (activity.activity_purpose) {
      const purpose = createElement("p", "activity-purpose");
      purpose.innerHTML = `<strong>Purpose:</strong> ${activity.activity_purpose}`;
      intro.append(purpose);
    }
    if (activity.learner_task) {
      const instructions = createElement("p", "activity-instructions");
      instructions.innerHTML = `<strong>Your task:</strong> ${activity.learner_task}`;
      intro.append(instructions);
    }
    article.append(intro);
  }

  const renderers = {
    picture_description: renderPictureDescription,
    quiz: renderQuiz,
    ranking: renderRanking,
    scramble: renderScramble,
    error_correction: renderErrorCorrection
  };

  const renderer = renderers[activity.activity_type];
  if (renderer) {
    article.append(renderer(activity));
  } else {
    article.append(createElement("p", "activity-copy", "Renderer placeholder. This section is ready for teacher-led use."));
  }

  const notes = renderTeacherFollowups(activity);
  if (notes) {
    article.append(notes);
  }

  if (activity.model_language?.length || activity.correction_focus?.length) {
    const support = createElement("details", "activity-support");
    support.innerHTML = `
      <summary>Teacher support for this activity</summary>
      ${
        activity.model_language?.length
          ? `<div class="support-block"><h4 class="activity-subtitle">Model language</h4><ul class="prompt-list">${activity.model_language.map((item) => `<li>${item}</li>`).join("")}</ul></div>`
          : ""
      }
      ${
        activity.correction_focus?.length
          ? `<div class="support-block"><h4 class="activity-subtitle">Correction focus</h4><ul class="prompt-list">${activity.correction_focus.map((item) => `<li>${item}</li>`).join("")}</ul></div>`
          : ""
      }
    `;
    article.append(support);
  }

  return article;
}

function renderLessonPanel(panel, lesson) {
  panel.innerHTML = "";

  const shell = createElement("div", "panel-shell");
  const intro = createElement("section", "lesson-intro");
  intro.innerHTML = `
    <div class="lesson-intro__copy">
      <div class="lesson-stage-line">
        <p class="eyebrow">Lesson section</p>
        <span class="lesson-stage-badge">${lesson.lesson_stage || "Lesson"}</span>
      </div>
      <h2>${lesson.title}</h2>
      <p>${lesson.tab_purpose}</p>
      ${lesson.stage_note ? `<p class="lesson-stage-note">${lesson.stage_note}</p>` : ""}
    </div>
  `;

  const progress = createElement("div", "lesson-progress");
  const interactiveCount = lesson.activities.filter((activity) =>
    ["submit_check", "instant_check"].includes(activity.feedback_mode)
  ).length;
  const currentIndex = state.lessonOrder.indexOf(lesson.tab_id);
  progress.innerHTML = `
    <strong>Step ${currentIndex + 1} of ${state.lessonOrder.length}</strong>
    <span>${lesson.activities.length} activities</span>
    <span>${interactiveCount} auto-checkable now</span>
  `;

  intro.append(progress);
  shell.append(intro);

  if (lesson.audio_models?.length) {
    const audioSection = createElement("section", "lesson-audio");
    const title = createElement("h3", "section-title", "Audio model");
    audioSection.append(title);
    lesson.audio_models.forEach((model) => audioSection.append(renderAudioModel(model)));
    shell.append(audioSection);
  }

  const activitySection = createElement("section", "lesson-activities");
  const sectionTitle = createElement("h3", "section-title", "Activities");
  activitySection.append(sectionTitle);
  lesson.activities.forEach((activity) => activitySection.append(renderActivity(activity)));
  shell.append(activitySection);

  panel.append(shell);
}

function renderTeacherSupport(notes, lesson) {
  qs("#teacher-support-title").textContent = `${lesson.title} Teacher Support`;
  qs(".teacher-support__content").innerHTML = "";
  const currentIndex = state.lessonOrder.indexOf(lesson.tab_id);

  const topNote = createElement(
    "p",
    "teacher-support__lead",
    "Use the panel for quick prompts, then move back to student talk."
  );

  const snapshot = createElement("section", "teacher-panel-section teacher-panel-section--snapshot");
  snapshot.innerHTML = `
    <h2>Right now</h2>
    <p><strong>Stage:</strong> ${lesson.lesson_stage || "Lesson work"}</p>
    <p><strong>Progress:</strong> ${currentIndex + 1}/${state.lessonOrder.length}</p>
    <p><strong>Aim:</strong> ${lesson.stage_note || lesson.tab_purpose}</p>
  `;

  const sectionOne = createElement("section", "teacher-panel-section");
  sectionOne.innerHTML = `
    <h2>Target Language</h2>
    <ul>${notes.target_language.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionTwo = createElement("section", "teacher-panel-section");
  sectionTwo.innerHTML = `
    <h2>Fast Follow-Ups</h2>
    <ul>${notes.fast_followups.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionThree = createElement("section", "teacher-panel-section");
  const followups = lesson.activities.flatMap((activity) => activity.teacher_followups || []).slice(0, 5);
  const models = lesson.activities.flatMap((activity) => activity.model_language || []).slice(0, 5);
  sectionThree.innerHTML = `
    <h2>Model Language</h2>
    <ul>${models.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionFour = createElement("section", "teacher-panel-section");
  sectionFour.innerHTML = `
    <h2>Best Prompts for This Section</h2>
    <ul>${followups.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionFive = createElement("section", "teacher-panel-section");
  const correctionItems = [
    ...new Set([
      ...notes.correction_focus,
      ...lesson.activities.flatMap((activity) => activity.correction_focus || [])
    ])
  ].slice(0, 6);
  sectionFive.innerHTML = `
    <h2>Correction Focus</h2>
    <ul>${correctionItems.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionSix = createElement("section", "teacher-panel-section");
  const audioNotes = lesson.audio_models?.map((item) => item.teacher_notes).filter(Boolean) || [];
  sectionSix.innerHTML = `
    <h2>Audio Focus</h2>
    <ul>${audioNotes.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  const sectionSeven = createElement("section", "teacher-panel-section");
  sectionSeven.innerHTML = `
    <h2>Validation</h2>
    <p>${notes.validation_policy.notes}</p>
    <p><strong>Auto-check now:</strong> ${notes.validation_policy.auto_check.join(", ")}</p>
    <p><strong>Teacher-led:</strong> ${notes.validation_policy.self_check_or_teacher_led.join(", ")}</p>
  `;

  const sectionEight = createElement("section", "teacher-panel-section");
  sectionEight.innerHTML = `
    <h2>Teaching Moves</h2>
    <ul>${notes.teaching_moves.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

  qs(".teacher-support__content").append(
    topNote,
    snapshot,
    sectionOne,
    sectionTwo,
    sectionThree,
    sectionFour,
    sectionFive,
    sectionSix,
    sectionSeven,
    sectionEight
  );
}

function updateLessonControls() {
  const prevButton = qs("[data-action='prev-tab']");
  const nextButton = qs("[data-action='next-tab']");
  const activeTab = qs('[role="tab"][aria-selected="true"]');
  const currentPanelId = activeTab.getAttribute("aria-controls");
  const currentTabId = Object.keys(TAB_ID_TO_PANEL_ID).find(
    (tabId) => TAB_ID_TO_PANEL_ID[tabId] === currentPanelId
  );
  const currentIndex = state.lessonOrder.indexOf(currentTabId);

  prevButton.disabled = currentIndex <= 0;
  nextButton.disabled = currentIndex === -1 || currentIndex >= state.lessonOrder.length - 1;
  const indicator = qs("[data-role='current-section']");
  if (indicator && currentTabId) {
    const lesson = state.lessonsByTabId[currentTabId];
    indicator.textContent = `Current section: ${lesson.title}`;
  }
}

function syncTeacherPanelToActiveTab() {
  const activeTab = qs('[role="tab"][aria-selected="true"]');
  const currentPanelId = activeTab.getAttribute("aria-controls");
  const tabId = Object.keys(TAB_ID_TO_PANEL_ID).find((key) => TAB_ID_TO_PANEL_ID[key] === currentPanelId);
  const lesson = state.lessonsByTabId[tabId];

  if (lesson && state.teacherNotes) {
    renderTeacherSupport(state.teacherNotes, lesson);
  }
  updateLessonControls();
}

function bindTeacherControls() {
  qs("[data-action='reset-lesson']").disabled = false;
  qs("[data-action='toggle-support']").disabled = false;
  qs("[data-action='prev-tab']").disabled = false;
  qs("[data-action='next-tab']").disabled = false;

  qs("[data-action='reset-lesson']").addEventListener("click", () => {
    document.querySelectorAll("form").forEach((form) => form.reset());
    document.querySelectorAll(".check-result").forEach((node) => node.remove());
  });

  qs("[data-action='toggle-support']").addEventListener("click", () => {
    const panel = qs(".teacher-support__panel");
    panel.open = !panel.open;
  });

  qs("[data-action='prev-tab']").addEventListener("click", () => {
    const activeTab = qs('[role="tab"][aria-selected="true"]');
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex > 0) {
      activateTabByPanelId(tabs[currentIndex - 1].getAttribute("aria-controls"));
    }
  });

  qs("[data-action='next-tab']").addEventListener("click", () => {
    const activeTab = qs('[role="tab"][aria-selected="true"]');
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const currentIndex = tabs.indexOf(activeTab);
    if (currentIndex < tabs.length - 1) {
      activateTabByPanelId(tabs[currentIndex + 1].getAttribute("aria-controls"));
    }
  });

  document.addEventListener("lesson:tabchange", syncTeacherPanelToActiveTab);
}

function renderLoadError(error) {
  document.documentElement.dataset.contentState = "load-error";
  const panel = qs("#panel-start");
  panel.innerHTML = `
    <div class="panel-shell">
      <h2>Content could not load</h2>
      <p>Run the app from a local web server so the JSON lesson files can be loaded.</p>
      <p>${error.message}</p>
    </div>
  `;
}

export async function initContentLoader() {
  try {
    const manifest = await loadJson(APP_MANIFEST_PATH);
    const teacherNotes = await loadJson(
      toContentPath(manifest.teacher_support.notes_src)
    );
    const lessonEntries = await Promise.all(
      manifest.tabs.map(async (tab) => {
        const lesson = await loadJson(toContentPath(tab.content_src));
        return [tab.id, lesson];
      })
    );

    state.manifest = manifest;
    state.teacherNotes = teacherNotes;
    state.lessonsByTabId = Object.fromEntries(lessonEntries);
    state.lessonOrder = manifest.tabs.map((tab) => tab.id);

    renderHeader(manifest);
    manifest.tabs.forEach((tab) => {
      const panelId = TAB_ID_TO_PANEL_ID[tab.id];
      const panel = qs(`#${panelId}`);
      if (panel) {
        renderLessonPanel(panel, state.lessonsByTabId[tab.id]);
      }
    });

    bindTeacherControls();
    syncTeacherPanelToActiveTab();
    document.documentElement.dataset.contentState = "ready";
  } catch (error) {
    renderLoadError(error);
    console.error(error);
  }
}
