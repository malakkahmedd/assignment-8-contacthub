// ContactHub
var contacts = JSON.parse(localStorage.getItem("contacthub_contacts")) || [];

var gradients = [
  "linear-gradient(135deg, #60a5fa, #2563eb)",
  "linear-gradient(135deg, #f472b6, #db2777)",
  "linear-gradient(135deg, #34d399, #059669)",
  "linear-gradient(135deg, #fbbf24, #f97316)",
  "linear-gradient(135deg, #a78bfa, #7c3aed)",
  "linear-gradient(135deg, #22d3ee, #0891b2)",
];

var grid = document.getElementById("contactsGrid");
var emptyState = document.getElementById("emptyState");
var searchInput = document.getElementById("searchInput");
var modal = document.getElementById("modal");
var form = document.getElementById("contactForm");

var idInput = document.getElementById("contactId");
var nameInput = document.getElementById("name");
var phoneInput = document.getElementById("phone");
var emailInput = document.getElementById("email");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favInput = document.getElementById("favorite");
var emergencyInput = document.getElementById("emergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");

var currentPhoto = "";

function saveToStorage() {
  localStorage.setItem("contacthub_contacts", JSON.stringify(contacts));
}

function safe(text) {
  var div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML.replace(/"/g, "&quot;");
}

function getInitials(name) {
  var words = name.trim().split(" ");
  var result = words[0][0];
  if (words.length > 1) {
    result += words[1][0];
  }
  return result.toUpperCase();
}

function avatarHtml(c, className) {
  var bg = gradients[c.name.length % gradients.length];
  var inner = "";
  if (c.photo) {
    inner = '<img src="' + c.photo + '" alt="">';
  } else {
    inner = safe(getInitials(c.name));
  }
  return '<div class="' + className + '" style="background:' + bg + '">' + inner + "</div>";
}

// ---------- show everything ----------

function displayContacts() {
  var search = searchInput.value.trim().toLowerCase();
  var list = [];

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];
    if (search !== "") {
      var found =
        c.name.toLowerCase().indexOf(search) !== -1 ||
        c.phone.indexOf(search) !== -1 ||
        c.email.toLowerCase().indexOf(search) !== -1;
      if (!found) {
        continue;
      }
    }
    list.push(c);
  }

  var html = "";
  for (var j = 0; j < list.length; j++) {
    var c = list[j];

    html += '<div class="card">';
    html += '  <div class="card-top">';
    html += avatarHtml(c, "avatar");
    html += '    <div class="card-name">';
    html += "      <h3>" + safe(c.name) + "</h3>";
    if (c.group) {
      html += '      <span class="group-tag">' + safe(c.group) + "</span>";
    }
    html += "    </div>";
    html += '    <div class="toggle-btns">';
    html += '      <button class="toggle-btn fav ' + (c.favorite ? "active" : "") + '" data-action="fav" data-id="' + c.id + '" title="Favorite"><i class="fa-solid fa-star"></i></button>';
    html += '      <button class="toggle-btn emg ' + (c.emergency ? "active" : "") + '" data-action="emergency" data-id="' + c.id + '" title="Emergency"><i class="fa-solid fa-heart-pulse"></i></button>';
    html += "    </div>";
    html += "  </div>";

    html += '  <div class="card-details">';
    html += '    <p><i class="fa-solid fa-phone"></i>' + safe(c.phone) + "</p>";
    if (c.email) {
      html += '    <p><i class="fa-solid fa-envelope"></i>' + safe(c.email) + "</p>";
    }
    if (c.address) {
      html += '    <p><i class="fa-solid fa-location-dot"></i>' + safe(c.address) + "</p>";
    }
    html += "  </div>";

    html += '  <div class="card-actions">';
    html += '    <div class="action-group">';
    html += '      <a class="act call" href="tel:' + safe(c.phone) + '" title="Call"><i class="fa-solid fa-phone"></i></a>';
    if (c.email) {
      html += '      <a class="act mail" href="mailto:' + safe(c.email) + '" title="Email"><i class="fa-solid fa-envelope"></i></a>';
    } else {
      html += '      <a class="act mail disabled"><i class="fa-solid fa-envelope"></i></a>';
    }
    html += "    </div>";
    html += '    <div class="action-group">';
    html += '      <button class="act edit" data-action="edit" data-id="' + c.id + '" title="Edit"><i class="fa-solid fa-pen"></i></button>';
    html += '      <button class="act del" data-action="delete" data-id="' + c.id + '" title="Delete"><i class="fa-solid fa-trash"></i></button>';
    html += "    </div>";
    html += "  </div>";
    html += "</div>";
  }
  grid.innerHTML = html;

  // empty state
  if (list.length === 0) {
    emptyState.style.display = "block";
    if (search !== "") {
      emptyState.querySelector("p").textContent = "Try a different name, phone or email";
    } else {
      emptyState.querySelector("p").textContent = 'Click "Add Contact" to get started';
    }
  } else {
    emptyState.style.display = "none";
  }

  displaySidebar();
  updateStats();
}

function miniItem(c) {
  var html = '<div class="mini">';
  html += avatarHtml(c, "mini-avatar");
  html += '<div class="mini-info"><h4>' + safe(c.name) + "</h4><p>" + safe(c.phone) + "</p></div>";
  html += '<a class="mini-call" href="tel:' + safe(c.phone) + '"><i class="fa-solid fa-phone"></i></a>';
  html += "</div>";
  return html;
}

function displaySidebar() {
  var favHtml = "";
  var emgHtml = "";

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) {
      favHtml += miniItem(contacts[i]);
    }
    if (contacts[i].emergency) {
      emgHtml += miniItem(contacts[i]);
    }
  }

  if (favHtml === "") {
    favHtml = '<div class="side-empty">No favorites yet</div>';
  }
  if (emgHtml === "") {
    emgHtml = '<div class="side-empty">No emergency contacts</div>';
  }

  document.getElementById("favList").innerHTML = favHtml;
  document.getElementById("emergencyList").innerHTML = emgHtml;
}

function updateStats() {
  var fav = 0;
  var emg = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) fav++;
    if (contacts[i].emergency) emg++;
  }
  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("subCount").textContent = contacts.length;
  document.getElementById("favCount").textContent = fav;
  document.getElementById("emergencyCount").textContent = emg;
}

// ---------- modal ----------

function setPreview(photo) {
  if (photo) {
    photoPreview.innerHTML = '<img src="' + photo + '" alt="">';
  } else {
    photoPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
  }
}

function openModal(contact) {
  form.reset();
  clearErrors();
  currentPhoto = "";

  if (contact) {
    document.getElementById("modalTitle").textContent = "Edit Contact";
    idInput.value = contact.id;
    nameInput.value = contact.name;
    phoneInput.value = contact.phone;
    emailInput.value = contact.email;
    addressInput.value = contact.address;
    groupInput.value = contact.group;
    notesInput.value = contact.notes;
    favInput.checked = contact.favorite;
    emergencyInput.checked = contact.emergency;
    currentPhoto = contact.photo || "";
  } else {
    document.getElementById("modalTitle").textContent = "Add New Contact";
    idInput.value = "";
  }

  setPreview(currentPhoto);
  modal.classList.add("show");
  nameInput.focus();
}

function closeModal() {
  modal.classList.remove("show");
}


photoInput.addEventListener("change", function () {
  var file = photoInput.files[0];
  if (!file) {
    return;
  }

  var reader = new FileReader();
  reader.onload = function (e) {
    var img = new Image();
    img.onload = function () {
      var size = 160;
      var canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext("2d");

      // crop the center square
      var min = Math.min(img.width, img.height);
      var sx = (img.width - min) / 2;
      var sy = (img.height - min) / 2;
      ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);

      currentPhoto = canvas.toDataURL("image/jpeg", 0.8);
      setPreview(currentPhoto);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});

document.getElementById("photoBtn").addEventListener("click", function () {
  photoInput.click();
});

// ---------- validation ----------

function clearErrors() {
  var ids = ["name", "phone", "email"];
  for (var i = 0; i < ids.length; i++) {
    document.getElementById(ids[i] + "Err").textContent = "";
    document.getElementById(ids[i]).classList.remove("invalid");
  }
}

function showError(field, message) {
  document.getElementById(field + "Err").textContent = message;
  document.getElementById(field).classList.add("invalid");
}

function validateForm() {
  clearErrors();
  var valid = true;

  var name = nameInput.value.trim();
  var phone = phoneInput.value.trim().replace(/[\s-]/g, "");
  var email = emailInput.value.trim();
  var editId = idInput.value;

  if (name === "") {
    showError("name", "Full name is required.");
    valid = false;
  } else if (name.length < 3) {
    showError("name", "Name must be at least 3 characters.");
    valid = false;
  } else if (/[0-9]/.test(name)) {
    showError("name", "Name can't contain numbers.");
    valid = false;
  }

  var phoneRegex = /^(\+2)?01[0125][0-9]{8}$/;
  if (phone === "") {
    showError("phone", "Phone number is required.");
    valid = false;
  } else if (!phoneRegex.test(phone)) {
    showError("phone", "Enter a valid phone number, like 01012345678.");
    valid = false;
  } else {
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].phone === phone && contacts[i].id != editId) {
        showError("phone", "This phone number already exists.");
        valid = false;
        break;
      }
    }
  }

  // email is optional, but if it's written it must be correct
  var emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  if (email !== "" && !emailRegex.test(email)) {
    showError("email", "Enter a valid email, like name@example.com.");
    valid = false;
  }

  return valid;
}

// ---------- add / update ----------

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!validateForm()) {
    return;
  }

  var data = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim().replace(/[\s-]/g, ""),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    favorite: favInput.checked,
    emergency: emergencyInput.checked,
    photo: currentPhoto,
  };

  var id = idInput.value;

  if (id === "") {
    data.id = Date.now();
    contacts.unshift(data);
    showAlert("Contact Added!", data.name + " was added to your contacts.");
  } else {
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id == id) {
        data.id = contacts[i].id;
        contacts[i] = data;
      }
    }
    showAlert("Contact Updated!", data.name + " was updated successfully.");
  }

  saveToStorage();
  closeModal();
  displayContacts();
});

function showAlert(title, text) {
  Swal.fire({
    icon: "success",
    title: title,
    text: text,
    confirmButtonColor: "#7c3aed",
    timer: 2000,
    timerProgressBar: true,
  });
}

// ---------- card buttons ----------

grid.addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-action]");
  if (!btn) {
    return;
  }

  var action = btn.getAttribute("data-action");
  var id = btn.getAttribute("data-id");

  var index = -1;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id == id) {
      index = i;
    }
  }
  if (index === -1) {
    return;
  }

  if (action === "fav") {
    contacts[index].favorite = !contacts[index].favorite;
    saveToStorage();
    displayContacts();
  } else if (action === "emergency") {
    contacts[index].emergency = !contacts[index].emergency;
    saveToStorage();
    displayContacts();
  } else if (action === "edit") {
    openModal(contacts[index]);
  } else if (action === "delete") {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete " + contacts[index].name + "? You can't undo this.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    }).then(function (result) {
      if (result.isConfirmed) {
        contacts.splice(index, 1);
        saveToStorage();
        displayContacts();
        showAlert("Deleted!", "The contact has been deleted.");
      }
    });
  }
});

// ---------- other events ----------

document.getElementById("addBtn").addEventListener("click", function () {
  openModal();
});
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);

modal.addEventListener("click", function (e) {
  if (e.target === modal) {
    closeModal();
  }
});

searchInput.addEventListener("input", displayContacts);

displayContacts();