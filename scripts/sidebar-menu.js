(function () {
  var sitePath = window.location.pathname.split("/")[1];
  var isTest = sitePath === "testcebergen";
  var isProduction = sitePath === "cebergen";

  var HIDE_ITEMS = [
    "instructorListing.jsp",
    "logout.jsp",
    "calendar.jsp"
  ];

  var CATEGORYIDS = {
    testcebergen: {
      location: "C6B87DC8",
      credentials: "87C83B68",
      online: "87C950C0",
      business: "87C9A6B0",
      career: "FAD3A180"
    },
    cebergen: {
      location: "8856D340",
      credentials: "88B1CC50",
      online: "8F5C18D0",
      business: "884402D8",
      career: "884EBCF0"
    }
  }

  var categories = CATEGORYIDS[sitePath];

  var MENU_ITEMS = [
    {
      href: "index.jsp",
      exclude: "categoryId",
      icon: "fa-solid fa-book-open",
      label: "Browse Courses",
    },
    {
      href: "categoryId=" + categories.location,
      icon: "fa-solid fa-location-dot",
      label: "Courses by Location",
    },
    {
      href: "cart.jsp",
      icon: "fa-solid fa-cart-shopping",
      label: "Registration Cart",
    },
    {
      href: "categoryId=" + categories.credentials,
      icon: "fa-solid fa-award",
      label: "Credential Programs",
    },
    {
      href: "categoryId=" + categories.online,
      icon: "fa-solid fa-laptop",
      label: "Partner Online Courses",
    },
    {
      href: "categoryId=" + categories.business,
      icon: "fa-solid fa-briefcase",
      label: "Bergen for Business",
    },
    {
      href: "categoryId=" + categories.career,
      icon: "fa-solid fa-handshake",
      label: "Career Services"
    },
    {
      href: "login.jsp",
      icon: "fa-solid fa-user",
      label: "Sign in/Create user profile",
    },
    {
      href: "myaccount.jsp",
      icon: "fa-solid fa-user",
      label: "My Account",
    }
  ];

  function init() {
    // Drop ALL sub-menus (Level01+) before we merge anything. We never want
    // sub-menus to render — even when the platform auto-expands a parent
    // category on its own landing page (e.g. Business and Technology at
    // 8A026C40, where Real Estate's children would otherwise show up).
    var subMenus = document.querySelectorAll(
      "ul.Level01, ul.Level02, ul.Level03"
    );
    for (var i = 0; i < subMenus.length; i++) {
      var sub = subMenus[i];
      if (sub.parentNode) sub.parentNode.removeChild(sub);
    }

    var leftMenus = document.querySelectorAll(".leftMenu");
    if (leftMenus.length < 1) return;

    // Capture whether the platform rendered a second (category) menu before
    // we merge and remove its wrapper. Used later to decide whether to show
    // the "Find Your Program" section header.
    var hadSecondMenu = leftMenus.length >= 2;

    var targetUl = leftMenus[0].querySelector("ul");
    if (!targetUl) return;

    // Move all <li> children from every additional .leftMenu into the first ul.
    // Skip if there's only one .leftMenu (the merge is a no-op but we still
    // proceed to filtering, sorting, and mobile-toggle creation below).
    for (var m = 1; m < leftMenus.length; m++) {
      var uls = leftMenus[m].querySelectorAll("ul");
      for (var u = 0; u < uls.length; u++) {
        while (uls[u].children.length) {
          targetUl.appendChild(uls[u].children[0]);
        }
      }
    }

    // Remove the now-empty wrappers
    for (var k = leftMenus.length - 1; k > 0; k--) {
      leftMenus[k].parentNode.removeChild(leftMenus[k]);
    }

    // Only filter on minimal pages (index, cart, login, myaccount)
    var path = location.pathname;
    var search = location.search;
    var isMinimal = /(index|cart|login|myaccount)\.jsp$/.test(path);
    if (
      path.indexOf("index.jsp") !== -1 &&
      search.indexOf("categoryId") !== -1
    ) {
      isMinimal = false;
    }

    var allLis = targetUl.querySelectorAll("li");
    var matchedByIndex = [];
    var unmatched = [];
    var used = [];

    for (var i = 0; i < allLis.length; i++) {
      var li = allLis[i];
      var a = li.querySelector("a");
      if (!a) continue;

      var href = a.getAttribute("href") || "";

      // Always hide items matching HIDE_ITEMS
      var hide = false;
      for (var hi = 0; hi < HIDE_ITEMS.length; hi++) {
        if (href.indexOf(HIDE_ITEMS[hi]) !== -1) {
          hide = true;
          break;
        }
      }
      if (hide) {
        li.style.display = "none";
        continue;
      }

      var match = null;
      for (var j = 0; j < MENU_ITEMS.length; j++) {
        var entry = MENU_ITEMS[j];
        if (href.indexOf(entry.href) !== -1) {
          if (entry.exclude && href.indexOf(entry.exclude) !== -1) continue;
          if (used.indexOf(j) !== -1) continue;
          match = entry;
          used.push(j);
          break;
        }
      }

      if (match) {
        var oldIcon = a.querySelector("i");
        if (oldIcon) oldIcon.parentNode.removeChild(oldIcon);
        a.innerHTML = "";
        var icon = document.createElement("i");
        icon.className = match.icon;
        a.appendChild(icon);
        a.appendChild(document.createTextNode(match.label));
        matchedByIndex.push({ li: li, idx: j });
      } else {
        var otherIcons = a.querySelectorAll("i");
        for (var oi = 0; oi < otherIcons.length; oi++) {
          otherIcons[oi].parentNode.removeChild(otherIcons[oi]);
        }
        if (isMinimal) li.style.display = "none";
        unmatched.push(li);
      }
    }

    // Sort matched items by MENU_ITEMS index, then rebuild ul
    matchedByIndex.sort(function (a, b) { return a.idx - b.idx; });
    targetUl.innerHTML = "";
    for (var mi = 0; mi < matchedByIndex.length; mi++) {
      targetUl.appendChild(matchedByIndex[mi].li);
    }
    // Insert a non-clickable "Find Your Program" header between the matched
    // nav items and the unmatched category list — but only when there were
    // multiple .leftMenu blocks on the page (i.e. the second/category menu
    // was present and its items were merged in). On pages with only one
    // .leftMenu, unmatched items like "Search by Instructor" would
    // incorrectly trigger the header.
    if (unmatched.length > 0 && hadSecondMenu && !isMinimal) {
      var headerLi = document.createElement("li");
      headerLi.className = "cf-menu-section-header";
      headerLi.textContent = "Find Your Program";
      targetUl.appendChild(headerLi);
    }
    for (var ui = 0; ui < unmatched.length; ui++) {
      targetUl.appendChild(unmatched[ui]);
    }

    // Mark current page as active
    var currentPath = location.pathname;
    var currentSearch = location.search;
    var catMatch = currentSearch.match(/categoryId=([^&]+)/);
    var links = targetUl.querySelectorAll("a");
    for (var l = 0; l < links.length; l++) {
      var linkHref = links[l].getAttribute("href") || "";
      var isMatch = false;
      if (catMatch) {
        isMatch = linkHref.indexOf("categoryId=" + catMatch[1]) !== -1;
      } else {
        var jsp = currentPath.match(/\/([^/]+\.jsp)$/);
        if (jsp) isMatch = linkHref.indexOf(jsp[1]) !== -1 && linkHref.indexOf("categoryId") === -1;
      }
      if (isMatch) {
        links[l].classList.add("active");
        break;
      }
    }

    // Insert a mobile-only toggle button before the merged <ul>. On desktop
    // the button is hidden via CSS. On mobile it collapses the long merged
    // list so the user isn't confronted with a wall of 15+ items.
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "cf-mobile-menu-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "cf-merged-menu");
    toggle.innerHTML =
      '<span class="cf-mobile-menu-toggle-icon" aria-hidden="true">☰</span>' +
      '<span class="cf-mobile-menu-toggle-label">Menu</span>';
    targetUl.id = "cf-merged-menu";
    targetUl.parentNode.insertBefore(toggle, targetUl);

    var isHomePage = /\/index\.jsp$/.test(location.pathname) && !location.search;

    if(isHomePage && ( isTest || isProduction)){
      var banner = document.createElement("a");
      banner.className = "cf-registration-video";
      banner.href = isTest ? "https://www.enrole.com:8443/testcebergen/jsp/index.jsp?categoryId=1FC12180" : "https://www.enrole.com/cebergen/jsp/index.jsp?categoryId=E4CD1AE8";

      var img = document.createElement("img");

      img.src = isTest ? "../images/custom/general/7af132db-dc0d-40a8-aca3-768e451375e8.png" : "../images/custom/general/ed0fc70a-3f09-46d6-a24e-222349b455ac.png";

      img.alt = "Watch our How to Register Video";

      banner.appendChild(img);
      targetUl.insertAdjacentElement("afterend", banner);
      initBannerHeight(banner);
    }

    var labelEl = toggle.querySelector(".cf-mobile-menu-toggle-label");

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
      labelEl.textContent = open ? "Menu" : "Close";
      targetUl.classList.toggle("cf-mobile-open", !open);
    });
  }

  // ── Registration video banner height ──────────────────────────────────────
  // On desktop the banner is stretched until its bottom edge lands level with
  // the bottom of the lowest program card. The measured height is published as
  // --cf-registration-video-height; style.css owns how it is applied. Below
  // BANNER_DESKTOP_MIN_WIDTH the property is dropped so the banner reverts to
  // its mobile styling.

  var BANNER_DESKTOP_MIN_WIDTH = 768;
  var bannerHeightObserver = null;
  var bannerHeightScheduled = false;
  var bannerHeightApplied = "";
  var bannerResizeListenerAdded = false;

  // Bottom edge of the lowest program card, or 0 when there are none.
  function lowestCardBottom() {
    var cards = document.querySelectorAll("#content .cardContainer a.imageCard");
    var bottom = 0;
    for (var c = 0; c < cards.length; c++) {
      var rect = cards[c].getBoundingClientRect();
      // Cards measure 0px tall before their content has laid out.
      if (!rect.height) continue;
      if (rect.bottom > bottom) bottom = rect.bottom;
    }
    return cards.length ? bottom : 0;
  }

  function clearBannerHeight(banner) {
    // Only touch the DOM once — the property may already be unset.
    if (!bannerHeightApplied) return;
    bannerHeightApplied = "";
    banner.style.removeProperty("--cf-registration-video-height");
  }

  function updateBannerHeight(banner) {
    var isDesktop = window.matchMedia(
      "(min-width: " + BANNER_DESKTOP_MIN_WIDTH + "px)"
    ).matches;

    if (!isDesktop) {
      clearBannerHeight(banner);
      return;
    }

    var height = lowestCardBottom() - banner.getBoundingClientRect().top;

    // No cards to align to yet, or the banner already starts below them.
    if (!isFinite(height) || height <= 0) {
      clearBannerHeight(banner);
      return;
    }

    // Whole pixels keep sub-pixel jitter from churning the DOM.
    var value = Math.round(height) + "px";
    if (value === bannerHeightApplied) return;

    bannerHeightApplied = value;
    banner.style.setProperty("--cf-registration-video-height", value);
  }

  // Coalesce bursts of resize/observer callbacks into a single measurement.
  function scheduleBannerHeight(banner) {
    if (bannerHeightScheduled) return;
    bannerHeightScheduled = true;
    window.requestAnimationFrame(function () {
      bannerHeightScheduled = false;
      updateBannerHeight(banner);
    });
  }

  function initBannerHeight(banner) {
    // One listener for the lifetime of the page, however often this runs.
    if (!bannerResizeListenerAdded) {
      bannerResizeListenerAdded = true;
      window.addEventListener("resize", function () {
        scheduleBannerHeight(banner);
      });
    }

    // Measure on the first frame, before the browser paints, so the banner
    // doesn't visibly jump from its natural height to the final one.
    scheduleBannerHeight(banner);

    // Without ResizeObserver the resize listener still covers viewport changes;
    // only card-driven changes would go untracked.
    if (typeof ResizeObserver === "undefined") return;
    if (bannerHeightObserver) return;

    var cards = document.querySelectorAll("#content .cardContainer a.imageCard");
    if (!cards.length) return;

    bannerHeightObserver = new ResizeObserver(function () {
      scheduleBannerHeight(banner);
    });
    for (var c = 0; c < cards.length; c++) {
      bannerHeightObserver.observe(cards[c]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();