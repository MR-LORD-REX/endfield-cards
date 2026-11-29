export const site = {
  url: "https://mr-lord-rex.github.io/endfield-cards/",
  name: "endfield-cards",
  repository: "https://github.com/mr-lord-rex/endfield-cards",
};

export const sections = [
  {
    title: "Start here",
    pages: [
      { id: "overview", title: "Overview", path: "overview.md", seoTitle: "Endfield Cards | Character Builds & Showcase Generator", description: "Generate Arknights: Endfield character build cards, operator showcases, profiles and progress images with endfield-cards, an async Python library." },
      { id: "gallery", title: "Gallery", path: "gallery.md", seoTitle: "Endfield Card Gallery | Character Builds & Showcases", description: "Browse 25 Arknights: Endfield card templates for character builds, operator showcases, profiles, build comparisons and account progress." },
      { id: "getting-started/installation", title: "Installation", path: "getting-started/installation.md", seoTitle: "Install Endfield Cards for Python | endfield-cards", description: "Install endfield-cards with pip and set up Python 3.11+ to generate Arknights: Endfield character builds, showcase cards and profile images." },
      { id: "getting-started/quickstart", title: "Quickstart", path: "getting-started/quickstart.md", seoTitle: "Create Your First Endfield Card | Python Quickstart", description: "Generate and save Arknights: Endfield profile and character build cards in Python with EF_Cards and skport-py. Follow working async examples." },
    ],
  },
  {
    title: "Guides",
    pages: [
      { id: "guides/configuration", title: "Configuration", path: "guides/configuration.md", seoTitle: "Endfield Card Output, Language & Cache Settings", description: "Configure endfield-cards output formats, language, timezone, image downloads and cache limits for Arknights: Endfield card generation." },
      { id: "guides/artwork", title: "Custom artwork", path: "guides/artwork.md", seoTitle: "Custom Artwork for Endfield Character & Showcase Cards", description: "Customize Endfield character build and comparison cards with local images, remote artwork, crop settings and focal points in Python." },
      { id: "guides/card-results", title: "Card results", path: "guides/card-results.md", seoTitle: "Save Endfield Cards & Access Build Data | endfield-cards", description: "Save generated Endfield card images, handle multiple pages and access character builds, profile data and selectors returned by EF_Cards." },
      { id: "guides/errors", title: "Errors", path: "guides/errors.md", seoTitle: "Endfield Cards Errors & Troubleshooting", description: "Troubleshoot invalid Endfield card templates, SKPORT fetch failures and unavailable features with the endfield-cards Python error reference." },
    ],
  },
  {
    title: "Cards",
    pages: [
      { id: "cards/profile", title: "Profile", path: "cards/profile.md", seoTitle: "Endfield Profile Cards & Character Showcases", description: "Create Arknights: Endfield profile cards with player identity, progression, medals and character showcases. Choose three Python card templates.", image: "profile/1.png" },
      { id: "cards/character", title: "Character", path: "cards/character.md", seoTitle: "Endfield Character Build Cards & Showcases | endfield-cards", description: "Generate Arknights: Endfield character build showcases with operator stats, weapons, equipment, skills and talents. Choose four Python card templates.", image: "character/1.png" },
      { id: "cards/compare", title: "Compare", path: "cards/compare.md", seoTitle: "Compare Endfield Character Builds | Build Comparison Cards", description: "Compare Arknights: Endfield operator builds across two accounts with character stats, weapons, equipment and talents in shareable Python image cards.", image: "compare/1.png" },
      { id: "cards/roster", title: "All characters", path: "cards/roster.md", seoTitle: "Endfield Character Roster Cards | All Operators", description: "Generate an Arknights: Endfield roster card showing an authenticated account's complete operator collection with endfield-cards for Python.", image: "all_characters/1.png" },
      { id: "cards/live", title: "Live status", path: "cards/live.md", seoTitle: "Endfield Live Status & Resource Cards | endfield-cards", description: "Create Arknights: Endfield live status cards showing activity, resource meters and recovery times using the endfield-cards Python library.", image: "live/1.png" },
      { id: "cards/factory", title: "Factory & Dijiang", path: "cards/factory.md", seoTitle: "Endfield Factory & Dijiang Cards | Settlements and Crew", description: "Render Arknights: Endfield factory funds, settlements, Dijiang cabins and crew as shareable progress cards with endfield-cards for Python.", image: "factory/1.png" },
      { id: "cards/exploration", title: "Exploration", path: "cards/exploration.md", seoTitle: "Endfield Exploration Progress Cards | Regions and Areas", description: "Generate Arknights: Endfield exploration cards for supplied regions, areas and completion categories with the endfield-cards Python library.", image: "exploration/1.png" },
      { id: "cards/monument", title: "Monument", path: "cards/monument.md", seoTitle: "Endfield Monument Cards | Event Records and Battle Teams", description: "Create Arknights: Endfield Monument overview and detailed event cards with stages, clear records and battle teams using Python.", image: "monument/1.png" },
      { id: "cards/contingency-contract", title: "Contingency Contract", path: "cards/contingency-contract.md", seoTitle: "Endfield Contingency Contract Cards | Battle Records", description: "Generate Arknights: Endfield Contingency Contract overview and detailed battle-record cards with endfield-cards, an async Python library.", image: "contingency_contract/1.png" },
    ],
  },
  {
    title: "Reference",
    pages: [
      { id: "reference/client", title: "EF_Cards", path: "reference/client.md", seoTitle: "EF_Cards Python API | Endfield Card Generator Reference", description: "Explore EF_Cards methods and parameters for Endfield profile, character build, comparison and progress cards, including returned models and images." },
      { id: "reference/templates", title: "Templates", path: "reference/templates.md", seoTitle: "Endfield Card Templates | Profiles, Builds & Showcases", description: "Choose numeric Endfield card templates for profiles, character builds, comparisons, operator rosters, live status and account progress." },
      { id: "attribution", title: "Attribution", path: "attribution.md", seoTitle: "Endfield Cards Credits, License & Asset Attribution", description: "Read endfield-cards credits, GPL license information, akef-cards UI references and attribution for Hypergryph's Arknights: Endfield game assets." },
    ],
  },
];

export const pages = sections.flatMap((section) => section.pages.map((page) => ({ ...page, section: section.title })));
