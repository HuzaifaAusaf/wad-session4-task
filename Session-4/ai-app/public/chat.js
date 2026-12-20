if (window.marked && window.DOMPurify) {
  document.querySelectorAll(".ai").forEach((element) => {
    element.innerHTML = DOMPurify.sanitize(marked.parse(element.textContent));
  });
}

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById("prompt");
    if (!input) return;
    input.value = button.dataset.prompt;
    input.focus();
  });
});
