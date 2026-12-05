export function filterAndSortServices(
  services = [],
  { search = "", category = "All", location = "All", sortBy = "default" } = {}
) {
  const q = String(search || "").trim().toLowerCase();
  const cat = String(category || "All").trim().toLowerCase();
  const loc = String(location || "All").trim().toLowerCase();

  const filtered = (Array.isArray(services) ? services : []).filter((item) => {
    const name = String(item?.serviceName || item?.name || item?.venue || "").toLowerCase();
    const itemCat = String(item?.category || "").toLowerCase();
    const itemLoc = String(item?.location || item?.district || "").toLowerCase();

    const matchesSearch = !q || name.includes(q) || itemCat.includes(q) || itemLoc.includes(q);
    const matchesCat = cat === "all" || itemCat === cat;
    const matchesLoc = loc === "all" || itemLoc.includes(loc);

    return matchesSearch && matchesCat && matchesLoc;
  });

  if (sortBy === "price-asc") {
    return [...filtered].sort(
      (a, b) => Number(a?.price || 0) - Number(b?.price || 0)
    );
  }

  if (sortBy === "price-desc") {
    return [...filtered].sort(
      (a, b) => Number(b?.price || 0) - Number(a?.price || 0)
    );
  }

  return filtered;
}