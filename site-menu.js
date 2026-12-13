(() => {
  const menu = document.querySelector("#site-menu");
  if (!menu) return;

  const toggle = document.querySelector("#site-menu-toggle");
  const logoutButton = menu.querySelector("[data-logout]");
  const links = menu.querySelectorAll("nav a");
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  let pinnedOpen = false;

  links.forEach((link) => {
    const targetPage = new URL(link.href, window.location.href).pathname.split("/").pop();
    if (targetPage === currentPage) {
      link.setAttribute("aria-current", "page");
    }
  });

  function setOpen(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open || menu.matches(":hover, :focus-within")));
  }

  menu.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") setOpen(true);
  });

  menu.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !pinnedOpen) setOpen(false);
  });

  toggle.addEventListener("click", () => {
    pinnedOpen = !pinnedOpen;
    setOpen(pinnedOpen || menu.matches(":hover, :focus-within"));
  });

  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("avramiSignedIn");
    window.location.replace("signin.html");
  });

  menu.addEventListener("focusin", () => {
    toggle.setAttribute("aria-expanded", "true");
  });

  menu.addEventListener("focusout", () => {
    window.setTimeout(() => {
      if (!pinnedOpen && !menu.matches(":hover, :focus-within")) setOpen(false);
    }, 0);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.classList.contains("is-open")) return;
    pinnedOpen = false;
    setOpen(false);
    toggle.focus();
  });
})();
