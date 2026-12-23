import type { AnimationClip, GeneralConfig } from './types';

export const ORIGINAL_SPRITE_URL = '/assets/aistudio/BlueShaman_981c3fb4.png';
export const BLUE_SHAMAN_TEAM1_HD2X_URL =
  '/assets/aistudio/azure_general_hd2x_spritesheet__2__d416ce3b.png';

export const ORIGINAL_GENERAL: GeneralConfig = {
  id: 'original',
  name: 'Blue Shaman',
  title: 'General Team 1',
  lore: 'Blue Shaman (General Team 1) — clean high-density 264-frame sprite sheet with olive-feather fan headdress, royal blue vestments, and magenta lightning, rendered with no black outer outline around her sprite.',
  isOriginal: true,
  accentHex: '#4B53D3',
  headdressStyle: 'original-halo',
  ornamentStyle: 'none',
  sculptDepth: 0,
  allowTipExtensions: false,
  accentTips: false,
  noDarkOutline: true,
  ramps: {
    feather: {
      shadow: '#1B170F',
      dark: '#534B37',
      mid: '#7F7757',
      light: '#9F936F',
      highlight: '#BFB383',
    },
    headdressInner: {
      shadow: '#0B0F0B',
      dark: '#2F332F',
      mid: '#4B574B',
      light: '#677767',
      highlight: '#778F77',
    },
    garment: {
      shadow: '#172343',
      dark: '#2B3B9B',
      mid: '#4B53D3',
      light: '#676FDF',
      highlight: '#878BEB',
    },
    trim: {
      shadow: '#87531B',
      dark: '#A37713',
      mid: '#BF9327',
      light: '#DBB33F',
      highlight: '#FBD75F',
    },
    skin: {
      shadow: '#432B2B',
      dark: '#734B43',
      mid: '#9F6B5B',
      light: '#BF8367',
      highlight: '#DF9773',
    },
    wood: {
      shadow: '#3F3323',
      dark: '#5B4733',
      mid: '#6B533B',
      light: '#7B5F43',
      highlight: '#87674B',
    },
    magic: {
      shadow: '#672B67',
      dark: '#873787',
      mid: '#A343A7',
      light: '#C78BC7',
      highlight: '#D7AFD7',
    },
    crestAccent: {
      shadow: '#87531B',
      dark: '#A37713',
      mid: '#BF9327',
      light: '#DBB33F',
      highlight: '#FBD75F',
    },
  },
};

export const DEFAULT_FOUR_GENERALS: GeneralConfig[] = [
  {
    id: 'general-1',
    name: 'Solar Warlord',
    title: 'Celestial Sun-Halo General',
    lore: 'Floating radiant solar-disk aureole hovering above a crimson battle-cap with ruby brow diadem, imperial crimson vestments, and blazing lava-orange lightning.',
    accentHex: '#E04F2E',
    headdressStyle: 'halo-ring',
    ornamentStyle: 'ruby-diadem',
    sculptDepth: 0.78,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#240C09',
        dark: '#691D16',
        mid: '#A8321F',
        light: '#D95D29',
        highlight: '#F4A642',
      },
      headdressInner: {
        shadow: '#140908',
        dark: '#3D1913',
        mid: '#6B2C1B',
        light: '#9E4B22',
        highlight: '#D48332',
      },
      garment: {
        shadow: '#2B0A10',
        dark: '#6E1420',
        mid: '#B5222C',
        light: '#DB443E',
        highlight: '#F58567',
      },
      trim: {
        shadow: '#6E3B0B',
        dark: '#9E6112',
        mid: '#D1931D',
        light: '#F0C038',
        highlight: '#FFF08A',
      },
      skin: {
        shadow: '#3B201C',
        dark: '#6E3E31',
        mid: '#9C5C47',
        light: '#C27A5B',
        highlight: '#E39A72',
      },
      wood: {
        shadow: '#1F140E',
        dark: '#3D271B',
        mid: '#593A27',
        light: '#7A5134',
        highlight: '#9C6D46',
      },
      magic: {
        shadow: '#8A1C04',
        dark: '#CC380A',
        mid: '#FF5E1A',
        light: '#FFA238',
        highlight: '#FFE680',
      },
      crestAccent: {
        shadow: '#7D3208',
        dark: '#BA5410',
        mid: '#EB881E',
        light: '#FFBD42',
        highlight: '#FFF2A6',
      },
    },
  },
  {
    id: 'general-2',
    name: 'Jade Oracle',
    title: 'Carved Totem War-Bonnet General',
    lore: 'Flat-topped carved Aztec ceremonial war-bonnet with seafoam-turquoise plumage, inlaid ivory-bone cross-bar, warm terracotta-ochre vestments, and ethereal mint-teal spirit lightning.',
    accentHex: '#14B8A6',
    headdressStyle: 'tribal-totem',
    ornamentStyle: 'jade-serpent',
    sculptDepth: 0.8,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Bright seafoam-turquoise plumage (distinct from Loki's dark forest-emerald!)
      feather: {
        shadow: '#082226',
        dark: '#104D57',
        mid: '#1C828F',
        light: '#45BAC4',
        highlight: '#9CF2F0',
      },
      headdressInner: {
        shadow: '#0A1A1E',
        dark: '#183C45',
        mid: '#2A616B',
        light: '#498D96',
        highlight: '#7AC2C9',
      },
      // Warm terracotta-ochre ceremonial dress (totally distinct from Loki's emerald robes!)
      garment: {
        shadow: '#36190B',
        dark: '#6E3618',
        mid: '#AD5A24',
        light: '#DB8B44',
        highlight: '#FAC982',
      },
      trim: {
        shadow: '#5C4622',
        dark: '#8F7139',
        mid: '#C4A25E',
        light: '#E8CC8E',
        highlight: '#FFF0C4',
      },
      skin: {
        shadow: '#36261E',
        dark: '#634636',
        mid: '#8F6850',
        light: '#B88B6E',
        highlight: '#DBAFA0',
      },
      wood: {
        shadow: '#241B14',
        dark: '#453426',
        mid: '#634C38',
        light: '#85694E',
        highlight: '#A8886A',
      },
      // Ghostly seafoam-mint spirit energy (distinct from Loki's bright emerald-green!)
      magic: {
        shadow: '#0C5249',
        dark: '#168F80',
        mid: '#34D4BE',
        light: '#8CF7E6',
        highlight: '#E6FFF9',
      },
      // Weathered carved ivory-bone twin horns (distinct from Loki's royal gold horns!)
      crestAccent: {
        shadow: '#594D3D',
        dark: '#8F7F67',
        mid: '#C7B89B',
        light: '#EDE2C9',
        highlight: '#FFFBF0',
      },
    },
  },
  {
    id: 'general-3',
    name: 'Iron Dreadlord',
    title: 'Praetorian Crest Obsidian General',
    lore: 'Sleek close-fitting obsidian battle-helm topped by a towering swept Praetorian silver ridge-crest, blood-trimmed charcoal armor, and crimson-violet void energy.',
    accentHex: '#A855F7',
    headdressStyle: 'imperial-plume',
    ornamentStyle: 'iron-visor',
    sculptDepth: 0.82,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      feather: {
        shadow: '#0E0D14',
        dark: '#2A2838',
        mid: '#4C4961',
        light: '#7B7894',
        highlight: '#C2C2D6',
      },
      headdressInner: {
        shadow: '#09070D',
        dark: '#21182B',
        mid: '#3D2B4D',
        light: '#5D4473',
        highlight: '#85679E',
      },
      garment: {
        shadow: '#170B12',
        dark: '#421426',
        mid: '#751D39',
        light: '#A83254',
        highlight: '#D96481',
      },
      trim: {
        shadow: '#2B2F3B',
        dark: '#52596B',
        mid: '#848DA3',
        light: '#B8C1D6',
        highlight: '#E8EEF7',
      },
      skin: {
        shadow: '#2B1F21',
        dark: '#543D3F',
        mid: '#7A5B5B',
        light: '#A17C79',
        highlight: '#C49F9B',
      },
      wood: {
        shadow: '#141217',
        dark: '#29242E',
        mid: '#403847',
        light: '#5A4F63',
        highlight: '#786B82',
      },
      magic: {
        shadow: '#4D0C2E',
        dark: '#8C144A',
        mid: '#D4286A',
        light: '#F56CA0',
        highlight: '#FFC4DE',
      },
      crestAccent: {
        shadow: '#260B18',
        dark: '#5C1630',
        mid: '#99264B',
        light: '#D14771',
        highlight: '#F794B2',
      },
    },
  },
  {
    id: 'general-4',
    name: 'Glacier Sovereign',
    title: 'Stepped Sapphire & Amethyst Pharaoh General',
    lore: 'Angular stepped temple-chevron headdress crowned by a raised crystalline finial, banded in midnight sapphire, royal amethyst-indigo robes, platinum trim, and violet crystal energy.',
    accentHex: '#818CF8',
    headdressStyle: 'pharaoh-step',
    ornamentStyle: 'glacier-gem',
    sculptDepth: 0.8,
    allowTipExtensions: true,
    accentTips: true,
    ramps: {
      // Deep midnight sapphire stepped crown (distinct from Jötunn's bright snow-white/cyan!)
      feather: {
        shadow: '#0E1433',
        dark: '#1E2D6B',
        mid: '#3650A8',
        light: '#6784DE',
        highlight: '#BACBFF',
      },
      headdressInner: {
        shadow: '#0D0924',
        dark: '#221852',
        mid: '#3B2B85',
        light: '#5D4CB0',
        highlight: '#8E80DB',
      },
      // Royal amethyst-indigo vestments
      garment: {
        shadow: '#1D0A3B',
        dark: '#3E1778',
        mid: '#642BB8',
        light: '#925CEB',
        highlight: '#D0B5FF',
      },
      trim: {
        shadow: '#475569',
        dark: '#75889E',
        mid: '#A9BCCC',
        light: '#D5E3EE',
        highlight: '#F8FCFF',
      },
      skin: {
        shadow: '#36272B',
        dark: '#63484A',
        mid: '#8F6A68',
        light: '#B58D84',
        highlight: '#D9B1A5',
      },
      wood: {
        shadow: '#1A1C33',
        dark: '#303457',
        mid: '#4A507D',
        light: '#6970A3',
        highlight: '#8F96C7',
      },
      // Electric crystal lavender-violet lightning
      magic: {
        shadow: '#3B0F7A',
        dark: '#6D28D9',
        mid: '#A855F7',
        light: '#D8B4FE',
        highlight: '#FAF5FF',
      },
      crestAccent: {
        shadow: '#312E81',
        dark: '#4F46E5',
        mid: '#818CF8',
        light: '#C7D2FE',
        highlight: '#EEF2FF',
      },
    },
  },
];

export const THOR_GENERAL: GeneralConfig = {
  id: 'thor',
  name: 'Thor',
  title: 'God of Thunder — Original Sprite Sheet',
  lore: 'Clean 16-bit Norse Thunder God scaled to the exact slender proportions of Blue Shaman, wearing a smooth domed silver-steel war-helm with low temple wing-fins, flowing golden hair, hammered steel cuirass, burnished gold war-belt, crimson tabard, Mjölnir, and sky-blue lightning across all 264 frames.',
  specialTemplate: 'thor',
  accentHex: '#C92A35',
  headdressStyle: 'winged-helm',
  ornamentStyle: 'norse-brow',
  sculptDepth: 0.72,
  bodyBulk: 0,
  capeEnabled: false,
  allowTipExtensions: true,
  accentTips: true,
  ramps: {
    // Bright hammered Asgardian silver-steel helmet dome (clean contrast vs Jötunn's ice-blue & Odin's gold!)
    feather: {
      shadow: '#1C222E',
      dark: '#424E63',
      mid: '#76869E',
      light: '#B0BFD4',
      highlight: '#E8F0FA',
    },
    // Warm shadowed face interior & deep helm crevices
    headdressInner: {
      shadow: '#140F0C',
      dark: '#33261D',
      mid: '#574232',
      light: '#7D6149',
      highlight: '#A88665',
    },
    // Bold Royal Crimson Asgardian cloak & battle-tabard
    garment: {
      shadow: '#470810',
      dark: '#8F1220',
      mid: '#D42434',
      light: '#F25050',
      highlight: '#FFA399',
    },
    // Warm antique Norse gold belt, gauntlets & armor clasps
    trim: {
      shadow: '#6E4212',
      dark: '#9E6A18',
      mid: '#CC9426',
      light: '#E8BD46',
      highlight: '#FCE27C',
    },
    // Warm painterly 16-bit Nordic skin
    skin: {
      shadow: '#472B27',
      dark: '#7A4C40',
      mid: '#AD715B',
      light: '#D19376',
      highlight: '#EDB999',
    },
    // Authentic dark Norse ash wood for Mjölnir haft
    wood: {
      shadow: '#2B1F17',
      dark: '#473324',
      mid: '#614632',
      light: '#7A5940',
      highlight: '#967052',
    },
    // Electric storm sky-blue thunder lightning
    magic: {
      shadow: '#0E4880',
      dark: '#1A7ED4',
      mid: '#42B5FF',
      light: '#9EE0FF',
      highlight: '#F0FBFF',
    },
    // Crisp pure snow-silver Valkyrie helmet wings
    crestAccent: {
      shadow: '#4E5D73',
      dark: '#8294AD',
      mid: '#BAC9DC',
      light: '#E3ECF7',
      highlight: '#FFFFFF',
    },
  },
};

export const LOKI_GENERAL: GeneralConfig = {
  id: 'loki',
  name: 'Loki',
  title: 'God of Mischief — Original Sprite Sheet',
  lore: 'Clean 16-bit God of Mischief scaled to the exact slender proportions of Blue Shaman, with sweeping curved antique-gold horns, jet-black swept hair, sleek forest-obsidian cuirass, burnished gold war-belt, royal emerald tabard, obsidian boots, arcane scepter, and emerald illusion sorcery across all 264 frames.',
  specialTemplate: 'loki',
  accentHex: '#1F8554',
  headdressStyle: 'loki-horns',
  ornamentStyle: 'loki-crown',
  sculptDepth: 0.78,
  bodyBulk: 0,
  capeEnabled: false,
  allowTipExtensions: true,
  accentTips: true,
  ramps: {
    // Sleek dark-emerald & obsidian helm base
    feather: {
      shadow: '#091410',
      dark: '#162E24',
      mid: '#264D3C',
      light: '#3F755E',
      highlight: '#6AA389',
    },
    // Warm shadowed face interior & deep crevices (keeps eyes & facial contrast crisp like original!)
    headdressInner: {
      shadow: '#140F0C',
      dark: '#33261D',
      mid: '#574232',
      light: '#7D6149',
      highlight: '#A88665',
    },
    // Rich classic 16-bit Royal Asgardian Emerald cloak & battle-tabard
    garment: {
      shadow: '#072417',
      dark: '#114F33',
      mid: '#1E8052',
      light: '#38B074',
      highlight: '#7CE0A8',
    },
    // Warm antique Asgardian gold brow circlet, belt & boot cuffs (harmonized with original & Thor!)
    trim: {
      shadow: '#694110',
      dark: '#9C6818',
      mid: '#C99226',
      light: '#E8BD46',
      highlight: '#FCE27C',
    },
    // Painterly fair-warm Nordic skin (refined & harmonious with reference warmth, zero chalky pink)
    skin: {
      shadow: '#452C28',
      dark: '#754D43',
      mid: '#A67260',
      light: '#CC9882',
      highlight: '#E8BEA6',
    },
    // Warm dark bronze-ebony scepter haft (keeps facial/collar ch=6 pixels crisp dark-brown!)
    wood: {
      shadow: '#261C14',
      dark: '#453324',
      mid: '#634A33',
      light: '#826142',
      highlight: '#A37C56',
    },
    // Crisp 16-bit emerald-jade illusion sorcery & astral phase clones
    magic: {
      shadow: '#0B472B',
      dark: '#16854F',
      mid: '#34C77B',
      light: '#87F0B4',
      highlight: '#E6FFF0',
    },
    // Gleaming antique royal gold curved trickster horns!
    crestAccent: {
      shadow: '#5E380B',
      dark: '#966214',
      mid: '#C99024',
      light: '#EBC046',
      highlight: '#FFF094',
    },
  },
};

export const JOTUNN_GENERAL: GeneralConfig = {
  id: 'jotunn',
  name: 'Jötunn',
  title: 'God of Snow & Ice — Original Sprite Sheet',
  lore: 'Clean 16-bit Norse Frost Giant sovereign wearing a tall faceted crystalline glacier-spire tiara, windswept snow-white hair, glacier-ice cuirass with snow-fur pauldrons, frosted winter cloak, crystalline ice-spear, and blizzard magic across all 264 frames.',
  specialTemplate: 'jotunn',
  accentHex: '#38BDF8',
  headdressStyle: 'jotunn-crown',
  ornamentStyle: 'jotunn-frost',
  sculptDepth: 0.78,
  bodyBulk: 0.78,
  capeEnabled: true,
  allowTipExtensions: true,
  accentTips: true,
  ramps: {
    // Translucent frozen glacier-ice helm base
    feather: {
      shadow: '#08223B',
      dark: '#13497A',
      mid: '#2A7EC2',
      light: '#6EC2F5',
      highlight: '#CCF0FF',
    },
    // Deep frozen blue face shadow
    headdressInner: {
      shadow: '#071424',
      dark: '#143354',
      mid: '#285C8F',
      light: '#528EC4',
      highlight: '#91C4F0',
    },
    // Frosted Snow-White & Pale Glacier-Ice winter cloak & tabard (zero overlap with Blue Shaman or Odin!)
    garment: {
      shadow: '#163D6B',
      dark: '#2D6DA8',
      mid: '#64B2EB',
      light: '#B0E2FF',
      highlight: '#F2FBFF',
    },
    // Pure crisp snow-white fur pauldrons, war-belt & clasps
    trim: {
      shadow: '#5C7791',
      dark: '#93B2CC',
      mid: '#CCE3F5',
      light: '#EDF7FF',
      highlight: '#FFFFFF',
    },
    // Pale Frost Giant glacier-cyan skin
    skin: {
      shadow: '#22415E',
      dark: '#4676A3',
      mid: '#7EB4DE',
      light: '#B8E0FA',
      highlight: '#E8F7FF',
    },
    // Frozen ice-iron weapon haft
    wood: {
      shadow: '#0E1C2B',
      dark: '#1F3B57',
      mid: '#39638A',
      light: '#6494BD',
      highlight: '#9DC9ED',
    },
    // Blinding snow-white & arctic cyan blizzard energy
    magic: {
      shadow: '#1A5E8A',
      dark: '#38A2DB',
      mid: '#87DFFF',
      light: '#D4F6FF',
      highlight: '#FFFFFF',
    },
    // Gleaming crystalline white-ice glacier crown peaks
    crestAccent: {
      shadow: '#3B7EB0',
      dark: '#6DB8E8',
      mid: '#ADE3FF',
      light: '#E3F7FF',
      highlight: '#FFFFFF',
    },
  },
};

export const ODIN_GENERAL: GeneralConfig = {
  id: 'odin',
  name: 'Odin',
  title: 'Allfather of Asgard — Original Sprite Sheet',
  lore: 'Clean 16-bit Norse Allfather wearing his iconic wide-brimmed pointed Wanderer war-hat banded in burnished gold, flowing silver-white hair and patriarch beard, golden eyepatch, imperial gold cuirass, royal amethyst-purple battle cloak, Gungnir spear, and Odinforce rune magic across all 264 frames.',
  specialTemplate: 'odin',
  accentHex: '#D99B26',
  headdressStyle: 'odin-helm',
  ornamentStyle: 'odin-allfather',
  sculptDepth: 0.78,
  bodyBulk: 0.74,
  capeEnabled: true,
  allowTipExtensions: true,
  accentTips: true,
  ramps: {
    // Deep raven-black & royal charcoal-violet Allfather helm dome (contrasts cleanly with burnished gold wings!)
    feather: {
      shadow: '#0B0912',
      dark: '#1E192E',
      mid: '#382F52',
      light: '#605385',
      highlight: '#998BC2',
    },
    // Warm shadowed face interior
    headdressInner: {
      shadow: '#140F0C',
      dark: '#33261D',
      mid: '#574232',
      light: '#7D6149',
      highlight: '#A88665',
    },
    // Deep Imperial Royal Amethyst-Purple Allfather cloak & ceremonial tabard (zero overlap with Thor, Jötunn, or Blue Shaman!)
    garment: {
      shadow: '#180730',
      dark: '#3A1370',
      mid: '#6525BA',
      light: '#9352EB',
      highlight: '#CFA8FF',
    },
    // Burnished Imperial Asgardian Gold brow band, war-belt, eyepatch & clasps
    trim: {
      shadow: '#69400C',
      dark: '#A36A14',
      mid: '#D99E24',
      light: '#F7CF4D',
      highlight: '#FFF4A3',
    },
    // Painterly weathered Nordic skin
    skin: {
      shadow: '#472B27',
      dark: '#7A4C40',
      mid: '#AD715B',
      light: '#D19376',
      highlight: '#EDB999',
    },
    // Dark Yggdrasil ash wood for Gungnir spear haft
    wood: {
      shadow: '#241810',
      dark: '#422C1D',
      mid: '#5E402B',
      light: '#7D583D',
      highlight: '#9E7352',
    },
    // Radiant golden-white Odinforce rune sorcery
    magic: {
      shadow: '#8A4E08',
      dark: '#D48514',
      mid: '#FFC233',
      light: '#FFE785',
      highlight: '#FFFCE0',
    },
    // Gleaming antique-gold swept Allfather raven wings
    crestAccent: {
      shadow: '#5E380B',
      dark: '#966214',
      mid: '#D19724',
      light: '#F2C94C',
      highlight: '#FFF39E',
    },
  },
};

export const IVORY_SHAMAN_GENERAL: GeneralConfig = {
  id: 'ivory-shaman',
  name: 'Ivory Shaman',
  title: 'Lotus-Crowned Ivory & Turquoise Shaman',
  lore: 'High-contrast modern-lit Shaman featuring a sculpted 3-petal blooming ivory-white lotus feather crown, golden ceremonial brow circlet, cerulean-turquoise vestments, sculpted bronze skin, and luminous aqua spirit energy.',
  accentHex: '#06B6D4',
  headdressStyle: 'lotus-crown',
  ornamentStyle: 'gold-circlet',
  sculptDepth: 0.66,
  bodyBulk: 0,
  capeEnabled: false,
  allowTipExtensions: true,
  accentTips: true,
  ramps: {
    // Pure crisp ivory-white headdress plumes
    feather: {
      shadow: '#3A414D',
      dark: '#788496',
      mid: '#C4CFDB',
      light: '#EBF0F5',
      highlight: '#FFFFFF',
    },
    // Recessed cool charcoal shadow under the ivory plumes
    headdressInner: {
      shadow: '#12161E',
      dark: '#2A3442',
      mid: '#4B5B6E',
      light: '#74889E',
      highlight: '#A9BCCD',
    },
    // High-contrast Cerulean-Turquoise chest & belt blocking
    garment: {
      shadow: '#0A3142',
      dark: '#12637D',
      mid: '#1E99B8',
      light: '#4CCCE6',
      highlight: '#B0F4FF',
    },
    // Rich warm sun-gold brow circlet & anklets
    trim: {
      shadow: '#6E3E0B',
      dark: '#A86714',
      mid: '#DE9B24',
      light: '#F7C948',
      highlight: '#FFF099',
    },
    // Warm sunlit bronze skin
    skin: {
      shadow: '#4A261B',
      dark: '#854B34',
      mid: '#BA7250',
      light: '#DE9A73',
      highlight: '#F7C6A1',
    },
    // Warm walnut ritual staff wood
    wood: {
      shadow: '#2B190E',
      dark: '#52321C',
      mid: '#7A4E2D',
      light: '#A36D43',
      highlight: '#CC9566',
    },
    // Luminous Turquoise-Aqua spirit energy (totally distinct from Solar Warlord's fire!)
    magic: {
      shadow: '#094E5C',
      dark: '#0E8BA3',
      mid: '#22CBE0',
      light: '#80F2FF',
      highlight: '#E6FEFF',
    },
    // Crisp pearl-ivory crest tips
    crestAccent: {
      shadow: '#525E70',
      dark: '#8C9BB0',
      mid: '#C9D5E3',
      light: '#EEF4FA',
      highlight: '#FFFFFF',
    },
  },
};

export const HEADDRESS_STYLE_META: Array<{
  id: GeneralConfig['headdressStyle'];
  label: string;
  summary: string;
}> = [
  {
    id: 'odin-helm',
    label: 'Odin Wide-Brimmed Hat',
    summary: 'Iconic wide-brimmed pointed Wanderer war-hat banded in burnished gold',
  },
  {
    id: 'jotunn-crown',
    label: 'Glacier Cathedral Spire',
    summary: 'Tall faceted crystalline ice monolith stepping cleanly down the temples',
  },
  {
    id: 'lotus-crown',
    label: 'Blooming Lotus Crown',
    summary: 'Sculpted three-petal organic feather blossom with tall arched center petal',
  },
  {
    id: 'halo-ring',
    label: 'Celestial Floating Halo',
    summary: 'Sleek close-fitting cap crowned by a carved floating solar aureole ring',
  },
  {
    id: 'tribal-totem',
    label: 'Carved Totem War-Bonnet',
    summary: 'Flat-topped Aztec ceremonial feather crown with top notches and inlaid bar',
  },
  {
    id: 'imperial-plume',
    label: 'Praetorian Ridge-Crest',
    summary: 'Tight armored battle-helm topped by a towering swept central crest',
  },
  {
    id: 'hooded-cowl',
    label: 'Draped Mystic Cowl',
    summary: 'Smooth organic battle-hood tapering softly to a centered pointed cowl',
  },
  {
    id: 'winged-helm',
    label: 'Domed Norse War-Helm',
    summary: 'Smooth rounded forged-steel helmet dome with sleek horizontal temple fins',
  },
  {
    id: 'pharaoh-step',
    label: 'Stepped Pharaoh Chevron',
    summary: 'Tiered crystalline temple-crown with raised central finial',
  },
  {
    id: 'loki-horns',
    label: 'Loki Curved Gold Horns',
    summary: 'Sleek royal gold brow circlet with tall sweeping inward-curved horns',
  },
  {
    id: 'sun-crest',
    label: 'Serrated Sun-Crest',
    summary: 'Carved 5-ray feathered solar crown with radiant gold ribs',
  },
  {
    id: 'split-plume',
    label: 'Split Valkyrie Plume',
    summary: 'Central V-cleft dividing the headdress into twin swept wings',
  },
  {
    id: 'iron-spires',
    label: 'Five-Spire Battlement',
    summary: 'Angular forged-iron crown spires with beveled ridge highlights',
  },
  {
    id: 'twin-horns',
    label: 'Twin-Horned Crescent',
    summary: 'Deep central crescent split with curved bone war-horns',
  },
  {
    id: 'original-halo',
    label: 'Original Rounded Halo',
    summary: 'Classic unmodified feather fan silhouette (palette swap only)',
  },
];

export const ORNAMENT_STYLE_META: Array<{
  id: GeneralConfig['ornamentStyle'];
  label: string;
}> = [
  { id: 'odin-allfather', label: 'Odin Silver Beard, Eyepatch & Gold Brow' },
  { id: 'jotunn-frost', label: 'Jötunn Ice Brow & Snow Hair' },
  { id: 'loki-crown', label: 'Loki Gold Crown & Black Hair' },
  { id: 'norse-brow', label: 'Norse Steel Brow & Beard' },
  { id: 'ruby-diadem', label: 'Ruby Solar Diadem' },
  { id: 'jade-serpent', label: 'Jade Serpent Crest' },
  { id: 'iron-visor', label: 'Crimson Iron Visor' },
  { id: 'glacier-gem', label: 'Glacier Diamond Seal' },
  { id: 'gold-circlet', label: 'Golden War Circlet' },
  { id: 'none', label: 'No Brow Ornament' },
];

/**
 * Curated animation clips extracted directly from verified sprite coordinates
 * on BlueShaman_981c3fb4.png (475 x 506).
 */
export const CURATED_ANIMATIONS: AnimationClip[] = [
  {
    id: 'cast-lightning',
    name: 'Lightning Summon',
    description: 'Front-facing spell invocation with crackling elemental arcs',
    defaultFps: 7,
    frames: [
      { x: 1, y: 1, w: 37, h: 34, offsetX: -1, offsetY: -7 },
      { x: 42, y: 0, w: 35, h: 34, offsetX: 0, offsetY: -7 },
      { x: 82, y: 0, w: 36, h: 40, offsetX: -1, offsetY: 0 },
      { x: 121, y: 1, w: 36, h: 39, offsetX: 1, offsetY: 0 },
      { x: 42, y: 0, w: 35, h: 34, offsetX: 0, offsetY: -7 },
    ],
  },
  {
    id: 'front-march',
    name: 'Front March',
    description: 'Forward combat advance showing full headdress readability',
    defaultFps: 9,
    frames: [
      { x: 1, y: 323, w: 19, h: 32 },
      { x: 21, y: 323, w: 20, h: 32 },
      { x: 42, y: 323, w: 20, h: 32 },
      { x: 63, y: 323, w: 20, h: 32 },
      { x: 84, y: 323, w: 20, h: 32 },
      { x: 105, y: 323, w: 20, h: 32 },
      { x: 126, y: 323, w: 20, h: 32 },
      { x: 147, y: 323, w: 20, h: 32 },
    ],
  },
  {
    id: 'staff-combo',
    name: 'Staff Strike',
    description: 'Wide sweeping staff attack and channel recovery',
    defaultFps: 8,
    frames: [
      { x: 0, y: 220, w: 35, h: 34 },
      { x: 36, y: 220, w: 35, h: 34 },
      { x: 72, y: 220, w: 30, h: 34 },
      { x: 103, y: 220, w: 30, h: 34 },
      { x: 134, y: 220, w: 27, h: 34 },
      { x: 162, y: 220, w: 26, h: 34 },
    ],
  },
  {
    id: 'phase-warp',
    name: 'Phase Teleport',
    description: 'Energy phase-shift showing silhouette continuity across ghost frames',
    defaultFps: 7,
    frames: [
      { x: 101, y: 289, w: 35, h: 32 },
      { x: 137, y: 289, w: 31, h: 32 },
      { x: 169, y: 289, w: 31, h: 32 },
      { x: 201, y: 289, w: 31, h: 32 },
      { x: 233, y: 289, w: 27, h: 32 },
    ],
  },
  {
    id: 'side-stride',
    name: 'Side Advance',
    description: 'Diagonal and profile movement verifying side-angle headdress shape',
    defaultFps: 9,
    frames: [
      { x: 0, y: 388, w: 26, h: 30 },
      { x: 27, y: 388, w: 24, h: 30 },
      { x: 52, y: 388, w: 23, h: 30 },
      { x: 76, y: 388, w: 18, h: 30 },
      { x: 95, y: 388, w: 18, h: 30 },
      { x: 114, y: 388, w: 17, h: 30 },
    ],
  },
  {
    id: 'knockdown',
    name: 'Stagger & Fall',
    description: 'Orientation-aware transform across tilted and fallen poses',
    defaultFps: 7,
    frames: [
      { x: 0, y: 448, w: 33, h: 23 },
      { x: 34, y: 448, w: 33, h: 23 },
      { x: 68, y: 448, w: 33, h: 23 },
      { x: 102, y: 448, w: 33, h: 23 },
      { x: 136, y: 448, w: 29, h: 23 },
      { x: 166, y: 448, w: 21, h: 23 },
    ],
  },
];

/** Iconic hero showcase pose (crisp front casting stance) */
export const HERO_SHOWCASE_FRAME = { x: 42, y: 0, w: 35, h: 34 };
/** Secondary showcase pose (clean standing front combat pose without lightning) */
export const STANDING_SHOWCASE_FRAME = { x: 21, y: 323, w: 20, h: 32 };
