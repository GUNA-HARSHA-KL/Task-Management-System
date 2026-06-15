const CATEGORY_CLASS = {
  Technology: "category-technology",
  Education: "category-education",
  Sports: "category-sports",
  Programming: "category-programming",
};

export function categoryClass(category) {
  return CATEGORY_CLASS[category] ?? "category-technology";
}

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function excerpt(text, max = 160) {
  if (text.length <= max) return text;
  return text.slice(0, max) + "…";
}
