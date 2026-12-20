if (window.marked && window.DOMPurify) {
  document.querySelectorAll(".ai").forEach((element) => {
    element.innerHTML = DOMPurify.sanitize(marked.parse(element.textContent));
  });
}
