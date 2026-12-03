/*!
 * Red Circle Games site search.
 * Loads the post index from /search.json (built by Jekyll) on first use and
 * matches every search word against post titles, tags, descriptions and text.
 * Drives the navbar search box (live dropdown) and the /search/ results page.
 */
(function () {
  "use strict";

  var navForm = document.getElementById("site-search");
  if (!navForm) { return; }

  var indexUrl = navForm.getAttribute("data-index");
  var indexPromise = null;
  var MAX_DROPDOWN = 6;

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(indexUrl)
        .then(function (res) {
          if (!res.ok) { throw new Error("Search index returned " + res.status); }
          return res.json();
        })
        .then(function (posts) {
          return posts.map(function (p) {
            return {
              post: p,
              title: (p.title || "").toLowerCase(),
              tags: (p.tags || []).join(" ").toLowerCase(),
              description: (p.description || "").toLowerCase(),
              content: (p.content || "").toLowerCase()
            };
          });
        });
      indexPromise.catch(function () { indexPromise = null; });
    }
    return indexPromise;
  }

  function terms(query) {
    return query.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 0; });
  }

  // Every word must appear somewhere; title and tag hits rank highest.
  function search(entries, query) {
    var words = terms(query);
    if (!words.length) { return []; }
    var results = [];
    entries.forEach(function (e) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var s = 0;
        if (e.title.indexOf(w) !== -1) { s += 10; }
        if (e.tags.indexOf(w) !== -1) { s += 6; }
        if (e.description.indexOf(w) !== -1) { s += 3; }
        if (e.content.indexOf(w) !== -1) { s += 1; }
        if (s === 0) { return; }
        score += s;
      }
      results.push({ score: score, post: e.post });
    });
    results.sort(function (a, b) { return b.score - a.score; });
    return results.map(function (r) { return r.post; });
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function snippet(post, query) {
    var text = post.description || post.content || "";
    var words = terms(query);
    var lower = text.toLowerCase();
    var at = -1;
    for (var i = 0; i < words.length && at === -1; i++) { at = lower.indexOf(words[i]); }
    var start = Math.max(0, at - 60);
    var out = text.slice(start, start + 180);
    return (start > 0 ? "…" : "") + out + (start + 180 < text.length ? "…" : "");
  }

  // ---- Navbar dropdown ----------------------------------------------------

  var input = navForm.querySelector("input[name=q]");
  var dropdown = document.getElementById("site-search-results");
  var active = -1;

  function links() { return dropdown.querySelectorAll("a"); }

  function close() {
    dropdown.hidden = true;
    dropdown.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    active = -1;
  }

  function highlight(i) {
    var items = links();
    if (!items.length) { return; }
    active = (i + items.length) % items.length;
    for (var j = 0; j < items.length; j++) {
      items[j].classList.toggle("active", j === active);
    }
    items[active].focus();
  }

  function renderDropdown(results, query) {
    var html = "";
    if (!results.length) {
      html = '<p class="site-search-empty">No posts match “' + escapeHtml(query) + '”.</p>';
    } else {
      results.slice(0, MAX_DROPDOWN).forEach(function (p) {
        html += '<a href="' + escapeHtml(p.url) + '">' +
          '<strong>' + escapeHtml(p.title) + '</strong>' +
          '<span>' + escapeHtml(p.date) + '</span></a>';
      });
      html += '<a class="site-search-all" href="' + escapeHtml(navForm.action) +
        '?q=' + encodeURIComponent(query) + '">See all ' + results.length +
        ' result' + (results.length === 1 ? '' : 's') + ' »</a>';
    }
    dropdown.innerHTML = html;
    dropdown.hidden = false;
    input.setAttribute("aria-expanded", "true");
    active = -1;
  }

  var timer = null;
  input.addEventListener("input", function () {
    clearTimeout(timer);
    var query = input.value.trim();
    if (query.length < 2) { close(); return; }
    timer = setTimeout(function () {
      loadIndex().then(function (entries) {
        if (input.value.trim() === query) { renderDropdown(search(entries, query), query); }
      }).catch(close);
    }, 120);
  });

  input.addEventListener("focus", function () { loadIndex().catch(function () {}); });

  navForm.addEventListener("keydown", function (event) {
    if (event.key === "Escape") { close(); input.focus(); }
    else if (event.key === "ArrowDown" && !dropdown.hidden) { event.preventDefault(); highlight(active + 1); }
    else if (event.key === "ArrowUp" && !dropdown.hidden) { event.preventDefault(); highlight(active - 1); }
  });

  document.addEventListener("click", function (event) {
    if (!navForm.contains(event.target)) { close(); }
  });

  // ---- /search/ results page ----------------------------------------------

  var pageResults = document.getElementById("search-page-results");
  if (pageResults) {
    var pageInput = document.getElementById("search-page-input");
    var status = document.getElementById("search-page-status");
    var query = (new URLSearchParams(window.location.search).get("q") || "").trim();
    pageInput.value = query;
    input.value = query;

    if (!query) {
      status.textContent = "Type a word or two to search every post.";
    } else {
      status.textContent = "Searching…";
      loadIndex().then(function (entries) {
        var results = search(entries, query);
        status.textContent = results.length + " post" + (results.length === 1 ? "" : "s") +
          " match “" + query + "”.";
        pageResults.innerHTML = results.map(function (p) {
          var tags = (p.tags || []).map(function (t) {
            return '<span class="label label-default">' + escapeHtml(t) + '</span>';
          }).join(" ");
          return '<div class="post-card"><h3><a href="' + escapeHtml(p.url) + '">' +
            escapeHtml(p.title) + '</a></h3><p class="muted-meta">' + escapeHtml(p.date) +
            ' ' + tags + '</p><p>' + escapeHtml(snippet(p, query)) + '</p></div>';
        }).join("");
      }).catch(function () {
        status.textContent = "Sorry, the search index could not be loaded.";
      });
    }
  }
})();
