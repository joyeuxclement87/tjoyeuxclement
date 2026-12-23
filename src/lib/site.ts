// Single source of truth for identity + SEO data.
// Set NEXT_PUBLIC_SITE_URL in your hosting environment to your real domain.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://tjoyeuxclement.com").replace(/\/$/, "");

export const SITE = {
  name: "T. Joyeux Clement",
  fullName: "Tuyishimire Joyeux Clement",
  title: "T. Joyeux Clement — Graphic Designer, Video Editor & Web Designer in Kigali",
  description:
    "Portfolio of T. Joyeux Clement, a multidisciplinary creative in Kigali, Rwanda, working across graphic design, branding, video editing, motion graphics and web design.",
  email: "joyeuxclement87@gmail.com",
  location: "Kigali, Rwanda",
};

export const socialLinks = [
  { name: "Behance",   url: "https://www.behance.net/joyeuxclement" },
  { name: "Instagram", url: "https://www.instagram.com/joyeuxclement87" },
  { name: "LinkedIn",  url: "https://www.linkedin.com/in/tuyishimire-joyeux-clement-32418528a/" },
  { name: "Twitter",   url: "https://twitter.com/joyeuxclement87" },
  { name: "TikTok",    url: "https://tiktok.com/@joyeuxclement87" },
  { name: "Facebook",  url: "https://facebook.com/joyeuxclement87" },
  { name: "GitHub",    url: "https://github.com/joyeuxclement87" },
];
