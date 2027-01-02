(function () {
  "use strict";

  const ENDPOINT = "https://script.google.com/macros/s/AKfycby31I-Jb4Cz3xopz7VbVJQUj5Emx8tlskVEBI8I2bfUD5gEzbCgKc-LPlZWw7GisSAHTA/exec";

  function init() {
    if (document.getElementById("ahb-comments")) return;

    const main = document.querySelector("main") || document.body;
    const section = document.createElement("section");
    section.className = "ahb-comments";
    section.id = "ahb-comments";
    section.setAttribute("aria-labelledby", "ahb-comments-title");
    section.innerHTML =
      '<h2 id="ahb-comments-title">Comments</h2>' +
      '<p class="ahb-comments-intro">Share a thought or ask a question about this tutorial. Comments are reviewed before they appear.</p>' +
      '<form class="ahb-comment-form" id="ahb-comment-form">' +
        '<label for="ahb-comment-email">Email address<input id="ahb-comment-email" name="email" type="email" autocomplete="email" maxlength="254" required></label>' +
        '<label for="ahb-comment-message">Your comment<textarea id="ahb-comment-message" name="comment" minlength="2" maxlength="2000" required></textarea></label>' +
        '<label class="ahb-consent"><input id="ahb-comment-consent" name="consent" type="checkbox" required><span>I agree that AHB may use my email address privately to review this comment and help prevent spam. My email will not be displayed publicly.</span></label>' +
        '<button class="ahb-comment-submit" id="ahb-comment-submit" type="submit">Submit comment</button>' +
        '<p class="ahb-comment-status" id="ahb-comment-status" role="status" aria-live="polite"></p>' +
      '</form>' +
      '<ul class="ahb-comment-list" id="ahb-comment-list" aria-live="polite"><li class="ahb-no-comments">Loading approved comments…</li></ul>';

    main.appendChild(section);

    const style = document.createElement("style");
    style.textContent =
      ".ahb-comments{max-width:850px;margin:30px auto;background:#fff;border:1px solid #dce5ed;border-radius:13px;padding:24px;text-align:left;color:#172b3c}" +
      ".ahb-comments h2{color:#12304a;margin:0 0 6px;font-size:1.45rem}" +
      ".ahb-comments-intro,.ahb-privacy{color:#607386;font-size:.94rem}" +
      ".ahb-comment-form{display:grid;gap:12px;margin-top:18px}" +
      ".ahb-comment-form label{display:grid;gap:6px;font-weight:700;color:#172b3c}" +
      ".ahb-comment-form input,.ahb-comment-form textarea{box-sizing:border-box;width:100%;padding:12px;border:1px solid #dce5ed;border-radius:8px;font:inherit;color:#172b3c;background:#fff}" +
      ".ahb-comment-form textarea{min-height:120px;resize:vertical}" +
      ".ahb-consent{display:flex!important;align-items:flex-start;gap:9px;font-weight:500!important;font-size:.9rem}" +
      ".ahb-consent input{width:auto;margin-top:5px}" +
      ".ahb-comment-submit{justify-self:start;border:0;border-radius:8px;background:#1769aa;color:#fff;padding:12px 18px;font:inherit;font-weight:800;cursor:pointer}" +
      ".ahb-comment-submit:disabled{opacity:.6;cursor:wait}" +
      ".ahb-comment-status{min-height:1.5em;color:#607386;font-size:.94rem}" +
      ".ahb-comment-list{list-style:none;padding:0;margin:18px 0 0;display:grid;gap:12px}" +
      ".ahb-comment{padding:15px;border:1px solid #dce5ed;border-radius:9px;background:#f8fbfe}" +
      ".ahb-comment-meta{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:#607386;font-size:.84rem}" +
      ".ahb-comment-name{font-weight:800;color:#12304a}" +
      ".ahb-comment-text{margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}" +
      ".ahb-admin-reply{margin:12px 0 0;padding:10px 12px;border-left:3px solid #1769aa;background:#eaf4fc;border-radius:0 7px 7px 0}" +
      ".ahb-admin-reply strong{display:block;color:#12304a;font-size:.88rem}" +
      ".ahb-no-comments{color:#607386;padding:12px 0}" +
      "@media(max-width:600px){.ahb-comments{padding:18px;margin:22px 0}}";
    document.head.appendChild(style);

    const canonical = document.querySelector('link[rel="canonical"]');
    const videoUrl = canonical && canonical.href
      ? new URL(canonical.href).origin + new URL(canonical.href).pathname
      : window.location.origin + window.location.pathname;

    const list = section.querySelector("#ahb-comment-list");
    const form = section.querySelector("#ahb-comment-form");
    const status = section.querySelector("#ahb-comment-status");
    const submit = section.querySelector("#ahb-comment-submit");

    function addText(parent, tag, className, value) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      node.textContent = value == null ? "" : String(value);
      parent.appendChild(node);
      return node;
    }

    function showComments(comments) {
      list.replaceChildren();
      if (!Array.isArray(comments) || comments.length === 0) {
        addText(list, "li", "ahb-no-comments", "No approved comments yet. Be the first to share a thought.");
        return;
      }
      comments.forEach(function (item) {
        const li = document.createElement("li");
        li.className = "ahb-comment";
        const meta = document.createElement("div");
        meta.className = "ahb-comment-meta";
        addText(meta, "span", "ahb-comment-name", "Anonymous");
        const date = item.date ? new Date(item.date) : null;
        const dateText = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "";
        addText(meta, "time", "", dateText);
        li.appendChild(meta);
        addText(li, "p", "ahb-comment-text", item.comment || "");
        if (item.reply) {
          const reply = document.createElement("div");
          reply.className = "ahb-admin-reply";
          addText(reply, "strong", "", "AHB reply");
          addText(reply, "div", "", item.reply);
          li.appendChild(reply);
        }
        list.appendChild(li);
      });
    }

    function loadComments() {
      const callbackName = "ahbCommentsCallback_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
      const script = document.createElement("script");
      let finished = false;
      let timeout;
      function cleanup() {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        script.remove();
        try { delete window[callbackName]; } catch (_) { window[callbackName] = undefined; }
      }
      timeout = setTimeout(function () {
        cleanup();
        list.replaceChildren();
        addText(list, "li", "ahb-no-comments", "Approved comments could not be loaded right now.");
      }, 12000);
      window[callbackName] = function (comments) {
        cleanup();
        showComments(comments);
      };
      script.onerror = function () {
        cleanup();
        list.replaceChildren();
        addText(list, "li", "ahb-no-comments", "Approved comments could not be loaded right now.");
      };
      script.src = ENDPOINT + "?callback=" + encodeURIComponent(callbackName) +
        "&videoUrl=" + encodeURIComponent(videoUrl);
      document.body.appendChild(script);
    }

    const submitFrame = document.createElement("iframe");
    submitFrame.name = "ahb-comment-submit-frame-" + Math.random().toString(36).slice(2);
    submitFrame.title = "Comment submission";
    submitFrame.setAttribute("aria-hidden", "true");
    submitFrame.tabIndex = -1;
    submitFrame.style.cssText = "position:absolute;width:1px;height:1px;border:0;left:-9999px;";
    document.body.appendChild(submitFrame);

    form.method = "POST";
    form.action = ENDPOINT;
    form.target = submitFrame.name;
    section.querySelector("#ahb-comment-consent").value = "yes";

    let waitingForResponse = false;
    let responseTimer = null;
    submitFrame.addEventListener("load", function () {
      if (!waitingForResponse) return;
      waitingForResponse = false;
      clearTimeout(responseTimer);
      form.reset();
      submit.disabled = false;
      status.textContent = "Your comment was submitted to AHB for review. It will appear here if approved.";
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity() || waitingForResponse) return;

      let videoField = form.querySelector('input[name="videoUrl"]');
      if (!videoField) {
        videoField = document.createElement("input");
        videoField.type = "hidden";
        videoField.name = "videoUrl";
        form.appendChild(videoField);
      }
      videoField.value = videoUrl;

      submit.disabled = true;
      status.textContent = "Sending your comment…";
      waitingForResponse = true;
      responseTimer = setTimeout(function () {
        waitingForResponse = false;
        submit.disabled = false;
        status.textContent = "We couldn't confirm the submission. Please check the spreadsheet before trying again.";
      }, 20000);

      HTMLFormElement.prototype.submit.call(form);
    });

    loadComments();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
