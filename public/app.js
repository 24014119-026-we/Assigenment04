const tableSelect = document.querySelector("#table-select");
const collectionTitle = document.querySelector("#collection-title");
const recordsBody = document.querySelector("#records-body");
const recordCount = document.querySelector("#record-count");
const emptyState = document.querySelector("#empty-state");
const statusMessage = document.querySelector("#status-message");
const form = document.querySelector("#record-form");
const nameInput = document.querySelector("#record-name");
const formHeading = document.querySelector("#form-heading");
const submitButton = document.querySelector("#submit-button");
const cancelEditButton = document.querySelector("#cancel-edit");
const refreshButton = document.querySelector("#refresh-button");

let records = [];
let editingId = null;

function currentEndpoint() {
  return `/api/${tableSelect.value}`;
}

function displayDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function setStatus(message = "") {
  statusMessage.textContent = message;
}

function makeActionButton(label, className, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `text-button ${className}`.trim();
  button.textContent = label;
  button.addEventListener("click", handler);
  return button;
}

function renderRecords() {
  recordsBody.replaceChildren();
  recordCount.textContent = `${records.length} ${records.length === 1 ? "record" : "records"}`;
  emptyState.hidden = records.length > 0;

  for (const record of records) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.className = "record-name";
    nameCell.textContent = record.name;

    const dateCell = document.createElement("td");
    dateCell.className = "record-date";
    dateCell.textContent = displayDate(record.createdAt);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";
    actions.append(
      makeActionButton("Edit", "", () => beginEdit(record)),
      makeActionButton("Delete", "delete", () => deleteRecord(record)),
    );
    actionsCell.append(actions);
    row.append(nameCell, dateCell, actionsCell);
    recordsBody.append(row);
  }
}

async function loadRecords() {
  setStatus("");
  recordCount.textContent = "Loading records…";
  refreshButton.disabled = true;

  try {
    const response = await fetch(currentEndpoint());
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Could not load records.");
    }
    records = result;
    renderRecords();
  } catch (error) {
    records = [];
    renderRecords();
    setStatus(error.message);
  } finally {
    refreshButton.disabled = false;
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  formHeading.textContent = "New record";
  submitButton.innerHTML = 'Create record <span aria-hidden="true">→</span>';
  cancelEditButton.hidden = true;
}

function beginEdit(record) {
  editingId = record.id;
  nameInput.value = record.name;
  formHeading.textContent = "Edit record";
  submitButton.innerHTML = 'Save changes <span aria-hidden="true">→</span>';
  cancelEditButton.hidden = false;
  nameInput.focus();
}

async function deleteRecord(record) {
  if (!window.confirm(`Delete "${record.name}"? This cannot be undone.`)) {
    return;
  }

  setStatus("");
  try {
    const response = await fetch(`${currentEndpoint()}/${record.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Could not delete the record.");
    }
    if (editingId === record.id) {
      resetForm();
    }
    await loadRecords();
  } catch (error) {
    setStatus(error.message);
  }
}

tableSelect.addEventListener("change", () => {
  collectionTitle.textContent = tableSelect.options[tableSelect.selectedIndex].text;
  resetForm();
  loadRecords();
});

refreshButton.addEventListener("click", loadRecords);
cancelEditButton.addEventListener("click", resetForm);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    return;
  }

  const isEditing = editingId !== null;
  const url = isEditing ? `${currentEndpoint()}/${editingId}` : currentEndpoint();
  const method = isEditing ? "PUT" : "POST";
  submitButton.disabled = true;
  setStatus("");

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "Could not save the record.");
    }
    resetForm();
    await loadRecords();
  } catch (error) {
    setStatus(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

collectionTitle.textContent = tableSelect.options[tableSelect.selectedIndex].text;
loadRecords();
