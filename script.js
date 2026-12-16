/* ==========================================================================
   MilDevApp — Script principal (JavaScript pur, sans dépendance externe)
   ========================================================================== */

(function () {
  "use strict";

  /* Personnalisation : modifiez l'adresse e-mail de contact ci-dessous */
  var CONTACT_EMAIL = "mkiibad@gmail.com";

  /* Fonctions pures de validation et de construction de lien mailto */
  function isValidEmail(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
  }

  function validateContactForm(fields) {
    var errors = {};
    var name = (fields.name || "").trim();
    var email = (fields.email || "").trim();
    var message = (fields.message || "").trim();

    if (name.length < 2) {
      errors.name = "Veuillez indiquer votre nom (2 caractères minimum).";
    }
    if (!isValidEmail(email)) {
      errors.email = "Veuillez saisir une adresse e-mail valide.";
    }
    if (message.length < 10) {
      errors.message = "Votre message doit contenir au moins 10 caractères.";
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
      cleaned: { name: name, email: email, message: message },
    };
  }

  function buildMailtoHref(recipient, cleaned) {
    var subject = encodeURIComponent("[MilDevApp] Message de " + cleaned.name);
    var body = encodeURIComponent(
      "Nom : " +
        cleaned.name +
        "\nE-mail : " +
        cleaned.email +
        "\n\nMessage :\n" +
        cleaned.message
    );
    return "mailto:" + recipient + "?subject=" + subject + "&body=" + body;
  }

  /* Export pour tests unitaires éventuels sous Node.js sans impact navigateur */
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      isValidEmail: isValidEmail,
      validateContactForm: validateContactForm,
      buildMailtoHref: buildMailtoHref,
    };
  }

  if (typeof document === "undefined") {
    return;
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileMenu();
    initImageFallbacks();
    initFaqAccordion();
    initDownloadModal();
    initScreenshotLightbox();
    initCopyEmail();
    initContactForm();
    initScrollReveal();
  });

  /* 1. Menu mobile */
  function initMobileMenu() {
    var toggle = document.getElementById("menu-toggle");
    var drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Fermer le menu" : "Ouvrir le menu"
      );
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", function () {
      var currentlyOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!currentlyOpen);
    });

    drawer.querySelectorAll("a, button").forEach(function (item) {
      item.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* 2. Secours en cas d'image manquante */
  function initImageFallbacks() {
    document.querySelectorAll(".device-screen img").forEach(function (img) {
      var container = img.closest(".device-screen");
      if (!container) return;

      img.addEventListener("error", function () {
        container.classList.add("is-fallback");
      });

      if (img.complete && img.naturalWidth === 0) {
        container.classList.add("is-fallback");
      }
    });
  }

  /* 3. Accordéon des questions fréquentes */
  function initFaqAccordion() {
    var buttons = document.querySelectorAll(".faq-question");
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panelId = btn.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;

        buttons.forEach(function (other) {
          if (other !== btn) {
            other.setAttribute("aria-expanded", "false");
            var otherId = other.getAttribute("aria-controls");
            var otherPanel = otherId ? document.getElementById(otherId) : null;
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        btn.setAttribute("aria-expanded", String(!expanded));
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  /* 4. Fenêtre modale de téléchargement */
  function initDownloadModal() {
    var modal = document.getElementById("download-modal");
    var triggers = document.querySelectorAll("[data-open-download]");
    if (!modal || !triggers.length) return;

    var closeBtn = modal.querySelector("[data-close-modal]");
    var lastFocused = null;

    function openModal() {
      lastFocused = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        openModal();
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* 5. Visionneuse de captures d'écran */
  function initScreenshotLightbox() {
    var modal = document.getElementById("lightbox-modal");
    var triggers = Array.prototype.slice.call(
      document.querySelectorAll("[data-screenshot-index]")
    );
    if (!modal || !triggers.length) return;

    var imgEl = document.getElementById("lightbox-img");
    var titleEl = document.getElementById("lightbox-title");
    var captionEl = document.getElementById("lightbox-caption");
    var prevBtn = document.getElementById("lightbox-prev");
    var nextBtn = document.getElementById("lightbox-next");
    var closeBtn = modal.querySelector("[data-close-modal]");

    var items = triggers.map(function (btn) {
      var img = btn.querySelector("img");
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        title: btn.getAttribute("data-title") || "",
        caption: btn.getAttribute("data-caption") || "",
      };
    });

    var currentIndex = 0;
    var lastFocused = null;

    function render(index) {
      currentIndex = (index + items.length) % items.length;
      var item = items[currentIndex];
      if (imgEl) {
        imgEl.setAttribute("src", item.src);
        imgEl.setAttribute("alt", item.alt);
      }
      if (titleEl) titleEl.textContent = item.title;
      if (captionEl) captionEl.textContent = item.caption;
    }

    function open(index) {
      lastFocused = document.activeElement;
      render(index);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function close() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-screenshot-index"), 10) || 0;
        open(idx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        render(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        render(currentIndex + 1);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        close();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") render(currentIndex - 1);
      if (event.key === "ArrowRight") render(currentIndex + 1);
    });
  }

  /* 6. Copier l'e-mail en un clic */
  function initCopyEmail() {
    var btn = document.getElementById("copy-email-btn");
    var feedback = document.getElementById("copy-email-feedback");
    if (!btn || !feedback) return;

    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-email") || CONTACT_EMAIL;

      function showCopied() {
        feedback.textContent = "Adresse e-mail copiée dans le presse-papiers.";
        window.setTimeout(function () {
          feedback.textContent = "";
        }, 3500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(email)
          .then(showCopied)
          .catch(function () {
            feedback.textContent = "Adresse disponible : " + email;
          });
      } else {
        feedback.textContent = "Adresse disponible : " + email;
      }
    });
  }

  /* 7. Formulaire de contact statique (validation + préparation mailto) */
  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;

    var nameInput = document.getElementById("contact-name");
    var emailInput = document.getElementById("contact-email");
    var messageInput = document.getElementById("contact-message");
    var nameError = document.getElementById("error-name");
    var emailError = document.getElementById("error-email");
    var messageError = document.getElementById("error-message");
    var statusBox = document.getElementById("form-status");

    function clearErrors() {
      [
        [nameInput, nameError],
        [emailInput, emailError],
        [messageInput, messageError],
      ].forEach(function (pair) {
        if (pair[0]) pair[0].removeAttribute("aria-invalid");
        if (pair[1]) pair[1].textContent = "";
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors();

      var result = validateContactForm({
        name: nameInput ? nameInput.value : "",
        email: emailInput ? emailInput.value : "",
        message: messageInput ? messageInput.value : "",
      });

      if (!result.valid) {
        if (result.errors.name && nameInput && nameError) {
          nameInput.setAttribute("aria-invalid", "true");
          nameError.textContent = result.errors.name;
        }
        if (result.errors.email && emailInput && emailError) {
          emailInput.setAttribute("aria-invalid", "true");
          emailError.textContent = result.errors.email;
        }
        if (result.errors.message && messageInput && messageError) {
          messageInput.setAttribute("aria-invalid", "true");
          messageError.textContent = result.errors.message;
        }
        if (statusBox) statusBox.hidden = true;
        return;
      }

      var mailtoHref = buildMailtoHref(CONTACT_EMAIL, result.cleaned);
      if (statusBox) {
        statusBox.innerHTML =
          'Votre message est prêt. <a href="' +
          mailtoHref +
          '">Ouvrir dans votre messagerie</a> pour finaliser l\'envoi.';
        statusBox.hidden = false;
      }
      form.reset();
    });
  }

  /* 8. Animation discrète à l'apparition */
  function initScrollReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;

    var reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      nodes.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-pending");
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    nodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        el.classList.add("is-pending");
      } else {
        el.classList.add("is-visible");
      }
      observer.observe(el);
    });
  }
})();
