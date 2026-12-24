export const code = {
  Footer: {
    html: lang => {
      const [owner, terms, privacy, version, links] = lang === 'ar' ? ['© 2026 شركة النور', 'الشروط', 'الخصوصية', 'الإصدار', 'روابط الصفحة'] : ['© 2026 Al Noor Company', 'Terms', 'Privacy', 'Version', 'Links of the page'];
      return `<!-- The page also loads lozema-extras.css -->\n<footer class="lz-footer">\n  <span>${owner}</span>\n  <nav aria-label="${links}"><ul>\n    <li><a href="/terms"><bdi>${terms}</bdi></a></li>\n    <li><a href="/privacy"><bdi>${privacy}</bdi></a></li>\n  </ul></nav>\n  <span>${version} <bdi class="lz-num lz-ltr">2.4.0</bdi></span>\n</footer>\n`;
    },
  },
};
