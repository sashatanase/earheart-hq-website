// All copy and product facts live here. Bracketed values are placeholders.

/** Prefix an internal path with the site's base path (set by BASE_PATH at build time). */
export const to = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, "") + path;

export const repo = "https://github.com/earheart-hq/earheart";
export const releasesUrl = `${repo}/releases`;
export const issuesUrl = `${repo}/issues`;

/**
 * Set `version` (e.g. "0.9.2") once real release assets exist.
 * While it is null, pages show "[0.0.0]" and download pages do not
 * auto-start a download, so reviewers never hit a broken link.
 */
export const release = {
  version: null as string | null,
  date: "[date]",
  sizeMb: "[XXX]",
};
export const versionLabel = release.version ? `v${release.version}` : "v[0.0.0]";

export const hotkey = "[hotkey]";
export const contactEmail = "hello@example.com"; // placeholder
export const socials = [
  { name: "[Social 1]", href: "#" },
  { name: "[Social 2]", href: "#" },
  { name: "[Social 3]", href: "#" },
];

export const hero = {
  lead: "Earheart lets you talk to any AI tool or app you use. It cleans up your thoughts while you speak and types them where you need them.",
  platforms: "Free · Open source · Windows, macOS on Apple Silicon, Linux",
};

export const demo = {
  raw: ["uuumm", "so", "could", "you", "like", "draft", "a", "reply", "to", "Dana", "uh", "Friday", "works", "for", "me"],
  fillers: ["uuumm", "so", "like", "uh"],
  heard: "uuumm so could you like draft a reply to dana friday work for me and and ask if she can send the deck before then",
  clean: "Could you draft a reply to Dana? Friday works for me. Ask if she can send the deck before then.",
  pill: "Could you draft a reply to Dana? Friday works for me.",
  chips: ["Grammar corrected", 'Removed "uuumm"', "Split sentence"],
};

export const apps = ["Claude", "ChatGPT", "Gemini", "Cursor", "Notion", "Slack", "Gmail", "Google Docs", "Figma", "Linear", "VS Code", "Your terminal"];

export const tones = [
  { name: "Casual", text: "Hey Marco, heads up: the build is about two days late. Sorry about that!" },
  { name: "Professional", text: "Hi Marco, I wanted to let you know the build will be around two days late. I apologise for the delay." },
  { name: "Your own style", text: "Marco, the build slips two days. Sorry about that." },
];
export const toneSaid = "hey um can you tell marco the build is late like two days and uh sorry about that";

export const models = [
  { name: "Built in: [model name]", note: "Ready the moment you install. Nothing to set up.", active: true },
  { name: "[Model option 2]", note: "Placeholder: smaller and lighter on memory." },
  { name: "[Model option 3]", note: "Placeholder: larger, for heavier rewriting." },
  { name: "Bring your own", note: "Point Earheart at any language model you like." },
];

export const privacyPoints = [
  { title: "Local by default", body: "Draft: your audio is processed on your machine. Nothing is uploaded unless you choose to." },
  { title: "No account", body: "Placeholder: install it and start talking. No sign up, no email." },
  { title: "Open to inspect", body: "Placeholder: the code is public, so anyone can check what it does." },
  { title: "Cloud, only if you want it", body: "Draft: want to save battery? Send transcription to an external API instead. It stays off until you turn it on." },
];

export const faq = [
  { q: "Which apps does Earheart work with?", a: "Placeholder answer. Two or three sentences explaining that it types into whatever text field you have open." },
  { q: "Is it free?", a: "Placeholder answer." },
  { q: "Does it need the internet?", a: "Placeholder answer." },
  { q: "Which computers does it run on?", a: "Placeholder answer." },
  { q: "Can I control how much it edits?", a: "Yes. You have complete control over the prompt that cleans up your text. Edit it as much as you like, or start from one of the built-in cleanup styles." },
];

export const github = {
  commits: "[X,XXX]",
  pullRequests: "[XXX]",
  openIssues: "[XX]",
  lastCommit: "[X hours] ago",
};

// ---- Download pages ----

export type Step = { title: string; body: string; code?: string; shot: string };
export type Variant = { id: string; name: string; file: string; steps: Step[] };
export type Platform = {
  slug: "macos" | "windows" | "linux";
  name: string;
  tag: string;
  note: string;
  initial: string;
  rowNote: string;
  variants: Variant[];
};

const talk: Step = {
  title: `Press ${hotkey} and talk`,
  body: `Put your cursor in any text field, press ${hotkey} and speak. The cleaned-up text lands where you were typing.`,
  shot: "Earheart listening in a text field",
};
const micWin: Step = { title: "Allow the microphone", body: "If Windows asks, let Earheart use your microphone.", shot: "The Windows microphone prompt" };
const paste: Step = {
  title: "Turn on auto-paste",
  body: "Earheart pastes with xdotool, wtype or ydotool. Install the one that fits your desktop. The command below is the example for X11 on Debian or Ubuntu.",
  code: "sudo apt install xdotool",
  shot: "Installing xdotool",
};

export const platforms: Platform[] = [
  {
    slug: "macos", name: "macOS", tag: "macOS · Apple Silicon", note: "", initial: "M", rowNote: "Apple Silicon only",
    variants: [{
      id: "app", name: "Download", file: "[macOS file]",
      steps: [
        { title: "Open the file", body: "Find it in your Downloads folder and double-click it.", shot: "The file in Downloads" },
        { title: "Move it to Applications", body: "Drag Earheart into your Applications folder.", shot: "Dragging Earheart into Applications" },
        { title: "Allow the microphone", body: "Open Earheart. When macOS asks, allow microphone access so it can hear you.", shot: "The macOS microphone prompt" },
        talk,
      ],
    }],
  },
  {
    slug: "windows", name: "Windows", tag: "Windows · x64", initial: "W", rowNote: "x64, also runs on ARM",
    note: "On a Windows on ARM machine? The x64 build runs under emulation.",
    variants: [
      {
        id: "installer", name: "Installer", file: "[Setup file].exe",
        steps: [
          { title: "Run the installer", body: "Double-click the file in your Downloads folder and follow the setup.", shot: "The setup window" },
          { title: "Open Earheart", body: "Find it in the Start menu.", shot: "Earheart in the Start menu" },
          micWin, talk,
        ],
      },
      {
        id: "portable", name: "Portable .exe", file: "[Portable file].exe",
        steps: [
          { title: "Put it somewhere you keep", body: "The portable version runs from wherever it sits. Move it out of Downloads first, for example into a Tools folder.", shot: "The file in its new folder" },
          { title: "Double-click to open", body: "Nothing to install. It opens straight away.", shot: "Earheart opening" },
          micWin, talk,
        ],
      },
    ],
  },
  {
    slug: "linux", name: "Linux", tag: "Linux · x64", note: "", initial: "L", rowNote: "Pick your package",
    variants: [
      {
        id: "appimage", name: "AppImage", file: "Earheart-[version].AppImage",
        steps: [
          { title: "Make it executable", body: "Open a terminal in your Downloads folder and run:", code: "chmod +x Earheart-[version].AppImage", shot: "The terminal after chmod" },
          { title: "Run it", body: "Start Earheart from the same folder:", code: "./Earheart-[version].AppImage", shot: "Earheart opening" },
          paste, talk,
        ],
      },
      {
        id: "deb", name: ".deb · Debian, Ubuntu", file: "earheart_[version]_amd64.deb",
        steps: [
          { title: "Install the package", body: "Open a terminal in your Downloads folder and run:", code: "sudo apt install ./earheart_[version]_amd64.deb", shot: "The terminal after install" },
          { title: "Open Earheart", body: "Find it in your app launcher.", shot: "Earheart in the app launcher" },
          paste, talk,
        ],
      },
    ],
  },
];

export const assetUrl = (file: string) =>
  `${repo}/releases/download/${release.version ? "v" + release.version : "v[0.0.0]"}/${file}`;
