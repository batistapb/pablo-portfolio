// Identidade / configuração que não muda entre idiomas.
// Todo o texto exibido (bio, cargo, parágrafos do "sobre", stats, taglines das
// ferramentas...) fica em src/lib/i18n.ts, separado por idioma (pt / en).
export const SITE_CONFIG = {
  name: "Pablo",
  email: "batistadfd@gmail.com",
  // Foto usada na seção "Sobre mim" (arquivo em /public).
  photo: "/retrato.jpg",
  socials: {
    github: "https://github.com/batistapb",
    linkedin: "https://linkedin.com/in/pablopbpb",
  },
};
