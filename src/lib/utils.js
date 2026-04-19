// 色彩系統
export const C = {
  cream: "#F6F1E8",
  paper: "#FBF7EF",
  ink: "#2B2520",
  muted: "#8B7E6F",
  line: "#E4DACB",
  terracotta: "#B5643D",
  clay: "#D18F63",
  sage: "#7A8566",
  gold: "#B89250",
  soft: "#EFE6D4",
};

export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toISOString().slice(0, 10);

export const formatDate = (d) => {
  if (!d) return "";
  return new Date(d).toLocaleDateString("zh-TW", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatMoney = (n) =>
  "NT$ " + Number(n || 0).toLocaleString("zh-TW");
