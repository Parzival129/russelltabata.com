// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit freely — layout code reads
//  from these exports, so you never need to touch components to
//  update text.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Russell Tabata',
  nameJp: '田端 ラッセル', // TODO: confirm preferred Japanese rendering
  surnameKanji: '田端', // TODO: confirm family kanji for the hanko stamp
  tagline: 'Computer engineer · CPU design, embedded systems & personal computing devices',
  location: 'Toronto, ON, Canada',
  resume: '/Russell_Tabata_Resume.pdf',
  email: 'tabatarussell@gmail.com',
  links: {
    github: 'https://github.com/Parzival129',
    linkedin: 'https://linkedin.com/in/russell-tabata',
    hackaday: 'https://hackaday.io/Trs.eity88',
  },
};

// What search results, link previews and AI assistants are told about the site.
export const seo = {
  title: 'Russell Tabata | Computer Engineering Student, University of Toronto',
  description:
    'Russell Tabata is a University of Toronto computer engineering student working on CPU design, FPGA and embedded systems. Open to internships and co-op.',
  seeking: 'Internships and co-op roles in CPU design, verification and embedded systems',
};

export const about = {
  lead: 'I design processors and the small computers built around them, from RTL and verification up to firmware and kernels.',
  intro: [
    "I'm a Computer Engineering student at the University of Toronto, working mostly in CPU design and embedded systems. Right now that means RISC-V RTL and verification, FPGA SoCs that rewrite their own boot flash, and a homebrew x86 kernel.",
    "I've always been drawn to personal computing devices: organizers, electronic dictionaries, handhelds, anything dense with buttons and built with care. Most of my projects are some attempt at understanding how those machines work all the way down.",
  ],
  // Heritage block — placeholder copy, please rewrite in your own words.
  heritage: {
    title: 'Japanese-Canadian, Toronto-born',
    titleJp: '日系カナダ人・トロント生まれ',
    body: [
      "I was born and raised in Toronto, and I'm Japanese-Canadian. My family name, Tabata (田端), and the stories, food and objects passed down through my family are a big part of who I am — and probably why I care so much about well-made things.",
    ],
    // one photo, shown beside the text; files live in /public/photos
    photo: { src: '/photos/heritage.webp', caption: 'Toronto, on film (📷 Hana Granton)', alt: 'Russell giving a thumbs-up on a Toronto bridge, with the CN Tower in the distance' },
  },
  facts: [
    ['Based in', 'Toronto, Canada'],
    ['Studying', 'Computer Engineering, UofT'],
    ['Focus', 'CPU design · Embedded · OS'],
    ['Currently', 'RISC-V core @ UTOSS'],
    ['Open to', 'Internships & co-op'],
  ],
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  jp: string; // short Japanese label for the cartridge spine
  dates: string;
  tech: string[];
  bullets: string[];
  repo?: string;
  link?: string; // project write-up (Hackaday etc.)
  press?: { label: string; href: string }[]; // articles about the project
  color: string; // cartridge label colour
  featured: boolean; // featured projects come first in the cartridge stack
  images?: string[]; // first is the cover; files live in public/projects
};

export const projects: Project[] = [
  {
    slug: 'protean',
    title: 'Protean',
    subtitle: 'Self-reconfiguring FPGA SoC',
    jp: '変幻',
    dates: 'Jul – Nov 2026',
    tech: ['SystemVerilog', 'Verilog', 'Gowin FPGA', 'CDC', 'cocotb', 'pyUVM'],
    bullets: [
      'A picorv32 core on a Tang Nano 20K drives a hand-written SPI-flash controller that erases and rewrites the 950 KB boot region a page at a time, checksum-verifies the copy with a golden-image fallback, and reconfigures the fabric at runtime — standalone, no host PC.',
      'RTL peripherals from scratch: an I2C master, a passive I2C protocol decoder, and an 8-channel logic analyzer with hardware edge-triggering and pre-trigger ring-buffer capture, rendered live to a 480×272 LCD.',
      'Bridged a 4.5 MHz emulated-core domain and the 27 MHz system domain with a dual-clock framebuffer; closed timing by eliminating 27 hold violations via global (BUFG) routing.',
      'Verified the I2C master with a randomized UVM environment — 98% functional coverage, 1,000 self-checking randomized transactions, 0 errors.',
    ],
    repo: 'https://github.com/Parzival129/protean',
    color: '#8fb8a8',
    featured: true,
    images: ['/projects/protean.webp', '/projects/protean-2.webp'],
  },
  {
    slug: 'utoss-riscv',
    title: 'UTOSS RISC-V',
    subtitle: '5-stage pipelined RISC-V core · team project',
    jp: 'パイプライン',
    dates: 'Dec 2025 – Present',
    tech: ['SystemVerilog', 'RISC-V', 'cocotb / PyUVM', 'OpenROAD', 'TinyTapeout', 'DE1-SoC'],
    bullets: [
      'Open-source 32-bit RISC-V core built by a 10-person team at the University of Toronto Open Source Society: a 5-stage pipeline with hazard forwarding and synchronous memory, taken to FPGA and to silicon on TinyTapeout.',
      'Designed the multiply/divide unit for the M extension from the datapath up, verified against a directed SystemVerilog testbench.',
      'Designed and verified the Zba (address-generation) instructions of the B extension with a self-checking testbench.',
      'Built a UART CLI tool to load and run RISC-V assembly on the core for post-silicon bring-up of the team’s TinyTapeout chip.',
    ],
    repo: 'https://github.com/UTOSS/risc-v',
    color: '#9ec6d9',
    featured: true,
    images: ['/projects/utoss-riscv.webp', '/projects/utoss-riscv-2.webp'],
  },
  {
    slug: 'fpga-miner',
    title: 'FPGA Miner',
    subtitle: 'Bitcoin miner on a Cyclone V',
    jp: '採掘',
    dates: 'Nov – Dec 2026',
    tech: ['Verilog', 'Cyclone V', 'Quartus', 'Icarus Verilog', 'VGA'],
    bullets: [
      'Bitcoin proof-of-work miner in Verilog on a DE1-SoC: double SHA-256 over the 80-byte block header, checked against the target. Loaded with the genesis block, it finds the known winning nonce (0x7C2BAC1D).',
      'Iterative SHA-256 core (64 rounds, 67 cycles per block) with midstate reuse, so each nonce costs two block hashes instead of three: 138 cycles per nonce, about 180,000 nonces/s at 25 MHz.',
      'Live 640×480 VGA dashboard showing the digest, current nonce, per-block round progress and a heatmap of the explored nonce space, drawn by time-shared painter modules on one frame-buffer port.',
      'Two-person project; the core is verified in Icarus Verilog against the standard SHA-256 test vectors.',
    ],
    repo: 'https://github.com/Parzival129/FPGA-Miner',
    color: '#f3b27a',
    featured: true,
    images: ['/projects/fpga-miner.webp', '/projects/fpga-miner-2.webp', '/projects/fpga-miner-3.webp', '/projects/fpga-miner-4.webp'],
  },
  {
    slug: 'hack16-cpu',
    title: 'Hack-16 CPU',
    subtitle: '16-bit computer architecture & CPU design',
    jp: '演算',
    dates: 'Jan – Feb 2026',
    tech: ['Verilog', 'Digital Logic', 'Icarus Verilog', 'GTKWave'],
    bullets: [
      'Single-cycle 16-bit RISC processor (Hack ISA) with a Harvard architecture — separate ROM and RAM interfaces for simultaneous fetch and data access.',
      'Built from gate primitives up: an 18-function ALU on hand-written half/full adders, the A/D/M register set, a program counter, and a hardwired control unit.',
      'Validated the ALU with a self-checking testbench across all operation vectors, and the CPU against the Nand2Tetris reference trace.',
    ],
    repo: 'https://github.com/Parzival129/Hack16-CPU',
    color: '#e3b7a0',
    featured: true,
    images: ['/projects/hack16-cpu.webp', '/projects/hack16-cpu-2.webp'],
  },
  {
    slug: 'nue-kernel',
    title: 'Nue',
    subtitle: 'Homebrew x86 kernel',
    jp: '鵺',
    dates: 'Feb – May 2026',
    tech: ['C', 'x86 Assembly', 'QEMU', 'Docker', 'Make'],
    bullets: [
      'Multiboot-compliant i386 kernel that boots under GRUB to an interactive prompt — GDT with kernel/user segments, an IDT covering 32 CPU exceptions and 16 PIC-remapped IRQs, and a PS/2 keyboard driver feeding a built-in shell.',
      'Bitmap physical memory manager over the Multiboot memory map with 4 KiB frame alloc/free, plus syscall stubs (write, sbrk, fstat) hosting a C runtime.',
      'Reproducible i686-elf cross-toolchain in Docker.',
    ],
    repo: 'https://github.com/Parzival129/nue-kernel',
    color: '#a9a3c9',
    featured: true,
    images: ['/projects/nue-kernel.webp', '/projects/nue-kernel-2.webp'],
  },
  {
    slug: 'vista',
    title: 'ViSTA',
    subtitle: 'Vibro-sensory travel aid headset',
    jp: '視',
    dates: 'Mar – May 2024',
    tech: ['Swift', 'Raspberry Pi Zero W', 'Monocular depth estimation', 'Haptics', '3D printing'],
    bullets: [
      'A low-cost headset that uses vibration cues to help blind and low-vision people get around, with turn-by-turn guidance from Google Maps.',
      'A Raspberry Pi Zero W streams a small head-mounted camera to the user’s phone over Wi-Fi; the phone runs the computer vision (monocular depth estimation) and sends back cues to two linear resonant actuators, so obstacles are "felt" by direction and distance.',
      '3D-printed frame, powered by an 18650 cell; tested with members of Toronto’s blind community.',
      'Won the Charles Lee Design for Innovation Award at the 2024 Toronto Science Fair and the 2025 Rick Hansen Foundation Difference Maker of the Year Award.',
    ],
    repo: 'https://github.com/Parzival129/ViSTA',
    link: 'https://hackaday.io/project/196160-vista-vibro-sensory-travel-aid-headset',
    press: [{ label: 'Hackster.io', href: 'https://www.hackster.io/news/leading-the-way-with-a-raspberry-pi-d87281f22c7c' }],
    color: '#e8d28a',
    featured: true,
    images: ['/projects/vista.webp', '/projects/vista-2.webp'],
  },
  {
    slug: 'ipod-gameboy',
    title: 'Apple Game Boy',
    subtitle: 'A 2004 iPod running RetroPie',
    jp: '携帯ゲーム',
    dates: 'Jul 2024',
    tech: ['Raspberry Pi Zero 2 W', 'RetroPie', 'Embedded Linux', 'C', 'SPI'],
    bullets: [
      'Rebuilt a 4th-generation 2004 iPod into a handheld game console: a Raspberry Pi Zero 2 W running RetroPie, with Wi-Fi, Bluetooth and micro-USB charging inside the original shell.',
      'Kept the original click wheel through an FPC breakout and extended its C driver so resting a finger on regions of the wheel while pressing the centre gives extra game buttons, mapped in through a gpio-keys overlay.',
      'A 320×240 SPI LCD behind the original window, a 350 mAh Li-ion cell with a boost charger, and the iPod’s hold switch repurposed as the power switch, plus a custom boot animation.',
    ],
    link: 'https://hackaday.io/project/196848-apple-game-boy-2004-ipod-running-retropie',
    press: [{ label: 'Hackster.io', href: 'https://www.hackster.io/news/an-apple-game-boy-9f173fb264fa' }],
    color: '#cfd8e3',
    featured: true,
    images: ['/projects/ipod-gameboy-3.webp', '/projects/ipod-gameboy.webp', '/projects/ipod-gameboy-2.webp'],
  },
  {
    slug: 'eigen',
    title: 'Eigen',
    subtitle: 'Search your documents without limits',
    jp: '探索',
    dates: 'Mar 2026',
    tech: ['TypeScript'],
    bullets: ['A platform for searching across your own documents.'],
    repo: 'https://github.com/Parzival129/eigen',
    color: '#b5c99a',
    featured: false,
    images: ['/projects/eigen-2.webp', '/projects/eigen.webp'],
  },
  {
    slug: 'iron-man-helmet',
    title: 'Iron Man Helmet',
    subtitle: 'Raspberry Pi wearable HUD',
    jp: '兜',
    dates: 'Aug 2021',
    tech: ['Python', 'Raspberry Pi', 'OLED'],
    bullets: ['Onboard software for a helmet with speech-to-text, text-to-speech, and a small transparent OLED heads-up display.'],
    repo: 'https://github.com/Parzival129/Iron-Man-Helmet-Software',
    color: '#d99a8c',
    featured: false,
    images: ['/projects/iron-man-helmet-2.webp', '/projects/iron-man-helmet.webp'],
  },
  {
    slug: 'onions-os',
    title: 'OnionsOS',
    subtitle: 'A tiny hobby OS',
    jp: '玉葱',
    dates: 'Jun – Aug 2021',
    tech: ['Assembly'],
    bullets: ['A simple operating system with a filesystem, apps, and memory analysis.'],
    repo: 'https://github.com/Parzival129/OnionsOS',
    color: '#e6c3a0',
    featured: false,
    images: ['/projects/onions-os.webp'],
  },
];

export const experience = [
  {
    org: 'University of Toronto Open Source Society',
    jp: 'トロント大学 オープンソース協会',
    role: 'RISC-V RTL Design & Verification',
    dates: 'Dec 2025 – Present',
    place: 'Toronto, ON',
    badge: 'UTOSS',
    bullets: [
      'Designed the multiply/divide unit for the processor’s M extension from the datapath up, verified against a directed SystemVerilog testbench.',
      'Designed and verified the Zba (address-generation) instructions of the B extension with a self-checking testbench, within a 10-person team building a 32-bit RV32I core.',
      'Built a UART CLI tool to load and run RISC-V assembly on the CPU for post-silicon bring-up of the team’s TinyTapeout chip.',
    ],
  },
  {
    org: 'University of Toronto Formula Racing',
    jp: 'トロント大学 フォーミュラ・レーシング',
    role: 'Firmware Team Member',
    dates: 'Sep 2025 – Oct 2026',
    place: 'Toronto, ON',
    badge: 'UTFR',
    bullets: [
      'Built the team’s full firmware simulation in Renode and wired it into GitHub Actions CI, enabling automated testing of the STM32 codebase without hardware.',
      'Developed thread-safe logging libraries for the Rear Controller on an STM32 RTOS, capturing concurrent real-time telemetry without races.',
    ],
  },
];

export const education = [
  {
    school: 'University of Toronto',
    jp: 'トロント大学',
    program: 'BASc — Computer Engineering + PEY Co-op',
    dates: 'Sep 2025 – Apr 2030 (expected)',
    place: 'Toronto, ON',
  },
];

export const coursework = [
  { name: 'Computer Architecture', from: 'Nand2Tetris' },
  { name: 'C Programming', from: 'Harvard CS50' },
  { name: 'Python Specialization', from: 'University of Michigan' },
];

export const skills = {
  Languages: ['SystemVerilog', 'Verilog', 'C', 'C++', 'Python', 'Bash'],
  Hardware: ['RTL Design', 'Functional Verification', 'cocotb / pyUVM', 'CDC', 'FSM Design', 'Timing Closure', 'Altium', 'STM32', 'RISC-V'],
  Tools: ['Quartus', 'Icarus', 'Verilator', 'Yosys', 'GDB', 'QEMU', 'Git', 'CI/CD', 'Linux', 'I2C · SPI · UART · CAN'],
};

export const awards = [
  { title: 'Rick Hansen Difference Maker of the Year', jp: 'リック・ハンセン ディファレンス・メーカー賞', date: 'May 2025', icon: 'star', color: '#e8a87c', note: 'for ViSTA', href: 'https://www.rickhansen.com/news-stories/blog/celebrating-2025-rhfsp-difference-maker-year-awards' },
  { title: 'Charles Lee Design for Innovation Award', jp: 'チャールズ・リー デザイン・イノベーション賞', date: 'Mar 2024', icon: 'bulb', color: '#8fb8a8', note: 'Toronto Science Fair · for ViSTA', href: 'https://www.torontosciencefair.ca/previous-fairs/2024-fair/2024-tsf-awards-ceremony/2024-special-award-recipients' },
  { title: 'Toronto Science Fair — Gold Medal', jp: 'トロント・サイエンスフェア 金賞', date: '2024', icon: 'medal', color: '#e8c46a' },
  { title: 'Toronto Science Fair — Gold Medal', jp: 'トロント・サイエンスフェア 金賞', date: '2023', icon: 'medal', color: '#e8c46a' },
  { title: 'Toronto Science Fair — Gold Medal', jp: 'トロント・サイエンスフェア 金賞', date: '2022', icon: 'medal', color: '#e8c46a' },
];

// Sections the device can navigate to — order = on-screen menu order.
export const sections = [
  { id: 'about', label: 'About', jp: '自己紹介', icon: 'person' },
  { id: 'projects', label: 'Projects', jp: '作品', icon: 'chip' },
  { id: 'experience', label: 'Experience', jp: '経歴', icon: 'briefcase' },
  { id: 'education', label: 'Education', jp: '学歴', icon: 'book' },
  { id: 'awards', label: 'Awards', jp: '受賞', icon: 'trophy' },
  { id: 'contact', label: 'Contact', jp: '連絡', icon: 'mail' },
] as const;

// ── "Hardware, all the way down": the exploded handheld ───────
// Layers top → bottom. `href` is a project deep link or a section.
export type StackItem = { label: string; href: string; team?: boolean; note?: string };
export const stack: { id: string; name: string; jp: string; blurb: string; items: StackItem[] }[] = [
  {
    id: 'apps',
    name: 'Applications',
    jp: 'アプリ',
    blurb: 'Software people actually use',
    items: [
      { label: 'Eigen', href: '#/projects/eigen' },
    ],
  },
  {
    id: 'os',
    name: 'OS & kernel',
    jp: 'カーネル',
    blurb: 'Boot, memory, interrupts, shells',
    items: [
      { label: 'Nue', href: '#/projects/nue-kernel', note: 'x86 kernel' },
      { label: 'OnionsOS', href: '#/projects/onions-os' },
    ],
  },
  {
    id: 'io',
    name: 'Display & input',
    jp: '入出力',
    blurb: 'Screens, keys, haptics, HUDs',
    items: [
      { label: 'Protean', href: '#/projects/protean', note: 'LCD + key bus' },
      { label: 'Iron Man Helmet', href: '#/projects/iron-man-helmet', note: 'OLED HUD' },
      { label: 'ViSTA', href: '#/projects/vista', note: 'haptics' },
      { label: 'FPGA Miner', href: '#/projects/fpga-miner', note: 'VGA dashboard' },
      { label: 'Apple Game Boy', href: '#/projects/ipod-gameboy', note: 'click-wheel driver' },
    ],
  },
  {
    id: 'fw',
    name: 'Firmware',
    jp: 'ファームウェア',
    blurb: 'Bare metal, RTOS, boot flash',
    items: [
      { label: 'UTFR', href: '#experience', team: true, note: 'STM32 RTOS' },
      { label: 'Protean', href: '#/projects/protean', note: 'SPI-flash boot' },
    ],
  },
  {
    id: 'cpu',
    name: 'Processor',
    jp: '演算装置',
    blurb: 'RTL design & verification',
    items: [
      { label: 'UTOSS RISC-V', href: '#/projects/utoss-riscv', team: true, note: 'M + Zba' },
      { label: 'FPGA Miner', href: '#/projects/fpga-miner', note: 'SHA-256 core' },
      { label: 'Hack-16 CPU', href: '#/projects/hack16-cpu' },
      { label: 'Protean', href: '#/projects/protean', note: 'picorv32 SoC' },
    ],
  },
  {
    id: 'pcb',
    name: 'Board & bring-up',
    jp: '基板',
    blurb: 'Silicon meets copper',
    items: [
      { label: 'UTOSS', href: '#/projects/utoss-riscv', team: true, note: 'TinyTapeout bring-up' },
      { label: 'Protean', href: '#/projects/protean', note: 'Tang Nano 20K' },
      { label: 'Iron Man Helmet', href: '#/projects/iron-man-helmet', note: 'Raspberry Pi' },
    ],
  },
  {
    id: 'case',
    name: 'Enclosure',
    jp: '筐体',
    blurb: 'Things you can hold or wear',
    items: [
      { label: 'ViSTA', href: '#/projects/vista', note: 'headset' },
      { label: 'Iron Man Helmet', href: '#/projects/iron-man-helmet', note: 'wearable' },
      { label: 'Apple Game Boy', href: '#/projects/ipod-gameboy', note: 'iPod retrofit' },
    ],
  },
];
